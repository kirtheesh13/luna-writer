import type { CefrLevel, ConversationItem, VocabularyWord } from '../types/index.ts';

export const PLAYBACK_SPEED_OPTIONS = [0.85, 1, 1.15] as const;

export function filterConversationsList(
  items: ConversationItem[],
  params?: { search?: string; level?: CefrLevel | 'All' }
): ConversationItem[] {
  let filtered = [...items];

  if (params?.level && params.level !== 'All') {
    filtered = filtered.filter((c) => c.level === params.level);
  }

  if (params?.search?.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.main_topic.toLowerCase().includes(q) ||
        c.context.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.speakers.some((s) => s.toLowerCase().includes(q)) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  return filtered;
}

export function formatConversationCountLabel(count: number, hasFilters: boolean): string {
  const noun = count === 1 ? 'conversation' : 'conversations';
  return hasFilters ? `${count} matching ${noun}` : `${count} ${noun} in library`;
}

export function normalizeSavedWordSet(vocabList: Pick<VocabularyWord, 'word'>[]): Set<string> {
  const set = new Set<string>();
  for (const item of vocabList) {
    const cleaned = (item.word || '').trim().toLowerCase();
    if (cleaned) set.add(cleaned);
  }
  return set;
}

export function isTermAlreadySaved(savedSet: Set<string>, term: string): boolean {
  const cleaned = (term || '').trim().toLowerCase();
  return Boolean(cleaned) && savedSet.has(cleaned);
}
