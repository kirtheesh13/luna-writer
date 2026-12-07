import type {
  CategoryType,
  CefrLevel,
  ConversationItem,
  ConversationListResponse,
  Writing,
  WritingListResponse,
} from '../types/index.ts';
import { filterConversationsList } from './conversationHelpers.ts';

export const DEFAULT_READ_TIMEOUT_MS = 12000;
export const DEFAULT_AUTH_TIMEOUT_MS = 10000;

export interface DiagnosticLogger {
  warn: (message: string, detail?: unknown) => void;
}

export interface LibraryQueryParams {
  category?: CategoryType;
  search?: string;
  level?: CefrLevel | 'All';
}

export interface FetchIdempotentOptions {
  headers?: HeadersInit;
  timeoutMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
  fetchFn?: typeof fetch;
  sleepFn?: (ms: number) => Promise<void>;
  logger?: DiagnosticLogger;
}

const defaultLogger: DiagnosticLogger = {
  warn: (message, detail) => console.warn(message, detail),
};

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createTimeoutSignal(timeoutMs: number): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(timeoutMs);
  }
  return undefined;
}

export function isTransientReadError(err: unknown, status?: number): boolean {
  if (typeof status === 'number') {
    return status >= 500 || status === 408 || status === 429;
  }
  if (!err || typeof err !== 'object') return true;
  const name = 'name' in err ? String((err as { name?: unknown }).name || '') : '';
  if (name === 'TimeoutError' || name === 'AbortError' || name === 'TypeError') {
    return true;
  }
  return true;
}

export function describeError(err: unknown): string {
  if (err instanceof Error) {
    return err.name && err.name !== 'Error' ? `${err.name}: ${err.message}` : err.message;
  }
  return String(err || 'Unknown network error');
}

/**
 * Execute an idempotent GET request with a cold-start-tolerant timeout and bounded retries.
 * Never used for non-idempotent write mutations (POST/PUT/PATCH/DELETE).
 */
export async function fetchIdempotentJson<T>(
  url: string,
  options: FetchIdempotentOptions = {}
): Promise<T> {
  const {
    headers,
    timeoutMs = DEFAULT_READ_TIMEOUT_MS,
    maxRetries = 1,
    retryDelayMs = 450,
    fetchFn = fetch,
    sleepFn = defaultSleep,
    logger = defaultLogger,
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const res = await fetchFn(url, {
        method: 'GET',
        headers,
        signal: createTimeoutSignal(timeoutMs),
      });

      if (!res.ok) {
        const httpErr = new Error(`HTTP ${res.status} ${res.statusText || ''}`.trim()) as Error & {
          status?: number;
        };
        httpErr.status = res.status;

        if (attempt < maxRetries && isTransientReadError(httpErr, res.status)) {
          logger.warn(
            `Transient API error on GET ${url} (attempt ${attempt + 1}/${maxRetries + 1}), retrying...`,
            httpErr.message
          );
          await sleepFn(retryDelayMs * (attempt + 1));
          continue;
        }
        throw httpErr;
      }

      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
      const status =
        err && typeof err === 'object' && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : undefined;

      if (attempt < maxRetries && isTransientReadError(err, status)) {
        logger.warn(
          `Request issue on GET ${url} (attempt ${attempt + 1}/${maxRetries + 1}), retrying...`,
          describeError(err)
        );
        await sleepFn(retryDelayMs * (attempt + 1));
        continue;
      }
      throw err;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Request failed.');
}

export function filterFallbackWritings(seedItems: Writing[], params?: LibraryQueryParams): Writing[] {
  let filtered = [...seedItems];
  if (params?.category) {
    filtered = filtered.filter((w) => w.category === params.category);
  }
  if (params?.level && params.level !== 'All') {
    filtered = filtered.filter((w) => w.level === params.level);
  }
  if (params?.search?.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.tags.some((t) => t.toLowerCase().includes(q))
    );
  }
  return filtered;
}

export interface FetchWritingsConfig {
  params?: LibraryQueryParams;
  seedWritings: Writing[];
  apiBase?: string;
  fetchFn?: typeof fetch;
  sleepFn?: (ms: number) => Promise<void>;
  timeoutMs?: number;
  maxRetries?: number;
  logger?: DiagnosticLogger;
}

/**
 * Fetch writings from `/api/writings` while honoring valid empty search/filter responses (`items: []`),
 * logging diagnostics on timeouts/errors, and tagging built-in fallback results explicitly.
 */
export async function fetchWritingsWithFallback({
  params,
  seedWritings,
  apiBase = '/api',
  fetchFn = fetch,
  sleepFn = defaultSleep,
  timeoutMs = DEFAULT_READ_TIMEOUT_MS,
  maxRetries = 1,
  logger = defaultLogger,
}: FetchWritingsConfig): Promise<WritingListResponse> {
  const query = new URLSearchParams();
  if (params?.category) query.append('category', params.category);
  if (params?.search?.trim()) query.append('search', params.search.trim());
  if (params?.level && params.level !== 'All') query.append('level', params.level);

  const qs = query.toString();
  const url = qs ? `${apiBase}/writings?${qs}` : `${apiBase}/writings`;

  try {
    const data = await fetchIdempotentJson<WritingListResponse>(url, {
      timeoutMs,
      maxRetries,
      fetchFn,
      sleepFn,
      logger,
    });

    if (data && Array.isArray(data.items)) {
      return {
        items: data.items,
        total: typeof data.total === 'number' ? data.total : data.items.length,
        category: data.category ?? params?.category ?? null,
        source: 'api',
      };
    }

    throw new Error('Malformed /api/writings payload');
  } catch (err) {
    const reason = describeError(err);
    logger.warn('API fetch unavailable, using built-in library data:', reason);
    const filtered = filterFallbackWritings(seedWritings, params);
    return {
      items: filtered,
      total: filtered.length,
      category: params?.category ?? null,
      source: 'fallback',
      fallbackReason: reason,
    };
  }
}

export interface FetchConversationsConfig {
  params?: { search?: string; level?: CefrLevel | 'All' };
  seedConversations: ConversationItem[];
  apiBase?: string;
  fetchFn?: typeof fetch;
  sleepFn?: (ms: number) => Promise<void>;
  timeoutMs?: number;
  maxRetries?: number;
  logger?: DiagnosticLogger;
}

export async function fetchConversationsWithFallback({
  params,
  seedConversations,
  apiBase = '/api',
  fetchFn = fetch,
  sleepFn = defaultSleep,
  timeoutMs = DEFAULT_READ_TIMEOUT_MS,
  maxRetries = 1,
  logger = defaultLogger,
}: FetchConversationsConfig): Promise<ConversationListResponse> {
  const query = new URLSearchParams();
  if (params?.search?.trim()) query.append('search', params.search.trim());
  if (params?.level && params.level !== 'All') query.append('level', params.level);

  const qs = query.toString();
  const url = qs ? `${apiBase}/conversations?${qs}` : `${apiBase}/conversations`;

  try {
    const data = await fetchIdempotentJson<ConversationListResponse>(url, {
      timeoutMs,
      maxRetries,
      fetchFn,
      sleepFn,
      logger,
    });

    if (data && Array.isArray(data.items)) {
      return {
        items: data.items,
        total: typeof data.total === 'number' ? data.total : data.items.length,
        source: 'api',
      };
    }

    throw new Error('Malformed /api/conversations payload');
  } catch (err) {
    const reason = describeError(err);
    logger.warn('Conversation API unavailable, using built-in curated dialogues:', reason);
    const filtered = filterConversationsList(seedConversations, params);
    return {
      items: filtered,
      total: filtered.length,
      source: 'fallback',
      fallbackReason: reason,
    };
  }
}
