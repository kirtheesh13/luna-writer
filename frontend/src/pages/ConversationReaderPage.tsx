import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  MessageSquare,
  Palette,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { ColdStartFeedback, FallbackNoticeBanner } from '@/components/ColdStartFeedback';
import {
  assignSpeakerVoices,
  ConversationAudioController,
  ConversationAudioSnapshot,
  ConversationPlaybackController,
  formatAudioTime,
  RecordedConversationAudioController,
  SpeechSynthLike,
  UtteranceLike,
} from '@/lib/conversationAudio';
import {
  isTermAlreadySaved,
  normalizeSavedWordSet,
  PLAYBACK_SPEED_OPTIONS,
} from '@/lib/conversationHelpers';
import { ConversationItem, ConversationReview, VocabularyWord } from '@/types';

const SPEAKER_BADGE_STYLES = [
  'border-primary/40 bg-primary/15 text-primary',
  'border-emerald-500/40 bg-emerald-500/15 text-emerald-500',
  'border-amber-500/40 bg-amber-500/15 text-amber-500',
];

export const ConversationReaderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <ConversationReaderContent key={id || 'none'} id={id} />;
};

const ConversationReaderContent: React.FC<{ id?: string }> = ({ id }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    data: conversation,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['conversation', id],
    queryFn: () => (id ? api.getConversation(id) : Promise.reject('No conversation ID')),
    enabled: !!id,
    retry: (failureCount, err: any) => !String(err?.message || '').includes('404') && failureCount < 1,
  });

  // Read existing saved vocabulary to detect duplicates reliably
  const { data: savedVocab = [] } = useQuery({
    queryKey: ['my_vocabulary', user?.id ?? 'guest'],
    queryFn: () => api.getVocabulary(),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 py-12">
        <ColdStartFeedback
          isLoading={isLoading}
          onRetry={() => refetch()}
          resourceLabel="this conversation"
        />
        <div className="space-y-4 animate-pulse">
          <div className="h-10 w-48 rounded-xl bg-secondary" />
          <div className="h-44 w-full rounded-3xl bg-secondary" />
          <div className="h-72 w-full rounded-3xl bg-secondary" />
        </div>
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="mx-auto max-w-md py-20 text-center space-y-4">
        <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h2 className="font-serif text-2xl font-bold text-foreground">
          Conversation Not Found
        </h2>
        <p className="text-xs text-muted-foreground">
          The requested conversation could not be loaded or does not exist.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="btn-tactile-secondary inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-foreground"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/conversations')}
            className="btn-tactile-3d inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Library</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <ConversationLoadedView
      key={`${conversation.id}:${conversation.audio_url || 'tts'}`}
      conversation={conversation}
      savedVocab={savedVocab}
      onRefetch={() => {
        void refetch();
      }}
    />
  );
};

const ConversationLoadedView: React.FC<{
  conversation: ConversationItem;
  savedVocab: VocabularyWord[];
  onRefetch: () => void;
}> = ({ conversation, savedVocab, onRefetch }) => {
  const queryClient = useQueryClient();
  const { setIsCustomizerOpen } = useTheme();

  const usesRecording = Boolean(conversation.audio_url);
  const initialDuration = useMemo(() => {
    const lastEnd = conversation.turns[conversation.turns.length - 1]?.end_seconds;
    if (typeof lastEnd === 'number' && lastEnd > 0) return lastEnd;
    return conversation.estimated_listening_minutes * 60;
  }, [conversation]);

  const [activeTab, setActiveTab] = useState<'script' | 'review'>('script');
  const [liveStatus, setLiveStatus] = useState('');
  const [availableVoices, setAvailableVoices] = useState<{ name: string; lang: string }[]>([]);

  // Conversation audio snapshot (supports both recorded audio files and browser speech synthesis)
  const [audioState, setAudioState] = useState<ConversationAudioSnapshot>(() => {
    if (usesRecording) {
      return {
        status: 'idle',
        activeTurnIndex: null,
        speed: 1,
        mode: null,
        errorMessage: null,
        currentTime: 0,
        duration: initialDuration,
        audioKind: 'recording',
      };
    }
    const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    return {
      status: supported ? 'idle' : 'unavailable',
      activeTurnIndex: null,
      speed: 1,
      mode: null,
      errorMessage: supported
        ? null
        : 'Speech playback is unavailable in this browser. The full conversation script remains ready to read and review.',
      audioKind: 'synthesis',
    };
  });

  // AI Consulted Review state — fetched strictly on user tab selection, cached per conversation ID
  const [aiReviewState, setAiReviewState] = useState<{
    conversationId: string | null;
    data: ConversationReview | null;
    isLoading: boolean;
    error: string | null;
  }>({
    conversationId: null,
    data: null,
    isLoading: false,
    error: null,
  });

  // Track Word Bank saving feedback per vocabulary term without triggering AI review re-runs
  const [savingTerm, setSavingTerm] = useState<string | null>(null);
  const [termFeedback, setTermFeedback] = useState<
    Record<string, { status: 'saved' | 'error'; message: string }>
  >({});
  const [optimisticSavedTerms, setOptimisticSavedTerms] = useState<string[]>([]);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const recordedControllerRef = useRef<RecordedConversationAudioController | null>(null);
  const controllerRef = useRef<ConversationPlaybackController | null>(null);
  const turnRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const savedWordSet = useMemo(() => {
    const base = normalizeSavedWordSet(savedVocab);
    for (const term of optimisticSavedTerms) {
      base.add(term.toLowerCase());
    }
    return base;
  }, [savedVocab, optimisticSavedTerms]);

  const speakerVoiceInfo = useMemo(() => {
    return assignSpeakerVoices(conversation.speakers, availableVoices);
  }, [conversation, availableVoices]);

  // Listen for asynchronous browser voice loading when using synthesis fallback
  useEffect(() => {
    if (usesRecording) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const refreshVoices = () => {
      const voices = synth.getVoices().map((v) => ({ name: v.name, lang: v.lang }));
      setAvailableVoices(voices);
    };
    refreshVoices();
    synth.addEventListener?.('voiceschanged', refreshVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', refreshVoices);
    };
  }, [usesRecording]);

  // Build / tear down audio controller whenever the conversation changes (never autoplays)
  useEffect(() => {
    let active = true;

    if (usesRecording) {
      const controller = new RecordedConversationAudioController({
        turns: conversation.turns,
        audio: audioElRef.current,
        initialDuration,
        onChange: (snap) => {
          if (active) setAudioState(snap);
        },
      });
      recordedControllerRef.current = controller;
      controllerRef.current = controller;

      return () => {
        active = false;
        controller.stop();
        recordedControllerRef.current = null;
        controllerRef.current = null;
      };
    }

    const synth: SpeechSynthLike | null =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? (window.speechSynthesis as unknown as SpeechSynthLike)
        : null;

    const controller = new ConversationAudioController({
      turns: conversation.turns,
      speakers: conversation.speakers,
      synth,
      createUtterance: (text: string) => new SpeechSynthesisUtterance(text) as unknown as UtteranceLike,
      onChange: (snap) => {
        if (active) setAudioState(snap);
      },
    });

    recordedControllerRef.current = null;
    controllerRef.current = controller;

    return () => {
      active = false;
      controller.stop();
      controllerRef.current = null;
    };
  }, [conversation, initialDuration, usesRecording]);

  const fetchAIReviewForConversation = async () => {
    if (!conversation) return;
    setAiReviewState({
      conversationId: conversation.id,
      data: null,
      isLoading: true,
      error: null,
    });
    setLiveStatus('Loading AI Consulted Review for this conversation.');

    try {
      const review = await api.requestConversationReview({
        conversation_id: conversation.id,
        title: conversation.title,
        main_topic: conversation.main_topic,
        speakers: conversation.speakers,
        turns: conversation.turns.map((t) => ({ speaker: t.speaker, text: t.text })),
      });
      setAiReviewState({
        conversationId: conversation.id,
        data: review,
        isLoading: false,
        error: null,
      });
      setLiveStatus('AI Consulted Review ready.');
    } catch (err: any) {
      const msg =
        err?.message ||
        'Unable to reach the live AI Consulted Review service right now. Please try again.';
      setAiReviewState({
        conversationId: conversation.id,
        data: null,
        isLoading: false,
        error: msg,
      });
      setLiveStatus(`AI Consulted Review failed: ${msg}`);
    }
  };

  const handleSelectTab = (nextTab: 'script' | 'review') => {
    setActiveTab(nextTab);
    if (nextTab === 'review' && conversation) {
      const cachedForCurrent =
        aiReviewState.conversationId === conversation.id &&
        (aiReviewState.data !== null || aiReviewState.isLoading);
      if (!cachedForCurrent) {
        void fetchAIReviewForConversation();
      }
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelectTab(activeTab === 'script' ? 'review' : 'script');
    }
  };

  const saveVocabMutation = useMutation({
    mutationFn: async (item: {
      term: string;
      meaning_in_context: string;
      example_turn?: string | null;
    }) => {
      return api.addVocabulary({
        word: item.term,
        definition: item.meaning_in_context,
        example_sentence: item.example_turn || '',
        source_title: conversation?.title,
      });
    },
    onSuccess: (_saved, vars) => {
      setOptimisticSavedTerms((prev) =>
        prev.includes(vars.term.toLowerCase()) ? prev : [...prev, vars.term.toLowerCase()]
      );
      setTermFeedback((prev) => ({
        ...prev,
        [vars.term.toLowerCase()]: {
          status: 'saved',
          message: `Saved "${vars.term}" to your Word Bank.`,
        },
      }));
      setLiveStatus(`Saved ${vars.term} to your Word Bank.`);
      queryClient.invalidateQueries({ queryKey: ['my_vocabulary'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary_usage'] });
    },
    onError: (_err, vars) => {
      setTermFeedback((prev) => ({
        ...prev,
        [vars.term.toLowerCase()]: {
          status: 'error',
          message: `Could not save "${vars.term}". Please try again.`,
        },
      }));
      setLiveStatus(`Failed to save ${vars.term} to your Word Bank.`);
    },
    onSettled: () => {
      setSavingTerm(null);
    },
  });

  const handleSaveTerm = (item: {
    term: string;
    meaning_in_context: string;
    example_turn?: string | null;
  }) => {
    if (isTermAlreadySaved(savedWordSet, item.term) || savingTerm === item.term) {
      return;
    }
    setSavingTerm(item.term);
    saveVocabMutation.mutate(item);
  };

  const handleListenToggle = () => {
    if (!controllerRef.current || !conversation) return;
    if (audioState.status === 'playing') {
      controllerRef.current.pause();
      setLiveStatus('Conversation playback paused.');
    } else {
      controllerRef.current.playOrResume();
      if (audioState.status === 'unavailable') {
        setLiveStatus('Speech playback is unavailable in this browser.');
      } else {
        const turnIdx = audioState.activeTurnIndex ?? 0;
        const turn = conversation.turns[turnIdx];
        setLiveStatus(
          audioState.status === 'paused'
            ? `Resumed conversation at ${turn?.speaker || 'speaker'}.`
            : `Playing conversation from ${turn?.speaker || 'beginning'}.`
        );
      }
    }
  };

  const handleRestart = () => {
    if (!controllerRef.current || !conversation) return;
    controllerRef.current.restart();
    if (audioState.status === 'unavailable') {
      setLiveStatus('Speech playback is unavailable in this browser.');
    } else {
      setLiveStatus(`Restarted conversation: ${conversation.title}.`);
    }
  };

  const handleReplayTurn = (idx: number) => {
    if (!controllerRef.current || !conversation) return;
    controllerRef.current.replayTurn(idx);
    const turn = conversation.turns[idx];
    if (audioState.status === 'unavailable') {
      setLiveStatus('Speech playback is unavailable in this browser.');
    } else if (turn) {
      setLiveStatus(`Replaying turn ${idx + 1} by ${turn.speaker}.`);
    }
  };

  const handleSpeedChange = (nextSpeed: number) => {
    controllerRef.current?.setSpeed(nextSpeed);
    setLiveStatus(`Playback speed set to ${nextSpeed}x.`);
  };

  const handleSeek = (nextSeconds: number) => {
    controllerRef.current?.seekTo?.(nextSeconds);
  };

  const handleJumpToActiveTurn = () => {
    if (audioState.activeTurnIndex === null) return;
    const el = turnRefs.current[audioState.activeTurnIndex];
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const currentReview =
    aiReviewState.conversationId === conversation.id ? aiReviewState.data : null;
  const currentReviewLoading =
    aiReviewState.conversationId === conversation.id && aiReviewState.isLoading;
  const currentReviewError =
    aiReviewState.conversationId === conversation.id ? aiReviewState.error : null;

  const speakerIndexMap = Object.fromEntries(
    conversation.speakers.map((s, idx) => [s, idx])
  );

  const activeTurn =
    audioState.activeTurnIndex !== null ? conversation.turns[audioState.activeTurnIndex] : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-20 animate-fade-in">
      {/* Screen-reader live region */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveStatus}
      </div>

      {/* Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-3">
        <Link
          to="/conversations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-primary rounded-lg px-1 py-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Conversation Practice</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsCustomizerOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          title="Appearance & Typography"
        >
          <Palette className="h-3.5 w-3.5" />
          <span>Theme</span>
        </button>
      </div>

      {conversation.source === 'fallback' && (
        <FallbackNoticeBanner
          reason={conversation.fallbackReason}
          onRetry={onRefetch}
          context="built-in curated conversation"
        />
      )}

      {/* =================================================================== */}
      {/* CONVERSATION HEADER & MAIN TOPIC + AUDIO PLAYER                     */}
      {/* =================================================================== */}
      <section className="rounded-4xl border border-border/80 glass-panel-3d p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              CEFR Level {conversation.level}
            </span>
            <span className="rounded-lg border border-border bg-secondary/60 px-2.5 py-1 text-xs font-semibold text-foreground">
              {conversation.context}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-medium">
              <Users className="h-3.5 w-3.5 text-primary" />
              <span>{conversation.speakers.join(' & ')}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-medium">
              <Clock className="h-3.5 w-3.5" />
              <span>~{conversation.estimated_listening_minutes} min listen</span>
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight">
            {conversation.title}
          </h1>

          {/* Persistent Visible Main Topic Bar */}
          <div
            data-testid="conversation-main-topic"
            className="rounded-2xl border border-primary/35 bg-primary/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div className="text-xs sm:text-sm text-foreground">
              <span className="font-extrabold uppercase tracking-wider text-primary mr-2">
                Main Topic:
              </span>
              <span className="font-semibold">{conversation.main_topic}</span>
            </div>
            <span className="text-[11px] font-medium text-muted-foreground shrink-0">
              {conversation.turns.length} turns • {conversation.word_count} words
            </span>
          </div>
        </div>

        {/* Audio Player Bar (Never Autoplays) */}
        <div className="rounded-3xl border border-border/80 bg-card/85 p-4 sm:p-5 space-y-4 shadow-md">
          {usesRecording && conversation.audio_url && (
            <audio
              ref={audioElRef}
              src={conversation.audio_url}
              preload="metadata"
              onLoadedMetadata={(e) =>
                recordedControllerRef.current?.handleLoadedMetadata(e.currentTarget.duration)
              }
              onTimeUpdate={(e) =>
                recordedControllerRef.current?.handleTimeUpdate(e.currentTarget.currentTime)
              }
              onEnded={() => recordedControllerRef.current?.handleEnded()}
              onError={() => recordedControllerRef.current?.handleError()}
              className="hidden"
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Listen / Pause / Resume */}
              <button
                type="button"
                onClick={handleListenToggle}
                aria-label={
                  audioState.status === 'playing'
                    ? 'Pause conversation audio'
                    : audioState.status === 'paused'
                    ? 'Resume conversation audio'
                    : 'Listen to conversation'
                }
                className="btn-tactile-3d inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs sm:text-sm font-bold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {audioState.status === 'playing' ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>Pause</span>
                  </>
                ) : audioState.status === 'paused' ? (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    <span>Listen</span>
                  </>
                )}
              </button>

              {/* Restart */}
              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart conversation audio"
                className="btn-tactile-secondary inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold text-foreground focus-visible:outline-2 focus-visible:outline-primary"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart</span>
              </button>
            </div>

            {/* Playback Speed Options */}
            <div
              role="group"
              aria-label="Playback speed"
              className="flex items-center gap-1 rounded-xl border border-border bg-secondary/40 p-1"
            >
              <span className="text-[11px] font-semibold text-muted-foreground px-2">Speed:</span>
              {PLAYBACK_SPEED_OPTIONS.map((spd) => {
                const active = audioState.speed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleSpeedChange(spd)}
                    aria-pressed={active}
                    aria-label={`Set playback speed to ${spd}x`}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-primary ${
                      active
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {spd}x
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seek Scrubber for Recorded Audio Conversations */}
          {usesRecording && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono font-semibold text-muted-foreground w-11 shrink-0">
                  {formatAudioTime(audioState.currentTime ?? 0)}
                </span>
                <input
                  type="range"
                  aria-label="Seek conversation audio"
                  min={0}
                  max={Math.max(1, Math.round(audioState.duration ?? initialDuration))}
                  step={1}
                  value={Math.min(
                    Math.round(audioState.currentTime ?? 0),
                    Math.max(1, Math.round(audioState.duration ?? initialDuration))
                  )}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  disabled={audioState.status === 'unavailable'}
                  className="w-full accent-primary cursor-pointer h-1.5 rounded-lg"
                />
                <span className="text-[11px] font-mono font-semibold text-muted-foreground w-11 text-right shrink-0">
                  {formatAudioTime(audioState.duration ?? initialDuration)}
                </span>
              </div>
            </div>
          )}

          {/* Playback Status or Graceful Audio Unavailable Notice */}
          {audioState.status === 'unavailable' || audioState.errorMessage ? (
            <div
              role="status"
              className="rounded-2xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-foreground flex items-start gap-2"
            >
              <VolumeX className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                {audioState.errorMessage ||
                  'Audio playback is unavailable in this browser. Read the conversation script below.'}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground pt-1 border-t border-border/50">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  {audioState.status === 'playing' && activeTurn ? (
                    <>
                      Playing <strong className="text-primary">Turn {(audioState.activeTurnIndex ?? 0) + 1}</strong> of{' '}
                      {conversation.turns.length} — <strong className="text-foreground">{activeTurn.speaker}</strong>
                    </>
                  ) : audioState.status === 'paused' && activeTurn ? (
                    <>
                      Paused on <strong>Turn {(audioState.activeTurnIndex ?? 0) + 1}</strong> ({activeTurn.speaker})
                    </>
                  ) : usesRecording ? (
                    'Press Listen to hear the recorded conversation in sync with the transcript, or replay any turn below.'
                  ) : (
                    'Press Listen to hear the turns in sequence, or replay any single turn below.'
                  )}
                </span>
                {activeTurn && activeTab === 'script' && (
                  <button
                    type="button"
                    onClick={handleJumpToActiveTurn}
                    className="rounded-lg border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary hover:bg-primary/20 transition-colors"
                  >
                    Jump to Turn {(audioState.activeTurnIndex ?? 0) + 1}
                  </button>
                )}
              </div>

              <span className="text-[11px]">
                {usesRecording
                  ? 'Original recording synced with transcript'
                  : speakerVoiceInfo.distinctVoiceCount >= 2
                  ? `Distinct speaker voices active (${speakerVoiceInfo.distinctVoiceCount} voices)`
                  : availableVoices.length === 1
                  ? 'Single browser voice active (pitch variation applied)'
                  : 'Using default browser voice synthesis'}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* TWO OPTIONS DIRECTLY BELOW PLAYER: SCRIPT vs AI CONSULTED REVIEW    */}
      {/* =================================================================== */}
      <div
        role="tablist"
        aria-label="Conversation study views"
        onKeyDown={handleTabKeyDown}
        className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-md"
      >
        <button
          id="tab-script"
          type="button"
          role="tab"
          aria-selected={activeTab === 'script'}
          aria-controls="panel-script"
          onClick={() => handleSelectTab('script')}
          className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-primary ${
            activeTab === 'script'
              ? 'btn-tactile-3d text-primary-foreground shadow-md'
              : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Conversation Script</span>
        </button>

        <button
          id="tab-review"
          type="button"
          role="tab"
          aria-selected={activeTab === 'review'}
          aria-controls="panel-review"
          onClick={() => handleSelectTab('review')}
          className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-primary ${
            activeTab === 'review'
              ? 'btn-tactile-3d text-primary-foreground shadow-md'
              : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>AI Consulted Review</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* TAB PANEL 1: CONVERSATION SCRIPT (Default)                          */}
      {/* =================================================================== */}
      {activeTab === 'script' && (
        <section
          id="panel-script"
          role="tabpanel"
          aria-labelledby="tab-script"
          className="rounded-4xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/60">
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-foreground">
                Conversation Script
              </h2>
              <p className="text-xs text-muted-foreground">
                Notice how speakers react warmly, build on the previous reply, and guide gentle detours back to the Main Topic.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {conversation.turns.map((turn, idx) => {
              const speakerIdx = speakerIndexMap[turn.speaker] ?? 0;
              const badgeStyle = SPEAKER_BADGE_STYLES[speakerIdx % SPEAKER_BADGE_STYLES.length];
              const isActiveTurn = audioState.activeTurnIndex === idx && audioState.status !== 'idle';

              return (
                <div
                  key={turn.id}
                  ref={(el) => {
                    turnRefs.current[idx] = el;
                  }}
                  data-turn-index={idx}
                  data-active-turn={isActiveTurn ? 'true' : 'false'}
                  className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                    isActiveTurn
                      ? 'border-primary bg-primary/10 ring-2 ring-primary/35 shadow-md'
                      : 'border-border/70 bg-background/50 hover:border-border'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-bold ${badgeStyle}`}
                      >
                        {turn.speaker}
                      </span>
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Turn {idx + 1}
                      </span>
                      {typeof turn.start_seconds === 'number' && (
                        <span className="text-[11px] font-mono text-muted-foreground/80">
                          {formatAudioTime(turn.start_seconds)}
                        </span>
                      )}
                      {isActiveTurn && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-2.5 py-0.5 text-[10px] font-bold shadow-sm">
                          {audioState.status === 'playing' ? (
                            <span aria-hidden="true" className="inline-flex items-end gap-[2px] h-2.5">
                              <span className="soundwave-eq-bar w-[2px] h-full bg-current rounded-full" style={{ animationDelay: '0ms' }} />
                              <span className="soundwave-eq-bar w-[2px] h-full bg-current rounded-full" style={{ animationDelay: '180ms' }} />
                              <span className="soundwave-eq-bar w-[2px] h-full bg-current rounded-full" style={{ animationDelay: '90ms' }} />
                              <span className="soundwave-eq-bar w-[2px] h-full bg-current rounded-full" style={{ animationDelay: '260ms' }} />
                            </span>
                          ) : (
                            <Volume2 className="h-3 w-3" />
                          )}
                          <span>{audioState.status === 'paused' ? 'Paused' : 'Speaking now'}</span>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleReplayTurn(idx)}
                      aria-label={`Replay turn ${idx + 1} by ${turn.speaker}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:border-primary/40 hover:text-primary active:scale-90 transition-all focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Replay</span>
                    </button>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-foreground">
                    {turn.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB PANEL 2: AI CONSULTED REVIEW (Fetched only when selected)       */}
      {/* =================================================================== */}
      {activeTab === 'review' && (
        <section
          id="panel-review"
          role="tabpanel"
          aria-labelledby="tab-review"
          className="rounded-4xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl space-y-6"
        >
          {currentReviewLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="font-serif text-lg font-bold text-foreground">
                Generating AI Consulted Review...
              </p>
              <p className="text-xs text-muted-foreground max-w-md">
                Analyzing how speakers keep the dialogue lively, stay centered on the Main Topic, and use natural vocabulary.
              </p>
            </div>
          ) : currentReviewError ? (
            <div
              role="alert"
              className="rounded-3xl border border-destructive/40 bg-destructive/10 p-6 text-center space-y-3"
            >
              <AlertTriangle className="mx-auto h-9 w-9 text-destructive" />
              <h3 className="font-serif text-lg font-bold text-foreground">
                AI Consulted Review Unavailable
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
                {currentReviewError}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => void fetchAIReviewForConversation()}
                  className="btn-tactile-3d inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold text-primary-foreground"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry AI Review</span>
                </button>
              </div>
            </div>
          ) : currentReview ? (
            <div className="space-y-6 animate-fade-in">
              {/* 1. CEFR REVIEW */}
              <div className="rounded-3xl border border-primary/35 bg-gradient-to-br from-primary/10 via-secondary/30 to-background p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-lg sm:text-xl font-extrabold text-foreground">
                    CEFR Review
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="rounded-xl bg-primary text-primary-foreground px-3 py-1 text-xs font-extrabold">
                      Estimated Level: {currentReview.cefr_review.estimated_level}
                    </span>
                    <span className="rounded-xl border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground capitalize">
                      Confidence: {currentReview.cefr_review.confidence}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-foreground">
                  {currentReview.cefr_review.explanation}
                </p>

                <div className="rounded-2xl border border-border/80 bg-card/80 px-3.5 py-2.5 text-[11px] sm:text-xs text-muted-foreground flex items-start gap-2">
                  <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{currentReview.cefr_review.disclaimer}</span>
                </div>
              </div>

              {/* 2. PROS */}
              <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-5 sm:p-6 space-y-3">
                <h2 className="font-serif text-lg font-extrabold text-emerald-500">
                  Pros
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-foreground">
                  {currentReview.pros.map((pro, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 3. CONS */}
              <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-5 sm:p-6 space-y-3">
                <h2 className="font-serif text-lg font-extrabold text-amber-500">
                  Cons
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-foreground">
                  {currentReview.cons.map((con, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 4. GOOD VOCABULARIES */}
              <div className="rounded-3xl border border-border bg-background/50 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-extrabold text-foreground">
                      Good Vocabularies
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Useful words and phrases taken directly from this conversation. Click Save to Word Bank to keep any expression for review.
                    </p>
                  </div>
                  <Link
                    to="/vocabulary"
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Open Word Bank →
                  </Link>
                </div>

                {currentReview.good_vocabularies.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3">
                    {currentReview.good_vocabularies.map((item) => {
                      const savedAlready = isTermAlreadySaved(savedWordSet, item.term);
                      const isSavingThis = savingTerm === item.term;
                      const feedback = termFeedback[item.term.toLowerCase()];

                      return (
                        <div
                          key={item.term}
                          className="rounded-2xl border border-border/80 bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                        >
                          <div className="space-y-1 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-serif text-base font-bold text-foreground">
                                {item.term}
                              </span>
                              {item.cefr_level && (
                                <span className="rounded-md bg-primary/10 border border-primary/25 px-2 py-0.5 text-[10px] font-bold text-primary">
                                  CEFR {item.cefr_level}
                                </span>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-muted-foreground">
                              {item.meaning_in_context}
                            </p>
                            {item.example_turn && (
                              <p className="text-[11px] italic text-foreground/80">
                                “{item.example_turn}”
                              </p>
                            )}
                            {feedback && (
                              <p
                                role="status"
                                className={`text-[11px] font-semibold ${
                                  feedback.status === 'saved' ? 'text-emerald-500' : 'text-destructive'
                                }`}
                              >
                                {feedback.message}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                            <button
                              type="button"
                              onClick={() => handleSaveTerm(item)}
                              disabled={savedAlready || isSavingThis}
                              aria-label={
                                savedAlready
                                  ? `${item.term} is already saved in Word Bank`
                                  : `Save ${item.term} to Word Bank`
                              }
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-primary ${
                                savedAlready
                                  ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-500 cursor-default'
                                  : 'btn-tactile-3d text-primary-foreground'
                              }`}
                            >
                              {savedAlready ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Saved in Word Bank</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark className="h-3.5 w-3.5" />
                                  <span>{isSavingThis ? 'Saving...' : 'Save to Word Bank'}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-2xl border border-dashed border-border p-4 text-xs sm:text-sm text-muted-foreground">
                    {currentReview.vocabulary_note ||
                      'No extra standout vocabulary items were highlighted from this dialogue.'}
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
};
