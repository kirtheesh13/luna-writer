import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useSearchParams, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Feather,
  FileText,
  Lock,
  Mail,
  RefreshCw,
  Save,
  Scroll,
  Send,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { matchVocabWordInText } from '@/lib/vocabMatcher';
import { CategoryType, WritingEvaluation } from '@/types';

const SINGULAR_LABEL: Record<CategoryType, string> = {
  stories: 'story',
  articles: 'article',
  letters: 'letter',
  emails: 'email',
};

export const WritingStudioPage: React.FC = () => {
  const { id: routeWritingId } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, openAuthModal } = useAuth();

  // Category selection (default to stories or query param)
  const initialCategory = (searchParams.get('category') as CategoryType) || 'stories';
  const [category, setCategory] = useState<CategoryType>(initialCategory);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [topic, setTopic] = useState('General');
  const [isPrivate, setIsPrivate] = useState(false);

  // Studio states
  const [writingId, setWritingId] = useState<string | null>(routeWritingId || null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const skipNextAutoSaveRef = useRef(false);

  // AI Evaluation states
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingEvaluation | null>(null);
  const [flashMessage, setFlashMessage] = useState<string | null>(null);
  const [canPublish, setCanPublish] = useState<boolean | null>(null);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // File upload state
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Word count & reading time calculation
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(words / 200));

  const { data: savedVocab = [] } = useQuery({
    queryKey: ['my_vocabulary', user?.id ?? 'guest'],
    queryFn: () => api.getVocabulary(),
  });

  const liveMatchedVocab = useMemo(
    () => savedVocab.filter((item) => Boolean(matchVocabWordInText(item.word, content))),
    [savedVocab, content]
  );

  const insertVocabWord = (word: string) => {
    setContent((prev) => {
      const trimmed = prev.trimEnd();
      return trimmed ? `${trimmed} ${word}` : `${word} `;
    });
  };

  const invalidateWriteUpQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['my_writeup_records'] });
    queryClient.invalidateQueries({ queryKey: ['weekly_improvement'] });
    queryClient.invalidateQueries({ queryKey: ['my_writings'] });
    queryClient.invalidateQueries({ queryKey: ['writings'] });
    queryClient.invalidateQueries({ queryKey: ['vocabulary_usage'] });
  };

  // Load existing writing when opened via /studio/:id
  useEffect(() => {
    if (!routeWritingId) return;
    let active = true;
    api
      .getWriting(routeWritingId)
      .then((doc) => {
        if (!active) return;
        skipNextAutoSaveRef.current = true;
        setWritingId(doc.id);
        setTitle(doc.title);
        setContent(doc.content);
        setCategory(doc.category);
        setTopic(doc.topic || 'General');
        setIsPrivate(doc.visibility === 'private');
        if (doc.ai_evaluation) {
          setEvaluation(doc.ai_evaluation);
          setCanPublish(doc.ai_evaluation.can_publish);
        }
        setSaveStatus('saved');
      })
      .catch((err) => {
        if (active) setFlashMessage(err?.message || 'Could not load writing draft.');
      });
    return () => {
      active = false;
    };
  }, [routeWritingId]);

  // Auto-Save Effect (Debounced 2.5s)
  useEffect(() => {
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }
    if (!title.trim() && !content.trim()) return;
    if (content.trim().length < 5) return;

    setSaveStatus('unsaved');
    const timer = setTimeout(() => {
      performSave(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, [title, content, category, topic, isPrivate]);

  const performSave = async (manual = false) => {
    if (content.trim().length < 5) {
      if (manual) {
        setFlashMessage('Please write at least a few words before saving.');
      }
      return;
    }

    setSaveStatus('saving');
    try {
      const payload = {
        title: title.trim() || 'Untitled Draft',
        content,
        category,
        topic,
        level: (evaluation?.cefr_level || 'AUTO') as any,
        status: 'draft' as const,
        visibility: 'private' as const,
        ...(evaluation ? { ai_evaluation: evaluation } : {}),
      };

      if (writingId) {
        await api.updateWriting(writingId, payload);
      } else {
        const created = await api.createWriting(payload);
        setWritingId(created.id);
      }

      setSaveStatus('saved');
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      invalidateWriteUpQueries();

      if (manual) {
        setFlashMessage('Draft saved securely to your private workspace and Write-Up Records.');
        setTimeout(() => setFlashMessage(null), 4000);
      }
    } catch (err) {
      console.error('Auto-save error:', err);
      setSaveStatus('unsaved');
    }
  };

  // AI Evaluation
  const handleEvaluate = async () => {
    if (words < 10) {
      setFlashMessage('Please write at least 10 words before evaluating.');
      return;
    }

    setIsEvaluating(true);
    setFlashMessage(null);

    try {
      const result = await api.evaluateWriting({
        title: title.trim() || 'Untitled',
        content,
        category,
      });

      setEvaluation(result);
      setCanPublish(result.can_publish);

      // Persist evaluated CEFR level & AI score immediately for Weekly Improvement tracking
      try {
        const evalPayload = {
          title: title.trim() || 'Untitled Draft',
          content,
          category,
          topic,
          level: result.cefr_level,
          ai_evaluation: result,
        };
        if (writingId) {
          await api.updateWriting(writingId, evalPayload);
        } else {
          const created = await api.createWriting({
            ...evalPayload,
            status: 'draft',
            visibility: 'private',
          });
          setWritingId(created.id);
        }
        setSaveStatus('saved');
        setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        invalidateWriteUpQueries();
      } catch (saveErr) {
        console.warn('Could not persist evaluation metadata:', saveErr);
      }

      if (!result.can_publish) {
        // Flash message as specifically requested by user!
        setFlashMessage(
          'Sorry, your writing is not up to the mark yet, but you can save it in your private folder to keep practicing!'
        );
      } else {
        setFlashMessage(
          `Excellent work! Your writing is at CEFR Level ${result.cefr_level} (meets the A1+ requirement) and is eligible to be published!`
        );
      }
    } catch (e: any) {
      setFlashMessage(e.message || 'AI evaluation failed. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  // Publish to Community
  const handlePublish = async () => {
    if (!title.trim() || words < 20) {
      setFlashMessage(
        'Please add a title and write at least 20 words to qualify for CEFR A1 or higher (A1+) publishing.'
      );
      return;
    }

    setIsEvaluating(true);
    try {
      let evalResult = evaluation;
      if (!evalResult) {
        evalResult = await api.evaluateWriting({
          title,
          content,
          category,
        });
        setEvaluation(evalResult);
        setCanPublish(evalResult.can_publish);
      }

      if (!evalResult.can_publish) {
        setFlashMessage(
          'Sorry, your writing is not up to the mark yet, but you can save it in your private folder to keep practicing!'
        );
        setIsEvaluating(false);
        return;
      }

      const publishData = {
        title,
        content,
        category,
        topic,
        level: evalResult.cefr_level,
        status: 'published' as const,
        visibility: isPrivate ? ('private' as const) : ('public' as const),
        ai_evaluation: evalResult,
      };

      if (writingId) {
        await api.updateWriting(writingId, publishData);
      } else {
        const created = await api.createWriting(publishData);
        setWritingId(created.id);
      }

      invalidateWriteUpQueries();
      setPublishSuccess(true);
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch (e) {}

      setTimeout(() => {
        navigate(isPrivate ? '/write-ups' : `/${category}`);
      }, 2500);

    } catch (e: any) {
      setFlashMessage(e.message || 'Failed to publish. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  // File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const data = await api.uploadFile(file);
      setTitle(data.title);
      setContent(data.content);
      setFlashMessage(`Successfully imported "${data.filename}" (${data.word_count} words).`);
      setTimeout(() => setFlashMessage(null), 5000);
    } catch (err: any) {
      setFlashMessage(err.message || 'Failed to parse file.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const categoryOptions: { id: CategoryType; label: string; icon: any }[] = [
    { id: 'stories', label: 'Story', icon: BookOpen },
    { id: 'articles', label: 'Article', icon: Scroll },
    { id: 'letters', label: 'Letter', icon: Feather },
    { id: 'emails', label: 'Email', icon: Mail },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-24 animate-fade-in">
      
      {/* Studio Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-border/80 glass-panel-3d p-4 sm:p-5 shadow-xl">
        
        {/* Category Type Selector Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1 hidden sm:inline">
            Type:
          </span>
          {categoryOptions.map((opt) => {
            const Icon = opt.icon;
            const active = category === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setCategory(opt.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'btn-tactile-3d text-primary-foreground shadow-md scale-105'
                    : 'border border-border/80 bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Auto-Save & Privacy Indicators */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          
          {/* Privacy Switch */}
          <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold select-none">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
            />
            <Lock className="h-3.5 w-3.5 text-amber-500" />
            <span className={isPrivate ? 'text-foreground' : 'text-muted-foreground'}>
              Keep Private
            </span>
          </label>

          <div className="h-4 w-px bg-border hidden sm:block" />

          {/* Auto-Save status badge */}
          <div className="flex items-center gap-1.5 font-medium">
            {saveStatus === 'saving' ? (
              <>
                <RefreshCw className="h-3 w-3 animate-spin text-primary" />
                <span>Auto-saving...</span>
              </>
            ) : saveStatus === 'saved' ? (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm" />
                <span>Saved {lastSavedTime ? `at ${lastSavedTime}` : ''}</span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>Unsaved changes</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Flash Message Banner */}
      {flashMessage && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 text-xs sm:text-sm animate-fade-in shadow-md ${
            canPublish === false
              ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              : canPublish === true
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-border bg-secondary/50 text-foreground'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{flashMessage}</span>
          </div>

          {/* If writing is below A1: show button to save in private folder */}
          {canPublish === false && (
            <button
              onClick={() => performSave(true)}
              className="btn-tactile-3d inline-flex items-center gap-1.5 rounded-xl bg-amber-600 text-white font-semibold px-4 py-2 text-xs shadow-md shrink-0"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save to Private Folder</span>
            </button>
          )}
        </div>
      )}

      {/* Publish Success Overlay Modal */}
      {publishSuccess && (
        <div className="rounded-3xl border border-emerald-500/50 bg-emerald-500/15 p-8 text-center animate-fade-in shadow-2xl">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <h3 className="mt-3 font-serif text-2xl font-bold text-foreground">
            {isPrivate ? '🔒 Saved to Your Private Vault!' : '🎉 Successfully Published to the Community!'}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {isPrivate
              ? `Your ${SINGULAR_LABEL[category]} passed the AI check and is saved privately in My Write-Ups. Redirecting...`
              : `Your ${SINGULAR_LABEL[category]} has passed the AI check and is now live in the ${category} showcase for everyone to read. Redirecting...`}
          </p>
        </div>
      )}

      {/* Document Upload Area (Mini Dropzone) */}
      <div className="rounded-3xl border border-dashed border-border/80 bg-secondary/20 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-inner">
        <div className="flex items-center gap-3">
          <UploadCloud className="h-5 w-5 text-primary" />
          <div>
            <p className="text-xs font-semibold text-foreground">
              Have a draft in Word (.docx), Markdown (.md), or text (.txt)?
            </p>
            <p className="text-[11px] text-muted-foreground">
              Upload it directly to import your content into the studio.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.docx,.json"
          onChange={handleFileUpload}
          className="hidden"
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="btn-tactile-secondary rounded-xl px-4 py-2 text-xs font-semibold text-foreground shrink-0"
        >
          {isUploading ? 'Importing file...' : 'Upload Document'}
        </button>
      </div>

      {/* Main Studio Canvas */}
      <div className="rounded-4xl border border-border/80 bg-card p-6 sm:p-10 shadow-2xl space-y-6">
        
        {/* Title Input */}
        <div>
          <input
            type="text"
            placeholder={`Title of your ${SINGULAR_LABEL[category]}...`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground placeholder:text-muted-foreground/40 bg-transparent border-none outline-hidden focus:ring-0"
          />
        </div>

        {/* Metadata Controls */}
        <div className="flex flex-wrap items-center gap-4 text-xs pt-2 border-t border-border/50 text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-foreground">Topic:</span>
            <input
              type="text"
              placeholder="e.g. Travel, Mystery"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground focus:border-primary outline-hidden"
            />
          </div>

          <div className="flex items-center gap-1.5 font-medium">
            <Clock className="h-3.5 w-3.5" />
            <span>{words} words • {readingTime} min read</span>
          </div>
        </div>

        {/* Saved Vocabularies Live Tracker & Prompt Strip */}
        <div className="rounded-2xl border border-border/80 bg-secondary/25 px-4 py-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Bookmark className="h-3.5 w-3.5 text-primary" />
              <span>Saved Reading Vocabularies</span>
              {savedVocab.length > 0 && (
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-bold text-emerald-500">
                  {liveMatchedVocab.length}/{savedVocab.length} used in draft
                </span>
              )}
            </div>
            <Link
              to="/vocabulary"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
            >
              <span>Open Word Bank</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {savedVocab.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {savedVocab.slice(0, 14).map((item) => {
                const isUsed = Boolean(matchVocabWordInText(item.word, content));
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => insertVocabWord(item.word)}
                    title={`From "${item.source_title || 'Reading'}": ${item.definition || 'Click to insert word into draft'}`}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                      isUsed
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold'
                        : 'border-border bg-background/70 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                    }`}
                  >
                    <span>{isUsed ? '✓' : '+'}</span>
                    <span>{item.word}</span>
                  </button>
                );
              })}
              {savedVocab.length > 14 && (
                <Link
                  to="/vocabulary"
                  className="text-[11px] font-semibold text-primary hover:underline px-1.5"
                >
                  +{savedVocab.length - 14} more
                </Link>
              )}
            </div>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              Save unfamiliar words while reading stories, articles, letters, or emails—AI will automatically track when you reuse them in your next write-up.
            </p>
          )}
        </div>

        {/* Content Textarea */}
        <textarea
          rows={16}
          placeholder={`Begin writing your ${SINGULAR_LABEL[category]} here...\n\nPour your ideas freely. Auto-save is on, so every sentence is protected.`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full resize-y rounded-3xl border border-input bg-background/50 p-4 sm:p-6 text-sm sm:text-base leading-relaxed text-foreground placeholder:text-muted-foreground/40 focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20 shadow-inner"
        />

        {/* Bottom Studio Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border">
          
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {/* Manual Save Draft Button */}
            <button
              onClick={() => performSave(true)}
              className="btn-tactile-secondary flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-2xl px-5 py-3 text-xs font-semibold text-foreground"
            >
              <Save className="h-4 w-4 text-muted-foreground" />
              <span>Save Draft</span>
            </button>

            {/* AI Quality Check Button */}
            <button
              onClick={handleEvaluate}
              disabled={isEvaluating}
              className="btn-tactile-secondary flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-2xl border-primary/40 px-5 py-3 text-xs font-bold text-primary"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isEvaluating ? 'Evaluating...' : 'AI Quality Check'}</span>
            </button>
          </div>

          {/* The Publish to Community Button */}
          <div className="flex flex-col items-stretch sm:items-end gap-1 w-full sm:w-auto">
            <button
              onClick={handlePublish}
              disabled={isEvaluating}
              className="btn-tactile-3d w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>Publish to Community Showcase</span>
            </button>
            <span className="text-[11px] text-muted-foreground text-center sm:text-right">
              Publishing gate: CEFR A1 or higher (A1+, score 50+, 20+ words)
            </span>
          </div>
        </div>
      </div>

      {/* AI Evaluation Results Panel (if evaluated) */}
      {evaluation && (
        <div className="rounded-4xl border border-border/80 glass-panel-3d p-6 sm:p-8 space-y-5 animate-fade-in shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  AI Writing Mentor Evaluation
                </h3>
                <span className="text-xs text-muted-foreground">
                  CEFR Benchmark Score: <strong>{evaluation.score}/100</strong> • Level: <strong>{evaluation.cefr_level}</strong>
                </span>
              </div>
            </div>

            <span
              className={`rounded-xl px-3 py-1 text-xs font-bold border ${
                evaluation.can_publish
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
              }`}
            >
              {evaluation.can_publish ? 'Eligible to Publish ✓' : 'Practice Draft Only'}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-foreground bg-secondary/40 p-4 rounded-2xl border border-border">
            {evaluation.verdict_message}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Strengths */}
            <div className="rounded-2xl border border-emerald-500/25 p-4 bg-background/50 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-500">Strengths</h4>
              <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                {evaluation.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-500">✓</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Drawbacks & Weaknesses */}
            <div className="rounded-2xl border border-rose-500/25 p-4 bg-rose-500/5 shadow-xs">
              <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-500">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Drawbacks & Weaknesses</span>
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                {(evaluation.drawbacks && evaluation.drawbacks.length > 0) ? (
                  evaluation.drawbacks.map((d, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-rose-500 font-bold">!</span>
                      <span>{d}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-muted-foreground/80">
                    No major structural drawbacks spotted in this draft—keep refining nuance and rhythm.
                  </li>
                )}
              </ul>
            </div>

            {/* Improvement Tips */}
            <div className="rounded-2xl border border-amber-500/25 p-4 bg-background/50 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-500">How to Elevate Your Craft</h4>
              <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                {evaluation.improvement_tips.map((t, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-primary">•</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Saved Vocabularies Transfer Review */}
          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-primary" />
                <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary">
                  Saved Vocabularies Review (From Reading)
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  {(evaluation.saved_vocabularies_used ?? []).length} Used
                  {typeof evaluation.saved_vocabularies_total === 'number' && evaluation.saved_vocabularies_total > 0
                    ? ` of ${evaluation.saved_vocabularies_total} Saved`
                    : ''}
                </span>
                <Link
                  to="/vocabulary"
                  className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1"
                >
                  <span>Word Bank</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {evaluation.saved_vocabularies_summary && (
              <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                {evaluation.saved_vocabularies_summary}
              </p>
            )}

            {(evaluation.saved_vocabularies_used ?? []).length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {(evaluation.saved_vocabularies_used ?? []).map((item, idx) => (
                  <div
                    key={`${item.word}-${idx}`}
                    className="rounded-xl border border-emerald-500/30 bg-background/80 p-3.5 space-y-1.5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {item.word}
                        </span>
                        {item.matched_form &&
                          item.matched_form.toLowerCase() !== item.word.toLowerCase() && (
                            <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                              used as “{item.matched_form}”
                            </span>
                          )}
                      </div>
                      {item.source_title && (
                        <span className="text-[10px] font-medium text-muted-foreground">
                          From: {item.source_title}
                        </span>
                      )}
                    </div>
                    {item.definition && (
                      <p className="text-[11px] text-muted-foreground">{item.definition}</p>
                    )}
                    {item.ai_comment && (
                      <p className="text-xs text-foreground font-medium bg-emerald-500/10 rounded-lg px-2.5 py-1.5 border border-emerald-500/20">
                        {item.ai_comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {(evaluation.saved_vocabularies_suggested ?? []).length > 0 && (
              <div className="pt-1 border-t border-border/50 space-y-1.5">
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Saved words still waiting to be tried in your next write-up:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(evaluation.saved_vocabularies_suggested ?? []).map((item, idx) => (
                    <span
                      key={`${item.word}-sug-${idx}`}
                      title={`${item.source_title ? `From "${item.source_title}": ` : ''}${item.definition || ''}`}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-background/70 px-2.5 py-1 text-[11px] text-foreground"
                    >
                      <span className="font-semibold text-primary">{item.word}</span>
                      {item.source_title && (
                        <span className="text-muted-foreground/80">• {item.source_title}</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
