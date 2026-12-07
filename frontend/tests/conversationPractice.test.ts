import test from 'node:test';
import assert from 'node:assert/strict';

import { CURATED_CONVERSATIONS } from '../src/data/conversationsData.ts';
import {
  assignSpeakerVoices,
  ConversationAudioController,
  findTurnIndexAtTime,
  formatAudioTime,
  RecordedConversationAudioController,
  type RecordedAudioElementLike,
  type SpeechSynthLike,
  type UtteranceLike,
} from '../src/lib/conversationAudio.ts';
import {
  filterConversationsList,
  formatConversationCountLabel,
  isTermAlreadySaved,
  normalizeSavedWordSet,
  PLAYBACK_SPEED_OPTIONS,
} from '../src/lib/conversationHelpers.ts';
import { fetchConversationsWithFallback } from '../src/lib/libraryClient.ts';
import type { ConversationTurn } from '../src/types/index.ts';

function createMockSynth(voices: { name: string; lang: string }[] = []) {
  const spoken: UtteranceLike[] = [];
  let cancelCount = 0;
  let pauseCount = 0;
  let resumeCount = 0;

  const synth: SpeechSynthLike = {
    speaking: false,
    paused: false,
    cancel: () => {
      cancelCount += 1;
      synth.speaking = false;
      synth.paused = false;
    },
    pause: () => {
      pauseCount += 1;
      synth.paused = true;
    },
    resume: () => {
      resumeCount += 1;
      synth.paused = false;
      synth.speaking = true;
    },
    speak: (utterance: UtteranceLike) => {
      synth.speaking = true;
      synth.paused = false;
      spoken.push(utterance);
    },
    getVoices: () => voices,
  };

  return {
    synth,
    spoken,
    stats: () => ({ cancelCount, pauseCount, resumeCount }),
  };
}

function makeUtterance(text: string): UtteranceLike {
  return {
    text,
    rate: 1,
    pitch: 1,
    lang: 'en-US',
    voice: null,
    onend: null,
    onerror: null,
  };
}

test('curated conversations contain the AI-calibrated Neptune dialogue with valid synced timestamps', () => {
  assert.ok(CURATED_CONVERSATIONS.length >= 1);
  const first = CURATED_CONVERSATIONS[0];
  assert.equal(first.id, 'conv-neptune-01');
  assert.equal(first.level, 'C1');
  assert.equal(first.audio_url, '/audio/neptune-deep-dive.m4a');
  assert.ok(first.main_topic.length > 5);
  assert.ok(first.speakers.length >= 2);
  assert.ok(first.turns.length >= 100);
  assert.ok(first.estimated_listening_minutes >= 15);
  for (let i = 0; i < first.turns.length; i += 1) {
    const turn = first.turns[i];
    assert.equal(typeof turn.start_seconds, 'number');
    assert.equal(typeof turn.end_seconds, 'number');
    assert.ok((turn.end_seconds as number) > (turn.start_seconds as number));
    if (i > 0) {
      assert.ok((turn.start_seconds as number) >= (first.turns[i - 1].start_seconds as number));
    }
  }
});

test('conversation library filters, empty state, and reset restore full curated set', () => {
  const c1 = filterConversationsList(CURATED_CONVERSATIONS, { level: 'C1' });
  assert.ok(c1.length >= 1);
  assert.ok(c1.every((c) => c.level === 'C1'));

  const byTopic = filterConversationsList(CURATED_CONVERSATIONS, { search: 'Neptune' });
  assert.ok(byTopic.length >= 1);
  assert.equal(
    formatConversationCountLabel(byTopic.length, true),
    `${byTopic.length} matching ${byTopic.length === 1 ? 'conversation' : 'conversations'}`
  );

  const none = filterConversationsList(CURATED_CONVERSATIONS, { search: 'zzz_unknown_999' });
  assert.equal(none.length, 0);
  assert.equal(formatConversationCountLabel(none.length, true), '0 matching conversations');

  const reset = filterConversationsList(CURATED_CONVERSATIONS, { search: '', level: 'All' });
  assert.equal(reset.length, CURATED_CONVERSATIONS.length);
  assert.equal(
    formatConversationCountLabel(reset.length, false),
    `${CURATED_CONVERSATIONS.length} ${CURATED_CONVERSATIONS.length === 1 ? 'conversation' : 'conversations'} in library`
  );
});

test('fetchConversationsWithFallback honors live empty search results and falls back cleanly on timeout', async () => {
  const emptyLive = await fetchConversationsWithFallback({
    params: { search: 'nothing' },
    seedConversations: CURATED_CONVERSATIONS,
    sleepFn: async () => {},
    logger: { warn: () => {} },
    fetchFn: (async () =>
      new Response(JSON.stringify({ items: [], total: 0 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch,
  });
  assert.equal(emptyLive.source, 'api');
  assert.equal(emptyLive.total, 0);

  const fallbackRes = await fetchConversationsWithFallback({
    params: { level: 'C1' },
    seedConversations: CURATED_CONVERSATIONS,
    maxRetries: 0,
    sleepFn: async () => {},
    logger: { warn: () => {} },
    fetchFn: (async () => {
      const err = new Error('Timed out');
      err.name = 'TimeoutError';
      throw err;
    }) as typeof fetch,
  });
  assert.equal(fallbackRes.source, 'fallback');
  assert.ok(fallbackRes.items.length >= 1);
  assert.ok(fallbackRes.items.every((i) => i.level === 'C1'));
});

test('ConversationAudioController does not autoplay, plays sequentially without overlap, and supports pause/resume/restart/speed/replay', () => {
  const turns: ConversationTurn[] = [
    { id: 't1', speaker: 'Maya', text: 'First turn line.' },
    { id: 't2', speaker: 'Ben', text: 'Second turn line.' },
    { id: 't3', speaker: 'Maya', text: 'Third turn line.' },
  ];
  const mock = createMockSynth([
    { name: 'English Female', lang: 'en-US' },
    { name: 'English Male', lang: 'en-GB' },
  ]);
  const snapshots: ReturnType<ConversationAudioController['getSnapshot']>[] = [];

  const controller = new ConversationAudioController({
    turns,
    speakers: ['Maya', 'Ben'],
    synth: mock.synth,
    createUtterance: makeUtterance,
    onChange: (snap) => snapshots.push(snap),
  });

  // Never autoplays before user clicks Listen
  assert.equal(controller.getSnapshot().status, 'idle');
  assert.equal(mock.spoken.length, 0);

  // Start playback -> cancels before speaking, assigns distinct speaker voices
  controller.playOrResume();
  assert.equal(controller.getSnapshot().status, 'playing');
  assert.equal(controller.getSnapshot().activeTurnIndex, 0);
  assert.equal(mock.spoken.length, 1);
  assert.equal(mock.spoken[0].voice?.name, 'English Female');

  // Pause & Resume keep exact active turn without advancing or overlapping
  controller.pause();
  assert.equal(controller.getSnapshot().status, 'paused');
  assert.equal(controller.getSnapshot().activeTurnIndex, 0);
  controller.playOrResume();
  assert.equal(controller.getSnapshot().status, 'playing');
  assert.equal(mock.stats().resumeCount, 1);

  // Finish turn 0 -> advances automatically to turn 1 with second voice
  mock.spoken[0].onend?.();
  assert.equal(controller.getSnapshot().activeTurnIndex, 1);
  assert.equal(mock.spoken.length, 2);
  assert.equal(mock.spoken[1].voice?.name, 'English Male');

  // Speed change mid-playback restarts active turn cleanly with cancel() (no overlap)
  assert.deepEqual([...PLAYBACK_SPEED_OPTIONS], [0.85, 1, 1.15]);
  controller.setSpeed(1.15);
  assert.equal(controller.getSnapshot().activeTurnIndex, 1);
  assert.equal(mock.spoken[2].rate, 1.15);
  // Old utterance finishing asynchronously must be ignored by generation guard
  mock.spoken[1].onend?.();
  assert.equal(controller.getSnapshot().activeTurnIndex, 1);

  // Finish turn 1 -> advances to turn 2, then finishes back to idle
  mock.spoken[2].onend?.();
  assert.equal(controller.getSnapshot().activeTurnIndex, 2);
  mock.spoken[3].onend?.();
  assert.equal(controller.getSnapshot().status, 'idle');
  assert.equal(controller.getSnapshot().activeTurnIndex, null);

  // Restart starts cleanly at turn 0; replayTurn plays single turn and returns to idle
  controller.restart();
  assert.equal(controller.getSnapshot().activeTurnIndex, 0);
  controller.replayTurn(2);
  assert.equal(controller.getSnapshot().activeTurnIndex, 2);
  mock.spoken[mock.spoken.length - 1].onend?.();
  assert.equal(controller.getSnapshot().status, 'idle');
});

test('ConversationAudioController degrades gracefully when speech synthesis is unavailable and uses pitch distinction with single voice', () => {
  const { assignments, distinctVoiceCount } = assignSpeakerVoices(
    ['Maya', 'Ben'],
    [{ name: 'Single Voice', lang: 'en-US' }]
  );
  assert.equal(distinctVoiceCount, 1);
  assert.notEqual(assignments.Maya.pitch, assignments.Ben.pitch);

  const snapshots: string[] = [];
  const unavailableController = new ConversationAudioController({
    turns: [{ id: 't1', speaker: 'Maya', text: 'Hello!' }],
    speakers: ['Maya', 'Ben'],
    synth: null,
    createUtterance: makeUtterance,
    onChange: (snap) => snapshots.push(snap.status),
  });

  assert.equal(unavailableController.getSnapshot().status, 'unavailable');
  assert.match(unavailableController.getSnapshot().errorMessage || '', /unavailable/i);
  unavailableController.playOrResume();
  unavailableController.restart();
  assert.equal(unavailableController.getSnapshot().status, 'unavailable');
});

test('saved Word Bank duplicate checks normalize terms cleanly', () => {
  const savedSet = normalizeSavedWordSet([{ word: 'shade' }, { word: 'lemonade' }]);
  assert.equal(isTermAlreadySaved(savedSet, 'Shade'), true);
  assert.equal(isTermAlreadySaved(savedSet, ' lemonade '), true);
  assert.equal(isTermAlreadySaved(savedSet, 'blanket'), false);
});

test('RecordedConversationAudioController syncs turns by timestamp, supports replay/seek/speed, and handles audio errors', () => {
  const turns: ConversationTurn[] = [
    { id: 't1', speaker: 'Host', text: 'First turn.', start_seconds: 0, end_seconds: 6 },
    { id: 't2', speaker: 'Co-Host', text: 'Second turn.', start_seconds: 6, end_seconds: 12 },
    { id: 't3', speaker: 'Host', text: 'Final turn.', start_seconds: 12, end_seconds: 20 },
  ];

  assert.equal(formatAudioTime(0), '00:00');
  assert.equal(formatAudioTime(1165), '19:25');
  assert.equal(findTurnIndexAtTime(turns, 5.5), 0);
  assert.equal(findTurnIndexAtTime(turns, 6.0), 1);
  assert.equal(findTurnIndexAtTime(turns, 18.0), 2);

  let playCalls = 0;
  let pauseCalls = 0;
  const mockAudio: RecordedAudioElementLike = {
    currentTime: 0,
    duration: 20,
    playbackRate: 1,
    paused: true,
    ended: false,
    play: () => {
      playCalls += 1;
      mockAudio.paused = false;
    },
    pause: () => {
      pauseCalls += 1;
      mockAudio.paused = true;
    },
  };

  let latest = null as ReturnType<RecordedConversationAudioController['getSnapshot']> | null;
  const rec = new RecordedConversationAudioController({
    turns,
    audio: mockAudio,
    initialDuration: 20,
    onChange: (snap) => {
      latest = snap;
    },
  });

  // Never autoplays on init
  assert.equal(rec.getSnapshot().status, 'idle');
  assert.equal(playCalls, 0);

  rec.playOrResume();
  assert.equal(latest?.status, 'playing');
  assert.equal(latest?.activeTurnIndex, 0);

  rec.handleTimeUpdate(7.2);
  assert.equal(latest?.activeTurnIndex, 1);

  rec.setSpeed(1.15);
  assert.equal(mockAudio.playbackRate, 1.15);

  rec.pause();
  assert.equal(latest?.status, 'paused');
  assert.equal(latest?.activeTurnIndex, 1);
  assert.equal(pauseCalls, 1);

  rec.replayTurn(1);
  assert.equal(mockAudio.currentTime, 6);
  assert.equal(latest?.status, 'playing');
  assert.equal(latest?.mode, 'single');

  // Advancing past end of Turn 1 pauses single-turn replay cleanly
  rec.handleTimeUpdate(12.05);
  assert.equal(latest?.status, 'idle');
  assert.equal(latest?.activeTurnIndex, null);

  rec.seekTo(14);
  assert.equal(mockAudio.currentTime, 14);
  assert.equal(latest?.activeTurnIndex, 2);

  rec.handleError();
  assert.equal(latest?.status, 'unavailable');
  assert.match(latest?.errorMessage || '', /script remains ready/i);
});
