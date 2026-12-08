import test from 'node:test';
import assert from 'node:assert/strict';

import {
  fetchIdempotentJson,
  fetchWritingsWithFallback,
  filterFallbackWritings,
} from '../src/lib/libraryClient.ts';
import {
  formatLibraryCountLabel,
  getIndefiniteArticle,
  getWriteCtaLabel,
  hasActiveLibraryFilters,
} from '../src/lib/libraryFilters.ts';
import {
  cleanInteractiveWord,
  computeWordPopupPosition,
  formatWordAnnouncement,
  getNextInteractiveWordKey,
  tokenizeParagraphsForReader,
} from '../src/lib/readerAccessibility.ts';
import {
  isNavItemActive,
  MERGED_GROWTH_PATHS,
  NAV_GROUPS,
} from '../src/lib/navigationConfig.ts';
import type { Writing } from '../src/types/index.ts';

const SAMPLE_WRITINGS: Writing[] = [
  {
    id: 'story-1',
    title: 'A Morning in the Green Park',
    category: 'stories',
    topic: 'Nature',
    level: 'A1',
    status: 'published',
    visibility: 'public',
    author_name: 'Maya',
    description: 'Walks and sunshine in a quiet park.',
    content: 'My name is Anna. We walk in the park.',
    tags: ['Park', 'Beginner'],
    word_count: 10,
    reading_time_minutes: 1,
    is_sample: true,
    created_at: '2026-11-01T00:00:00Z',
    updated_at: '2026-11-01T00:00:00Z',
  },
  {
    id: 'article-1',
    title: 'Habits of Mindful Readers',
    category: 'articles',
    topic: 'Reading',
    level: 'B1',
    status: 'published',
    visibility: 'public',
    author_name: 'Julian',
    description: 'How daily reading transforms writing craft.',
    content: 'Daily reading deepens curiosity.',
    tags: ['Habits', 'Focus'],
    word_count: 5,
    reading_time_minutes: 1,
    is_sample: true,
    created_at: '2026-11-02T00:00:00Z',
    updated_at: '2026-11-02T00:00:00Z',
  },
];

test('fetchWritingsWithFallback returns live API payload including valid empty search results', async () => {
  const warnings: string[] = [];
  let calls = 0;

  const res = await fetchWritingsWithFallback({
    params: { category: 'articles', search: 'nonexistent-topic' },
    seedWritings: SAMPLE_WRITINGS,
    sleepFn: async () => {},
    logger: { warn: (m) => warnings.push(m) },
    fetchFn: (async () => {
      calls += 1;
      return new Response(JSON.stringify({ items: [], total: 0, category: 'articles' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch,
  });

  assert.equal(calls, 1);
  assert.equal(res.source, 'api');
  assert.equal(res.total, 0);
  assert.deepEqual(res.items, []);
  assert.equal(warnings.length, 0);
});

test('fetchWritingsWithFallback retries transient timeout once and recovers when API responds', async () => {
  const warnings: string[] = [];
  let attempt = 0;

  const res = await fetchWritingsWithFallback({
    params: { category: 'stories' },
    seedWritings: SAMPLE_WRITINGS,
    maxRetries: 1,
    sleepFn: async () => {},
    logger: { warn: (m) => warnings.push(m) },
    fetchFn: (async () => {
      attempt += 1;
      if (attempt === 1) {
        const timeoutErr = new Error('The operation timed out.');
        timeoutErr.name = 'TimeoutError';
        throw timeoutErr;
      }
      return new Response(JSON.stringify({ items: [SAMPLE_WRITINGS[0]], total: 1 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch,
  });

  assert.equal(attempt, 2);
  assert.equal(res.source, 'api');
  assert.equal(res.items.length, 1);
  assert.equal(warnings.length, 1);
});

test('fetchWritingsWithFallback falls back cleanly with diagnostics on persistent timeout', async () => {
  const warnings: string[] = [];
  let attempts = 0;

  const res = await fetchWritingsWithFallback({
    params: { category: 'articles' },
    seedWritings: SAMPLE_WRITINGS,
    maxRetries: 1,
    sleepFn: async () => {},
    logger: { warn: (m) => warnings.push(m) },
    fetchFn: (async () => {
      attempts += 1;
      const timeoutErr = new Error('Timed out waiting for Render server');
      timeoutErr.name = 'TimeoutError';
      throw timeoutErr;
    }) as typeof fetch,
  });

  assert.equal(attempts, 2);
  assert.equal(res.source, 'fallback');
  assert.match(res.fallbackReason || '', /TimeoutError/);
  assert.equal(res.items.length, 1);
  assert.equal(res.items[0].id, 'article-1');
  assert.ok(warnings.some((w) => w.includes('API fetch unavailable, using built-in library data')));
});

test('fetchIdempotentJson does not retry non-transient 404 client errors', async () => {
  let attempts = 0;

  await assert.rejects(
    () =>
      fetchIdempotentJson('/api/writings/missing', {
        maxRetries: 2,
        sleepFn: async () => {},
        fetchFn: (async () => {
          attempts += 1;
          return new Response('Not Found', { status: 404, statusText: 'Not Found' });
        }) as typeof fetch,
      }),
    /HTTP 404/
  );

  assert.equal(attempts, 1);
});

test('library search, CEFR filter, empty-state detection, and reset restore full list', () => {
  const matched = filterFallbackWritings(SAMPLE_WRITINGS, {
    category: 'articles',
    search: 'Mindful',
    level: 'B1',
  });
  assert.equal(matched.length, 1);
  assert.equal(hasActiveLibraryFilters('Mindful', 'B1'), true);
  assert.equal(formatLibraryCountLabel(matched.length, true), '1 matching piece');

  const noMatches = filterFallbackWritings(SAMPLE_WRITINGS, {
    category: 'articles',
    search: 'astronomy',
    level: 'C2',
  });
  assert.equal(noMatches.length, 0);
  assert.equal(formatLibraryCountLabel(0, true), '0 matching pieces');

  // Reset filters restores category items cleanly
  const reset = filterFallbackWritings(SAMPLE_WRITINGS, {
    category: 'articles',
    search: '',
    level: 'All',
  });
  assert.equal(reset.length, 1);
  assert.equal(hasActiveLibraryFilters('', 'All'), false);
  assert.equal(formatLibraryCountLabel(reset.length, false), '1 piece in library');
});

test('writing CTA grammar uses natural indefinite articles for every format', () => {
  assert.equal(getIndefiniteArticle('Article'), 'an');
  assert.equal(getIndefiniteArticle('Email'), 'an');
  assert.equal(getIndefiniteArticle('Story'), 'a');
  assert.equal(getIndefiniteArticle('Letter'), 'a');

  assert.equal(getWriteCtaLabel('stories'), 'Write a Story');
  assert.equal(getWriteCtaLabel('articles'), 'Write an Article');
  assert.equal(getWriteCtaLabel('letters'), 'Write a Letter');
  assert.equal(getWriteCtaLabel('emails'), 'Write an Email');
  assert.equal(getWriteCtaLabel('articles', ' Now'), 'Write an Article Now');
  assert.equal(getWriteCtaLabel('emails', ' Now'), 'Write an Email Now');
});

test('reader word tokenization supports roving keyboard focus and accessible announcements', () => {
  const sample = 'A luminous lantern.\n\nCalm waters shimmered!';
  const { paragraphs, interactiveKeys } = tokenizeParagraphsForReader(sample);

  assert.equal(paragraphs.length, 2);
  // Single-letter token "A" is skipped from interactive tab/arrow order while 2+ letter words stay interactive
  assert.equal(cleanInteractiveWord('lantern.'), 'lantern');
  assert.equal(cleanInteractiveWord('shimmered!'), 'shimmered');
  assert.deepEqual(interactiveKeys, ['0:1', '0:2', '1:0', '1:1', '1:2']);

  assert.equal(getNextInteractiveWordKey(interactiveKeys, '0:1', 'next'), '0:2');
  assert.equal(getNextInteractiveWordKey(interactiveKeys, '0:2', 'prev'), '0:1');
  assert.equal(getNextInteractiveWordKey(interactiveKeys, '0:1', 'prev'), '0:1');
  assert.equal(getNextInteractiveWordKey(interactiveKeys, '0:1', 'last'), '1:2');
  assert.equal(getNextInteractiveWordKey(interactiveKeys, '1:2', 'first'), '0:1');

  assert.match(formatWordAnnouncement('open', 'luminous'), /Word helper opened for luminous/);
  assert.match(formatWordAnnouncement('speak', 'luminous'), /Pronouncing luminous/);
  assert.match(
    formatWordAnnouncement('speak-unsupported', 'luminous'),
    /unavailable in this browser/
  );
  assert.match(
    formatWordAnnouncement('saved', 'luminous', 'Lantern Harbor'),
    /Saved luminous from Lantern Harbor to your Word Bank/
  );
});

test('navigation groups order Speaking before Writing and submerge Growth & Achievements', () => {
  assert.deepEqual(
    NAV_GROUPS.map((g) => g.id),
    ['speaking', 'writing']
  );
  assert.equal(NAV_GROUPS[0].label, 'Speaking');

  assert.deepEqual(
    NAV_GROUPS[0].items.map((i) => i.name),
    ['Conversations']
  );

  assert.deepEqual(
    NAV_GROUPS[1].items.map((i) => i.name),
    ['Stories', 'Articles', 'Letters', 'Emails', 'Growth & Achievements', 'My Write-Ups', 'Word Bank']
  );

  const growthItem = NAV_GROUPS[1].items.find((i) => i.id === 'growth-achievements');
  assert.ok(growthItem);
  for (const route of MERGED_GROWTH_PATHS) {
    assert.equal(isNavItemActive(route, growthItem), true);
  }
  assert.equal(isNavItemActive('/vocabulary', growthItem), false);
});

test('computeWordPopupPosition anchors popup near clicked word across viewport top, scrolled middle, and bottom edges', () => {
  const vp = { width: 1440, height: 900 };

  const nearTop = computeWordPopupPosition({ top: 90, bottom: 114, left: 200 }, vp);
  assert.equal(nearTop.placement, 'below');
  assert.equal(nearTop.top, 124);
  assert.equal(nearTop.left, 176);

  const midScrolled = computeWordPopupPosition({ top: 460, bottom: 484, left: 520 }, vp);
  assert.equal(midScrolled.placement, 'above');
  assert.equal(midScrolled.top, 408);
  assert.equal(midScrolled.left, 496);

  const nearBottomRight = computeWordPopupPosition({ top: 870, bottom: 894, left: 1390 }, vp);
  assert.equal(nearBottomRight.placement, 'above');
  assert.equal(nearBottomRight.top, 818);
  assert.equal(nearBottomRight.left, 1120);
});
