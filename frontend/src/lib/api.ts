import {
  CategoryType,
  CefrLevel,
  ConversationItem,
  ConversationListResponse,
  ConversationReview,
  LibrarySummary,
  ReadingHighlight,
  ReadingStats,
  SavedVocabularyUsage,
  User,
  VocabularyUsageEntry,
  VocabularyWord,
  WeeklyImprovement,
  Writing,
  WritingEvaluation,
  WritingListResponse,
} from '@/types';
import { SEED_WRITINGS } from '@/data/seedWritings';
import { CURATED_CONVERSATIONS } from '@/data/conversationsData';
import { matchVocabWordInText } from '@/lib/vocabMatcher';
import {
  createTimeoutSignal,
  DEFAULT_AUTH_TIMEOUT_MS,
  DEFAULT_READ_TIMEOUT_MS,
  describeError,
  fetchConversationsWithFallback,
  fetchIdempotentJson,
  fetchWritingsWithFallback,
} from '@/lib/libraryClient';

const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('luna_auth_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

const CEFR_RANK_MAP: Record<string, number> = {
  'PRE-A1': 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};
const RANK_CEFR_LIST: CefrLevel[] = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function getUserScopeKey(): string {
  try {
    const raw = localStorage.getItem('luna_auth_user');
    if (raw) {
      const u = JSON.parse(raw);
      if (u?.id) return `luna_records_${u.id}`;
    }
  } catch {}
  return 'luna_records_guest';
}

function getVocabScopeKey(): string {
  try {
    const raw = localStorage.getItem('luna_auth_user');
    if (raw) {
      const u = JSON.parse(raw);
      if (u?.id) return `luna_vocab_${u.id}`;
    }
  } catch {}
  return 'luna_vocab_guest';
}

function readLocalVocab(): VocabularyWord[] {
  try {
    const scoped = localStorage.getItem(getVocabScopeKey());
    if (scoped) return JSON.parse(scoped);
    const legacy = localStorage.getItem('luna_saved_words');
    return legacy ? JSON.parse(legacy) : [];
  } catch {
    return [];
  }
}

function writeLocalVocab(items: VocabularyWord[]) {
  try {
    localStorage.setItem(getVocabScopeKey(), JSON.stringify(items));
  } catch {}
}

function saveWritingToLocalScope(w: Writing) {
  try {
    const key = getUserScopeKey();
    const list: Writing[] = JSON.parse(localStorage.getItem(key) || '[]');
    const idx = list.findIndex((item) => item.id === w.id);
    if (idx >= 0) list[idx] = w;
    else list.unshift(w);
    localStorage.setItem(key, JSON.stringify(list));
  } catch {}
}

function removeWritingFromLocalScope(id: string) {
  try {
    const key = getUserScopeKey();
    const list: Writing[] = JSON.parse(localStorage.getItem(key) || '[]');
    localStorage.setItem(key, JSON.stringify(list.filter((item) => item.id !== id)));
  } catch {}
}

function computeLocalWeeklyImprovement(items: Writing[]): WeeklyImprovement {
  const now = Date.now();
  const chronological = [...items].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  const buckets: Writing[][] = [[], [], [], []];
  const timeline = chronological.map((w) => {
    const rank = CEFR_RANK_MAP[(w.level || 'A1').toUpperCase()] ?? 1;
    const score = w.ai_evaluation?.score ?? [35, 62, 74, 83, 89, 94, 98][rank] ?? 62;
    const ageDays = Math.max(0, Math.floor((now - new Date(w.created_at).getTime()) / 86400000));
    const bucketIdx = Math.floor(ageDays / 7);
    if (bucketIdx >= 0 && bucketIdx < 4) buckets[bucketIdx].push(w);
    return {
      id: w.id,
      title: w.title,
      category: w.category,
      cefr_level: RANK_CEFR_LIST[rank],
      cefr_rank: rank,
      score,
      word_count: w.word_count,
      status: w.status,
      visibility: w.visibility,
      date_label: new Date(w.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      created_at: w.created_at,
    };
  });

  const labels = ['This Week', 'Last Week', '2 Weeks Ago', '3 Weeks Ago'];
  const weekly_breakdown = [3, 2, 1, 0].map((b) => {
    const entries = buckets[b];
    const end = new Date(now - b * 7 * 86400000);
    const start = new Date(now - (b * 7 + 6) * 86400000);
    const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const count = entries.length;
    if (count === 0) {
      return {
        week_label: labels[b],
        date_range: `${fmt(start)} – ${fmt(end)}`,
        write_up_count: 0,
        avg_cefr_rank: null,
        avg_cefr_level: null,
        highest_cefr_level: null,
        avg_score: null,
        total_words: 0,
      };
    }
    const ranks = entries.map((e) => CEFR_RANK_MAP[(e.level || 'A1').toUpperCase()] ?? 1);
    const avgRank = Math.round((ranks.reduce((a, c) => a + c, 0) / count) * 100) / 100;
    const maxRank = Math.max(...ranks);
    const avgScore = Math.round(
      entries.reduce((a, e) => a + (e.ai_evaluation?.score ?? [35, 62, 74, 83, 89, 94, 98][CEFR_RANK_MAP[(e.level || 'A1').toUpperCase()] ?? 1]), 0) / count
    );
    return {
      week_label: labels[b],
      date_range: `${fmt(start)} – ${fmt(end)}`,
      write_up_count: count,
      avg_cefr_rank: avgRank,
      avg_cefr_level: RANK_CEFR_LIST[Math.round(avgRank)] || 'A1',
      highest_cefr_level: RANK_CEFR_LIST[maxRank] || 'A1',
      avg_score: avgScore,
      total_words: entries.reduce((a, e) => a + (e.word_count || 0), 0),
    };
  });

  const thisWeekCount = buckets[0].length;
  const lastWeekCount = buckets[1].length;
  const needsReminder = thisWeekCount <= 1;

  return {
    total_write_ups: chronological.length,
    this_week_count: thisWeekCount,
    last_week_count: lastWeekCount,
    weekly_count_change: thisWeekCount - lastWeekCount,
    needs_reminder: needsReminder,
    reminder_title:
      chronological.length === 0
        ? 'Writing Habit Reminder: Start Your First Write-Up!'
        : thisWeekCount === 0
        ? 'Weekly Writing Reminder: 0 Write-Ups This Week'
        : thisWeekCount === 1
        ? 'Almost There: 1 Write-Up Written This Week'
        : `Weekly Goal Reached: ${thisWeekCount} Write-Ups This Week!`,
    reminder_message:
      thisWeekCount <= 1
        ? `You currently have ${thisWeekCount} write-up${thisWeekCount === 1 ? '' : 's'} this week. Write more than 1 write-up (at least 2) this week to track your CEFR progression!`
        : `Great momentum! You have written ${thisWeekCount} write-ups this week.`,
    weekly_goal: 2,
    current_cefr_level: timeline.length ? timeline[timeline.length - 1].cefr_level : null,
    highest_cefr_level: timeline.length
      ? RANK_CEFR_LIST[Math.max(...timeline.map((t) => t.cefr_rank))]
      : null,
    previous_cefr_level: timeline.length >= 2 ? timeline[0].cefr_level : null,
    cefr_level_change: timeline.length >= 2 ? timeline[timeline.length - 1].cefr_rank - timeline[0].cefr_rank : 0,
    improvement_summary:
      timeline.length >= 2
        ? `Tracked progression across ${timeline.length} write-ups (${timeline[0].cefr_level} → ${timeline[timeline.length - 1].cefr_level}).`
        : 'Add at least 2 write-ups to unlock comparative CEFR weekly growth insights.',
    current_avg_score: timeline.length ? timeline[timeline.length - 1].score : null,
    score_change: timeline.length >= 2 ? timeline[timeline.length - 1].score - timeline[0].score : null,
    total_words_written: chronological.reduce((a, e) => a + (e.word_count || 0), 0),
    this_week_words: buckets[0].reduce((a, e) => a + (e.word_count || 0), 0),
    weekly_breakdown,
    timeline,
    category_breakdown: (['stories', 'articles', 'letters', 'emails'] as CategoryType[]).map((cat) => {
      const catPts = timeline.filter((p) => p.category === cat);
      return {
        category: cat,
        count: catPts.length,
        best_cefr_level: catPts.length ? RANK_CEFR_LIST[Math.max(...catPts.map((p) => p.cefr_rank))] : null,
        latest_cefr_level: catPts.length ? catPts[catPts.length - 1].cefr_level : null,
        total_words: catPts.reduce((a, p) => a + p.word_count, 0),
      };
    }),
    next_step_tips: [
      'Write more than 1 write-up (> 1 piece) each week to steadily raise your CEFR mastery.',
      'Use AI Quality Check in the Writing Studio to get level-specific vocabulary tips.',
    ],
  };
}

export const api = {
  // Auth
  async register(email: string, password: string, full_name: string): Promise<{ access_token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Registration failed.' }));
      throw new Error(err.detail || 'Registration failed.');
    }
    return res.json();
  },

  async login(email: string, password: string): Promise<{ access_token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Login failed.' }));
      throw new Error(err.detail || 'Invalid email or password.');
    }
    return res.json();
  },

  async getMe(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
      signal: createTimeoutSignal(DEFAULT_AUTH_TIMEOUT_MS),
    });
    if (!res.ok) {
      const err = new Error(res.status === 401 ? 'Unauthorized' : `Auth check failed (${res.status})`) as Error & {
        status?: number;
      };
      err.status = res.status;
      throw err;
    }
    return res.json();
  },

  // Writings with resilient fallback to SEED_WRITINGS
  async getWritings(params?: { category?: CategoryType; search?: string; level?: CefrLevel | 'All' }): Promise<WritingListResponse> {
    return fetchWritingsWithFallback({
      params,
      seedWritings: SEED_WRITINGS,
      apiBase: API_BASE,
    });
  },

  async getWriting(id: string): Promise<Writing> {
    try {
      const doc = await fetchIdempotentJson<Writing>(`${API_BASE}/writings/${id}`, {
        headers: getAuthHeaders(),
        timeoutMs: DEFAULT_READ_TIMEOUT_MS,
        maxRetries: 1,
      });
      return { ...doc, source: 'api' };
    } catch (err) {
      const reason = describeError(err);
      console.warn('API fetch writing error, falling back to built-in seed data:', reason);
      const found = SEED_WRITINGS.find((w) => w.id === id);
      if (found) {
        return { ...found, source: 'fallback', fallbackReason: reason };
      }
      throw new Error(reason || 'Writing not found');
    }
  },

  async getMyWritings(): Promise<WritingListResponse> {
    try {
      const data = await fetchIdempotentJson<WritingListResponse>(`${API_BASE}/writings/user/mine`, {
        headers: getAuthHeaders(),
        timeoutMs: DEFAULT_READ_TIMEOUT_MS,
        maxRetries: 1,
      });
      return { ...data, source: 'api' };
    } catch (err) {
      const reason = describeError(err);
      console.warn('API getMyWritings fallback:', reason);
      return { items: [], total: 0, source: 'fallback', fallbackReason: reason };
    }
  },

  async getWriteUpRecords(params?: {
    category?: string;
    status?: string;
    level?: string;
    search?: string;
  }): Promise<WritingListResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.category && params.category !== 'all') query.append('category', params.category);
      if (params?.status && params.status !== 'all') query.append('status', params.status);
      if (params?.level && params.level !== 'All') query.append('level', params.level);
      if (params?.search?.trim()) query.append('search', params.search.trim());

      const data = await fetchIdempotentJson<WritingListResponse>(
        `${API_BASE}/writings/user/records?${query.toString()}`,
        {
          headers: getAuthHeaders(),
          timeoutMs: DEFAULT_READ_TIMEOUT_MS,
          maxRetries: 1,
        }
      );
      if (!params?.category && !params?.status && !params?.level && !params?.search) {
        try {
          localStorage.setItem(getUserScopeKey(), JSON.stringify(data.items || []));
        } catch {}
      }
      return { ...data, source: 'api' };
    } catch (err) {
      const fallbackReason = describeError(err);
      console.warn('API getWriteUpRecords fallback:', fallbackReason);

      let stored: Writing[] = [];
      try {
        stored = JSON.parse(localStorage.getItem(getUserScopeKey()) || '[]');
      } catch {}

      if (params?.category && params.category !== 'all') {
        stored = stored.filter((w) => w.category === params.category);
      }
      if (params?.status && params.status !== 'all') {
        stored = stored.filter((w) => w.status === params.status);
      }
      if (params?.level && params.level !== 'All') {
        stored = stored.filter((w) => w.level === params.level);
      }
      if (params?.search?.trim()) {
        const q = params.search.toLowerCase();
        stored = stored.filter(
          (w) =>
            w.title.toLowerCase().includes(q) ||
            w.topic.toLowerCase().includes(q) ||
            w.content.toLowerCase().includes(q)
        );
      }
      return { items: stored, total: stored.length, source: 'fallback', fallbackReason };
    }
  },

  async getWeeklyImprovement(): Promise<WeeklyImprovement> {
    try {
      const data = await fetchIdempotentJson<WeeklyImprovement>(`${API_BASE}/writings/user/weekly-improvement`, {
        headers: getAuthHeaders(),
        timeoutMs: DEFAULT_READ_TIMEOUT_MS,
        maxRetries: 1,
      });
      return { ...data, source: 'api' };
    } catch (err) {
      const fallbackReason = describeError(err);
      console.warn('API getWeeklyImprovement fallback:', fallbackReason);

      let stored: Writing[] = [];
      try {
        stored = JSON.parse(localStorage.getItem(getUserScopeKey()) || '[]');
      } catch {}
      return { ...computeLocalWeeklyImprovement(stored), source: 'fallback', fallbackReason };
    }
  },

  async createWriting(data: Partial<Writing>): Promise<Writing> {
    const res = await fetch(`${API_BASE}/writings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to create writing' }));
      throw new Error(err.detail || 'Failed to create writing');
    }
    const created: Writing = await res.json();
    saveWritingToLocalScope(created);
    return created;
  },

  async updateWriting(id: string, data: Partial<Writing>): Promise<Writing> {
    const res = await fetch(`${API_BASE}/writings/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update writing');
    const updated: Writing = await res.json();
    saveWritingToLocalScope(updated);
    return updated;
  },

  async deleteWriting(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/writings/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete writing');
    removeWritingFromLocalScope(id);
  },

  // Reading & Achievements
  async finishReading(data: { writing_id: string; writing_title: string; category: string; word_count: number }): Promise<{ success: boolean; message: string }> {
    try {
      const res = await fetch(`${API_BASE}/reading/finish`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (res.ok) return await res.json();
    } catch (err) {
      console.warn('API finishReading fallback:', err);
    }

    // Save to local storage for instant offline persistence
    const today = new Date().toISOString().split('T')[0];
    const stored = JSON.parse(localStorage.getItem('luna_read_history') || '[]');
    stored.unshift({ ...data, read_date: today, completed_at: new Date().toISOString() });
    localStorage.setItem('luna_read_history', JSON.stringify(stored));

    return {
      success: true,
      message: `Congratulations! You finished reading '${data.writing_title}'!`,
    };
  },

  async getAchievements(): Promise<ReadingStats> {
    try {
      const data = await fetchIdempotentJson<ReadingStats>(`${API_BASE}/reading/achievements`, {
        headers: getAuthHeaders(),
        timeoutMs: DEFAULT_READ_TIMEOUT_MS,
        maxRetries: 1,
      });
      return { ...data, source: 'api' };
    } catch (err) {
      const fallbackReason = describeError(err);
      console.warn('API achievements fallback:', fallbackReason);

      const today = new Date().toISOString().split('T')[0];
      const stored = JSON.parse(localStorage.getItem('luna_read_history') || '[]');
      const todayCount = stored.filter((s: any) => s.read_date === today).length;

      return {
        today_count: todayCount || 1,
        weekly_total: stored.length || 2,
        weekly_average: Math.round(((stored.length || 2) / 7.0) * 10) / 10,
        total_completed: stored.length || 2,
        streak_days: 1,
        last_read_date: today,
        badges: [
          { id: 'b1', name: 'First Step', description: 'Finished your first reading', icon: '🌱', unlocked: true, progress: '1/1' },
          { id: 'b2', name: 'Curious Reader', description: 'Finished 3 writings', icon: '🔍', unlocked: stored.length >= 3, progress: `${Math.min(stored.length, 3)}/3` },
          { id: 'b3', name: 'Avid Scholar', description: 'Finished 7 writings', icon: '📚', unlocked: stored.length >= 7, progress: `${Math.min(stored.length, 7)}/7` },
        ],
        recent_history: stored.slice(0, 10),
        source: 'fallback',
        fallbackReason,
      };
    }
  },

  // Vocabulary Vault
  async getVocabulary(): Promise<VocabularyWord[]> {
    try {
      const items = await fetchIdempotentJson<VocabularyWord[]>(`${API_BASE}/vocabulary`, {
        headers: getAuthHeaders(),
        timeoutMs: DEFAULT_READ_TIMEOUT_MS,
        maxRetries: 1,
      });
      writeLocalVocab(items);
      return items;
    } catch (err) {
      console.warn('API vocabulary fallback:', describeError(err));
      return readLocalVocab();
    }
  },

  async getVocabularyUsage(): Promise<{ usage: Record<string, VocabularyUsageEntry[]>; total_writings_checked: number; source?: 'api' | 'fallback'; fallbackReason?: string }> {
    try {
      const data = await fetchIdempotentJson<{ usage: Record<string, VocabularyUsageEntry[]>; total_writings_checked: number }>(
        `${API_BASE}/vocabulary/usage`,
        {
          headers: getAuthHeaders(),
          timeoutMs: DEFAULT_READ_TIMEOUT_MS,
          maxRetries: 1,
        }
      );
      return { ...data, source: 'api' };
    } catch (err) {
      const fallbackReason = describeError(err);
      console.warn('API vocabulary usage fallback:', fallbackReason);

      const vocab = readLocalVocab();
      let writings: Writing[] = [];
      try {
        writings = JSON.parse(localStorage.getItem(getUserScopeKey()) || '[]');
      } catch {}

      const usage: Record<string, VocabularyUsageEntry[]> = {};
      for (const v of vocab) {
        const matches: VocabularyUsageEntry[] = [];
        for (const w of writings) {
          const matched = matchVocabWordInText(v.word, w.content);
          if (matched) {
            matches.push({ id: w.id, title: w.title, category: w.category, matched_form: matched });
          }
        }
        usage[v.word.toLowerCase()] = matches;
      }
      return { usage, total_writings_checked: writings.length, source: 'fallback', fallbackReason };
    }
  },

  async addVocabulary(data: { word: string; definition?: string; example_sentence?: string; source_title?: string }): Promise<VocabularyWord> {
    try {
      const res = await fetch(`${API_BASE}/vocabulary`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const saved: VocabularyWord = await res.json();
        const current = readLocalVocab().filter((w) => w.word.toLowerCase() !== saved.word.toLowerCase());
        current.unshift(saved);
        writeLocalVocab(current);
        return saved;
      }
    } catch (err) {
      console.warn('API addVocabulary fallback:', err);
    }

    const existing = readLocalVocab();
    const dup = existing.find((w) => w.word.toLowerCase() === data.word.trim().toLowerCase());
    if (dup) return dup;

    const newWord: VocabularyWord = {
      id: Math.random().toString(36).substring(7),
      word: data.word.trim().toLowerCase(),
      definition: data.definition || 'Saved while reading',
      example_sentence: data.example_sentence || '',
      synonyms: [],
      source_title: data.source_title,
      mastery: 'learning',
      created_at: new Date().toISOString(),
    };
    existing.unshift(newWord);
    writeLocalVocab(existing);
    return newWord;
  },

  async updateVocabularyMastery(id: string, mastery: 'learning' | 'mastered'): Promise<VocabularyWord | null> {
    try {
      const res = await fetch(`${API_BASE}/vocabulary/${id}/mastery`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ mastery }),
      });
      if (res.ok) {
        const updated: VocabularyWord = await res.json();
        writeLocalVocab(readLocalVocab().map((w) => (w.id === id ? updated : w)));
        return updated;
      }
    } catch (err) {
      console.warn('API updateVocabularyMastery fallback:', err);
    }
    const list = readLocalVocab().map((w) => (w.id === id ? { ...w, mastery } : w));
    writeLocalVocab(list);
    return list.find((w) => w.id === id) || null;
  },

  async deleteVocabulary(id: string): Promise<void> {
    try {
      await fetch(`${API_BASE}/vocabulary/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
    } catch (err) {
      console.warn('API deleteVocabulary fallback:', err);
    }
    writeLocalVocab(readLocalVocab().filter((w) => w.id !== id));
  },

  // AI Evaluation
  async evaluateWriting(data: { title: string; content: string; category: string }): Promise<WritingEvaluation> {
    const localVocab = readLocalVocab();
    let fallbackReason = 'AI evaluation service unreachable';
    try {
      const res = await fetch(`${API_BASE}/evaluate/writing`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...data,
          client_saved_vocab: localVocab.map((v) => ({
            word: v.word,
            definition: v.definition,
            source_title: v.source_title,
          })),
        }),
        signal: AbortSignal.timeout(45000),
      });
      if (res.ok) {
        const result: WritingEvaluation = await res.json();
        return { ...result, source: 'api' };
      }
      fallbackReason = `HTTP ${res.status} ${res.statusText || ''}`.trim();
      console.warn('API evaluateWriting returned error status:', fallbackReason);
    } catch (err) {
      fallbackReason = describeError(err);
      console.warn('API evaluateWriting fallback:', fallbackReason);
    }

    const singMap: Record<string, string> = { stories: 'story', articles: 'article', letters: 'letter', emails: 'email' };
    const singCat = singMap[data.category] || 'piece';

    const used: SavedVocabularyUsage[] = [];
    const suggested: SavedVocabularyUsage[] = [];
    for (const v of localVocab) {
      const matched = matchVocabWordInText(v.word, data.content);
      const item: SavedVocabularyUsage = {
        word: v.word,
        matched_form: matched || undefined,
        definition: v.definition,
        source_title: v.source_title,
        ai_comment: matched ? `Used "${matched}" cleanly from your reading vocabulary.` : undefined,
      };
      if (matched) used.push(item);
      else if (suggested.length < 4) suggested.push(item);
    }

    // Heuristic client fallback if offline (aligned with backend 20-word A1+ publishing rule)
    const words = data.content.trim().split(/\s+/).filter(Boolean).length;
    const canPublish = words >= 20;
    return {
      cefr_level: words < 20 ? 'Pre-A1' : words < 60 ? 'A1' : words < 140 ? 'A2' : words < 300 ? 'B1' : 'B2',
      score: words < 20 ? 35 : Math.min(95, 60 + Math.round(words / 10)),
      can_publish: canPublish,
      verdict_message: canPublish
        ? `Congratulations! Your ${singCat} meets the CEFR A1 or higher (A1+) standard and is eligible to publish!`
        : 'Sorry, your writing is not up to the mark yet, but you can save it in your private folder to keep practicing!',
      word_count: words,
      lexical_diversity: '64%',
      avg_sentence_length: 12,
      strengths: ['Clear narrative foundation', 'Good thematic intent'],
      drawbacks: [
        words < 60
          ? 'Short length limits fuller character, detail, or argument development.'
          : 'Paragraph transitions could be sharpened with stronger connecting phrases.',
        'Some descriptive verbs and adjectives rely on everyday wording rather than vivid precision.',
      ],
      vocabulary_gems: ['thoughtful', 'perspective', 'expressive'],
      improvement_tips: ['Incorporate varied sentence lengths', 'Expand descriptive vocabulary'],
      saved_vocabularies_used: used,
      saved_vocabularies_suggested: suggested,
      saved_vocabularies_total: localVocab.length,
      saved_vocabularies_summary: used.length
        ? `Great job reusing ${used.length} saved vocabulary word${used.length === 1 ? '' : 's'} from your reading vault: ${used.map((u) => `"${u.word}"`).join(', ')}.`
        : localVocab.length
        ? `You have ${localVocab.length} saved words in your Word Bank. Try weaving in words like ${suggested.slice(0, 2).map((s) => `"${s.word}"`).join(', ')} next!`
        : 'Save unfamiliar words while reading other write-ups to see your vocabulary growth tracked here.',
      source: 'fallback',
      fallbackReason,
    };
  },

  async getReadingHighlights(data: { title: string; content: string; category: string }): Promise<ReadingHighlight> {
    let fallbackReason = 'AI analysis service unreachable';
    try {
      const res = await fetch(`${API_BASE}/evaluate/reading-highlights`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(45000),
      });
      if (res.ok) {
        const result: ReadingHighlight = await res.json();
        return { ...result, source: 'api' };
      }
      fallbackReason = `HTTP ${res.status} ${res.statusText || ''}`.trim();
      console.warn('API reading highlights returned error status:', fallbackReason);
    } catch (err) {
      fallbackReason = describeError(err);
      console.warn('API reading highlights fallback:', fallbackReason);
    }

    const singMap: Record<string, string> = { stories: 'story', articles: 'article', letters: 'letter', emails: 'email' };
    const singCat = singMap[data.category] || 'piece';

    return {
      title: data.title,
      category: data.category,
      cefr_level: 'B1',
      cefr_explanation: 'Demonstrates intermediate B1 proficiency with clear sentence structures, evocative descriptions, and accessible narrative flow.',
      breakdown: `This ${singCat} sets a distinct tone with rich sensory pacing and natural progression.`,
      highlights: [
        'Engaging opening that immediately grounds the reader in the scene.',
        'Sensory details that establish authentic atmosphere.',
        'Well-balanced pacing that leads to a meaningful conclusion.',
      ],
      drawbacks: [
        'Transitions between key shifts move quickly and could use deeper reflection.',
        'Relies on straightforward sentence rhythm with limited complex clause contrast.',
      ],
      learning_takeaways: [
        { technique: 'Sensory Immersion', explanation: 'Use visual and auditory cues early to draw the reader into your world.' },
        { technique: 'Sentence Pacing', explanation: 'Combine short impact statements with flowing descriptive sentences.' },
      ],
      key_vocabulary: [
        { word: 'compelling', definition: 'Evoking interest, attention, or admiration in a powerfully irresistible way.', sample: 'A compelling scene.' },
        { word: 'nuance', definition: 'A subtle difference in or shade of meaning, expression, or sound.', sample: 'Capturing emotional nuance.' },
      ],
      source: 'fallback',
      fallbackReason,
    };
  },

  // File Upload
  async uploadFile(file: File): Promise<{ title: string; content: string; filename: string; word_count: number }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('luna_auth_token');
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(err.detail || 'File upload failed');
    }
    return res.json();
  },

  // Library Counts Summary (dynamic counts across rooms + curated conversations)
  async getLibrarySummary(): Promise<LibrarySummary> {
    try {
      const summary = await fetchIdempotentJson<LibrarySummary>(`${API_BASE}/writings/meta/summary`, {
        timeoutMs: DEFAULT_READ_TIMEOUT_MS,
        maxRetries: 1,
      });
      return { ...summary, source: 'api' };
    } catch (err) {
      const fallbackReason = describeError(err);
      console.warn('API library summary fallback:', fallbackReason);
      const counts: Record<CategoryType, number> = {
        stories: SEED_WRITINGS.filter((w) => w.category === 'stories').length,
        articles: SEED_WRITINGS.filter((w) => w.category === 'articles').length,
        letters: SEED_WRITINGS.filter((w) => w.category === 'letters').length,
        emails: SEED_WRITINGS.filter((w) => w.category === 'emails').length,
      };
      const writings_total = Object.values(counts).reduce((a, b) => a + b, 0);
      const conversations_total = CURATED_CONVERSATIONS.length;
      return {
        counts,
        writings_total,
        conversations_total,
        library_total: writings_total + conversations_total,
        source: 'fallback',
        fallbackReason,
      };
    }
  },

  // Conversation Practice Library & AI Consulted Review
  async getConversations(params?: { search?: string; level?: CefrLevel | 'All' }): Promise<ConversationListResponse> {
    return fetchConversationsWithFallback({
      params,
      seedConversations: CURATED_CONVERSATIONS,
      apiBase: API_BASE,
    });
  },

  async getConversation(id: string): Promise<ConversationItem> {
    try {
      const item = await fetchIdempotentJson<ConversationItem>(`${API_BASE}/conversations/${id}`, {
        timeoutMs: DEFAULT_READ_TIMEOUT_MS,
        maxRetries: 1,
      });
      return { ...item, source: 'api' };
    } catch (err) {
      const reason = describeError(err);
      console.warn('API fetch conversation error, falling back to curated samples:', reason);
      const found = CURATED_CONVERSATIONS.find((c) => c.id === id);
      if (found) {
        return { ...found, source: 'fallback', fallbackReason: reason };
      }
      throw new Error(reason || 'Conversation not found');
    }
  },

  async requestConversationReview(data: {
    conversation_id: string;
    title: string;
    main_topic: string;
    speakers: string[];
    turns: { speaker: string; text: string }[];
  }): Promise<ConversationReview> {
    // Non-idempotent POST: never blind-retry, and never fabricate a fake live AI review on error.
    const res = await fetch(`${API_BASE}/evaluate/conversation-review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: createTimeoutSignal(45000),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      const detail =
        (errBody && typeof errBody.detail === 'string' && errBody.detail) ||
        `AI Consulted Review unavailable (HTTP ${res.status}).`;
      throw new Error(detail);
    }

    return res.json();
  },
};
