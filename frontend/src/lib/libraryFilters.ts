import type { CategoryType, CefrLevel } from '../types/index.ts';

export const SINGULAR_FORMAT_LABEL: Record<CategoryType, string> = {
  stories: 'Story',
  articles: 'Article',
  letters: 'Letter',
  emails: 'Email',
};

export const PUBLISHING_THRESHOLD_SHORT = 'CEFR A1 or higher (A1+)';
export const PUBLISHING_THRESHOLD_DETAIL =
  'at least 20 words, score 50+, and CEFR A1 or higher (A1+)';

export function getIndefiniteArticle(noun: string): 'a' | 'an' {
  const trimmed = noun.trim().toLowerCase();
  if (!trimmed) return 'a';
  return /^[aeiou]/.test(trimmed) ? 'an' : 'a';
}

/**
 * Generates grammatically natural CTA labels such as:
 * "Write a Story", "Write an Article", "Write a Letter", "Write an Email".
 */
export function getWriteCtaLabel(category: CategoryType, suffix = ''): string {
  const noun = SINGULAR_FORMAT_LABEL[category] || 'Piece';
  const article = getIndefiniteArticle(noun);
  return `Write ${article} ${noun}${suffix}`;
}

export function hasActiveLibraryFilters(search: string, selectedLevel: CefrLevel | 'All'): boolean {
  return Boolean(search.trim()) || selectedLevel !== 'All';
}

export function formatLibraryCountLabel(count: number, hasFilters: boolean): string {
  const noun = count === 1 ? 'piece' : 'pieces';
  return hasFilters ? `${count} matching ${noun}` : `${count} ${noun} in library`;
}
