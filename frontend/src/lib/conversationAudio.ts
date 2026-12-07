import type { ConversationTurn } from '../types/index.ts';

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'unavailable';

export interface VoiceLike {
  name: string;
  lang: string;
}

export interface UtteranceLike {
  text: string;
  rate: number;
  pitch: number;
  lang: string;
  voice?: VoiceLike | null;
  onend: (() => void) | null;
  onerror: ((event?: unknown) => void) | null;
}

export interface SpeechSynthLike {
  speaking?: boolean;
  paused?: boolean;
  cancel: () => void;
  pause: () => void;
  resume: () => void;
  speak: (utterance: UtteranceLike) => void;
  getVoices?: () => VoiceLike[];
}

export interface SpeakerVoiceAssignment<TVoice extends VoiceLike = VoiceLike> {
  voice: TVoice | null;
  pitch: number;
  label: string;
}

export function assignSpeakerVoices<TVoice extends VoiceLike>(
  speakers: string[],
  availableVoices: TVoice[]
): {
  assignments: Record<string, SpeakerVoiceAssignment<TVoice>>;
  distinctVoiceCount: number;
} {
  const englishVoices = availableVoices.filter((v) =>
    (v.lang || '').toLowerCase().startsWith('en')
  );
  const pool = englishVoices.length > 0 ? englishVoices : availableVoices;
  const assignments: Record<string, SpeakerVoiceAssignment<TVoice>> = {};
  const usedVoiceNames = new Set<string>();

  speakers.forEach((speaker, idx) => {
    if (pool.length === 0) {
      assignments[speaker] = {
        voice: null,
        pitch: idx % 2 === 0 ? 1.0 : 1.08,
        label: 'Default browser voice',
      };
      return;
    }
    const chosen = pool[idx % pool.length];
    usedVoiceNames.add(chosen.name);
    assignments[speaker] = {
      voice: chosen,
      // Apply subtle pitch contrast when fewer than 2 distinct voices exist
      pitch: pool.length >= 2 ? 1.0 : idx % 2 === 0 ? 1.0 : 1.08,
      label: chosen.name,
    };
  });

  return {
    assignments,
    distinctVoiceCount: usedVoiceNames.size,
  };
}

export interface ConversationAudioSnapshot {
  status: PlaybackStatus;
  activeTurnIndex: number | null;
  speed: number;
  mode: 'sequence' | 'single' | null;
  errorMessage: string | null;
  currentTime?: number;
  duration?: number;
  audioKind?: 'synthesis' | 'recording';
}

export interface ConversationPlaybackController {
  getSnapshot(): ConversationAudioSnapshot;
  playOrResume(): void;
  pause(): void;
  restart(): void;
  replayTurn(index: number): void;
  setSpeed(nextSpeed: number): void;
  seekTo?(seconds: number): void;
  stop(): void;
}

export function formatAudioTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return '00:00';
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function findTurnIndexAtTime(turns: ConversationTurn[], seconds: number): number | null {
  if (!Number.isFinite(seconds) || seconds < 0 || turns.length === 0) {
    return null;
  }
  let lastStarted: number | null = null;
  for (let i = 0; i < turns.length; i += 1) {
    const start = turns[i].start_seconds;
    const end = turns[i].end_seconds;
    if (typeof start !== 'number') continue;
    if (seconds >= start) {
      lastStarted = i;
      if (typeof end !== 'number' || seconds < end || i === turns.length - 1) {
        return i;
      }
    }
  }
  return lastStarted;
}

export interface RecordedAudioElementLike {
  currentTime: number;
  duration: number;
  playbackRate: number;
  paused: boolean;
  ended: boolean;
  play: () => Promise<void> | void;
  pause: () => void;
}

export type UtteranceFactory = (text: string) => UtteranceLike;

export class ConversationAudioController implements ConversationPlaybackController {
  private turns: ConversationTurn[];
  private speakers: string[];
  private synth: SpeechSynthLike | null;
  private createUtterance: UtteranceFactory;
  private onChange: (snapshot: ConversationAudioSnapshot) => void;

  private generation = 0;
  private status: PlaybackStatus = 'idle';
  private activeTurnIndex: number | null = null;
  private speed = 1;
  private mode: 'sequence' | 'single' | null = null;
  private errorMessage: string | null = null;
  // Retain reference while speaking to prevent Chromium GC from dropping in-flight utterances.
  private activeUtterance: UtteranceLike | null = null;

  constructor(options: {
    turns: ConversationTurn[];
    speakers: string[];
    synth: SpeechSynthLike | null;
    createUtterance: UtteranceFactory;
    onChange: (snapshot: ConversationAudioSnapshot) => void;
  }) {
    this.turns = options.turns;
    this.speakers = options.speakers;
    this.synth = options.synth;
    this.createUtterance = options.createUtterance;
    this.onChange = options.onChange;

    if (!this.synth) {
      this.status = 'unavailable';
      this.errorMessage =
        'Speech playback is unavailable in this browser. The full conversation script remains ready to read and review.';
    }
  }

  getSnapshot(): ConversationAudioSnapshot {
    return {
      status: this.status,
      activeTurnIndex: this.activeTurnIndex,
      speed: this.speed,
      mode: this.mode,
      errorMessage: this.errorMessage,
      audioKind: 'synthesis',
    };
  }

  private emit() {
    this.onChange(this.getSnapshot());
  }

  private speakTurnAt(index: number, mode: 'sequence' | 'single') {
    if (!this.synth) {
      this.status = 'unavailable';
      this.errorMessage =
        'Speech playback is unavailable in this browser. The full conversation script remains ready to read and review.';
      this.emit();
      return;
    }

    if (index < 0 || index >= this.turns.length) {
      this.stop();
      return;
    }

    this.generation += 1;
    const currentGen = this.generation;
    // Cancel any previous turn before queuing the next utterance to prevent overlap.
    this.synth.cancel();

    const turn = this.turns[index];
    const voices = this.synth.getVoices ? this.synth.getVoices() : [];
    const { assignments } = assignSpeakerVoices(this.speakers, voices);
    const assigned = assignments[turn.speaker];

    const utterance = this.createUtterance(turn.text);
    utterance.rate = this.speed;
    utterance.pitch = assigned?.pitch ?? 1.0;
    utterance.lang = assigned?.voice?.lang || 'en-US';
    if (assigned?.voice) {
      utterance.voice = assigned.voice;
    }

    this.status = 'playing';
    this.activeTurnIndex = index;
    this.mode = mode;
    this.errorMessage = null;
    this.activeUtterance = utterance;
    this.emit();

    utterance.onend = () => {
      if (currentGen !== this.generation) return;
      if (this.status !== 'playing') return;

      if (mode === 'sequence' && index + 1 < this.turns.length) {
        this.speakTurnAt(index + 1, 'sequence');
      } else {
        this.activeUtterance = null;
        this.status = 'idle';
        this.activeTurnIndex = null;
        this.mode = null;
        this.emit();
      }
    };

    utterance.onerror = () => {
      if (currentGen !== this.generation) return;
      this.activeUtterance = null;
      this.status = 'idle';
      this.activeTurnIndex = null;
      this.mode = null;
      this.errorMessage =
        'Audio playback interrupted. You can replay any turn or continue reading the script below.';
      this.emit();
    };

    this.synth.speak(utterance);
  }

  playOrResume() {
    if (!this.synth) {
      this.status = 'unavailable';
      this.errorMessage =
        'Speech playback is unavailable in this browser. The full conversation script remains ready to read and review.';
      this.emit();
      return;
    }

    if (this.status === 'paused' && this.activeTurnIndex !== null) {
      this.status = 'playing';
      if (this.synth.paused) {
        this.synth.resume();
        this.emit();
      } else {
        this.speakTurnAt(this.activeTurnIndex, this.mode || 'sequence');
      }
      return;
    }

    if (this.status === 'playing') {
      return;
    }

    const startIndex = this.activeTurnIndex ?? 0;
    this.speakTurnAt(startIndex, 'sequence');
  }

  pause() {
    if (!this.synth || this.status !== 'playing') return;
    this.status = 'paused';
    this.synth.pause();
    this.emit();
  }

  restart() {
    if (!this.synth) {
      this.status = 'unavailable';
      this.errorMessage =
        'Speech playback is unavailable in this browser. The full conversation script remains ready to read and review.';
      this.emit();
      return;
    }
    this.speakTurnAt(0, 'sequence');
  }

  replayTurn(index: number) {
    this.speakTurnAt(index, 'single');
  }

  setSpeed(nextSpeed: number) {
    this.speed = nextSpeed;
    if (this.status === 'playing' && this.activeTurnIndex !== null) {
      this.speakTurnAt(this.activeTurnIndex, this.mode || 'sequence');
      return;
    }
    this.emit();
  }

  stop() {
    this.generation += 1;
    this.activeUtterance = null;
    if (this.synth) {
      this.synth.cancel();
    }
    if (this.status !== 'unavailable') {
      this.status = 'idle';
    }
    this.activeTurnIndex = null;
    this.mode = null;
    this.emit();
  }
}

export class RecordedConversationAudioController implements ConversationPlaybackController {
  private turns: ConversationTurn[];
  private audio: RecordedAudioElementLike | null;
  private onChange: (snapshot: ConversationAudioSnapshot) => void;

  private status: PlaybackStatus = 'idle';
  private activeTurnIndex: number | null = null;
  private speed = 1;
  private mode: 'sequence' | 'single' | null = null;
  private errorMessage: string | null = null;
  private currentTime = 0;
  private duration = 0;
  private singleTargetStart: number | null = null;
  private singleTargetEnd: number | null = null;

  constructor(options: {
    turns: ConversationTurn[];
    audio: RecordedAudioElementLike | null;
    initialDuration?: number;
    onChange: (snapshot: ConversationAudioSnapshot) => void;
  }) {
    this.turns = options.turns;
    this.audio = options.audio;
    this.duration = options.initialDuration ?? 0;
    this.onChange = options.onChange;

    if (!this.audio) {
      this.status = 'unavailable';
      this.errorMessage =
        'Audio recording could not be initialized in this browser. The full conversation script remains ready to read and review.';
    }
  }

  getSnapshot(): ConversationAudioSnapshot {
    return {
      status: this.status,
      activeTurnIndex: this.activeTurnIndex,
      speed: this.speed,
      mode: this.mode,
      errorMessage: this.errorMessage,
      currentTime: this.currentTime,
      duration: this.duration,
      audioKind: 'recording',
    };
  }

  private emit() {
    this.onChange(this.getSnapshot());
  }

  private startPlayback() {
    if (!this.audio) {
      this.status = 'unavailable';
      this.errorMessage =
        'Audio recording is unavailable in this browser. The full conversation script remains ready to read and review.';
      this.emit();
      return;
    }

    this.audio.playbackRate = this.speed;
    this.status = 'playing';
    this.errorMessage = null;
    this.emit();

    try {
      const result = this.audio.play();
      if (result && typeof (result as Promise<void>).catch === 'function') {
        (result as Promise<void>).catch((err: unknown) => {
          if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') {
            return;
          }
          if (this.status === 'playing') {
            this.status = 'idle';
            this.errorMessage =
              'Audio playback could not start automatically. Press Listen again or continue reading the transcript below.';
            this.emit();
          }
        });
      }
    } catch {
      this.status = 'idle';
      this.errorMessage =
        'Audio playback could not start in this browser. The full conversation script remains ready to read and review.';
      this.emit();
    }
  }

  playOrResume() {
    if (!this.audio) {
      this.status = 'unavailable';
      this.errorMessage =
        'Audio recording is unavailable in this browser. The full conversation script remains ready to read and review.';
      this.emit();
      return;
    }

    if (this.status === 'paused' && this.activeTurnIndex !== null) {
      this.startPlayback();
      return;
    }

    if (this.status === 'playing') {
      return;
    }

    this.mode = 'sequence';
    this.singleTargetStart = null;
    this.singleTargetEnd = null;
    const seekTarget =
      this.activeTurnIndex !== null && this.turns[this.activeTurnIndex]?.start_seconds !== undefined
        ? (this.turns[this.activeTurnIndex].start_seconds as number)
        : this.currentTime;
    if (Math.abs((this.audio.currentTime || 0) - seekTarget) > 0.25) {
      this.audio.currentTime = seekTarget;
    }
    this.currentTime = this.audio.currentTime || seekTarget;
    this.activeTurnIndex = findTurnIndexAtTime(this.turns, this.currentTime) ?? 0;
    this.startPlayback();
  }

  pause() {
    if (!this.audio || this.status !== 'playing') return;
    this.audio.pause();
    this.status = 'paused';
    this.emit();
  }

  restart() {
    if (!this.audio) {
      this.status = 'unavailable';
      this.emit();
      return;
    }
    this.mode = 'sequence';
    this.singleTargetStart = null;
    this.singleTargetEnd = null;
    this.audio.currentTime = 0;
    this.currentTime = 0;
    this.activeTurnIndex = 0;
    this.startPlayback();
  }

  replayTurn(index: number) {
    if (!this.audio) {
      this.status = 'unavailable';
      this.emit();
      return;
    }
    if (index < 0 || index >= this.turns.length) {
      return;
    }
    const turn = this.turns[index];
    const start = turn.start_seconds ?? 0;
    const end = typeof turn.end_seconds === 'number' ? turn.end_seconds : null;

    this.mode = 'single';
    this.singleTargetStart = start;
    this.singleTargetEnd = end;
    this.audio.currentTime = start;
    this.currentTime = start;
    this.activeTurnIndex = index;
    this.startPlayback();
  }

  seekTo(seconds: number) {
    if (!this.audio) return;
    const maxTime = this.duration > 0 ? this.duration : Number.POSITIVE_INFINITY;
    const clamped = Math.max(0, Math.min(seconds, maxTime));
    this.audio.currentTime = clamped;
    this.currentTime = clamped;
    this.mode = 'sequence';
    this.singleTargetStart = null;
    this.singleTargetEnd = null;
    this.activeTurnIndex = findTurnIndexAtTime(this.turns, clamped) ?? 0;
    this.emit();
  }

  setSpeed(nextSpeed: number) {
    this.speed = nextSpeed;
    if (this.audio) {
      this.audio.playbackRate = nextSpeed;
    }
    this.emit();
  }

  handleLoadedMetadata(duration: number) {
    if (Number.isFinite(duration) && duration > 0) {
      this.duration = duration;
      this.emit();
    }
  }

  handleTimeUpdate(currentTime?: number) {
    if (!this.audio) return;
    const now = typeof currentTime === 'number' ? currentTime : this.audio.currentTime || 0;
    this.currentTime = now;

    if (
      this.status === 'playing' &&
      this.mode === 'single' &&
      this.singleTargetEnd !== null &&
      this.singleTargetStart !== null &&
      now >= this.singleTargetEnd &&
      now >= this.singleTargetStart - 0.1
    ) {
      this.audio.pause();
      this.status = 'idle';
      this.activeTurnIndex = null;
      this.mode = null;
      this.singleTargetStart = null;
      this.singleTargetEnd = null;
      this.emit();
      return;
    }

    const detected = findTurnIndexAtTime(this.turns, now);
    if (detected !== null && (this.status === 'playing' || this.status === 'paused')) {
      this.activeTurnIndex = detected;
    }
    this.emit();
  }

  handleEnded() {
    this.status = 'idle';
    this.activeTurnIndex = null;
    this.mode = null;
    this.singleTargetStart = null;
    this.singleTargetEnd = null;
    this.currentTime = 0;
    this.emit();
  }

  handleError() {
    this.status = 'unavailable';
    this.activeTurnIndex = null;
    this.mode = null;
    this.singleTargetStart = null;
    this.singleTargetEnd = null;
    this.errorMessage =
      'This audio recording could not be played in your browser. The full conversation script remains ready to read and review.';
    this.emit();
  }

  stop() {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
    if (this.status !== 'unavailable') {
      this.status = 'idle';
    }
    this.activeTurnIndex = null;
    this.mode = null;
    this.singleTargetStart = null;
    this.singleTargetEnd = null;
    this.emit();
  }
}
