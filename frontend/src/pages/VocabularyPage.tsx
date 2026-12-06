import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Feather,
  LayoutGrid,
  List,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Interactive3DCard } from '@/components/Interactive3DCard';
import { VocabularyWord } from '@/types';

export const VocabularyPage: React.FC = () => {
  const { user, openAuthModal } = useAuth();
  const queryClient = useQueryClient();

  const [layoutMode, setLayoutMode] = useState<'cards' | 'list'>('cards');
  const [filterMode, setFilterMode] = useState<'all' | 'learning' | 'mastered' | 'used' | 'unused'>('all');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add custom word form
  const [newWord, setNewWord] = useState('');
  const [newDefinition, setNewDefinition] = useState('');
  const [newExample, setNewExample] = useState('');
  const [newSource, setNewSource] = useState('');
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const { data: vocabList = [], isLoading } = useQuery({
    queryKey: ['my_vocabulary'],
    queryFn: () => api.getVocabulary(),
  });

  const { data: usageData } = useQuery({
    queryKey: ['vocabulary_usage'],
    queryFn: () => api.getVocabularyUsage(),
  });

  const addMutation = useMutation({
    mutationFn: (payload: { word: string; definition?: string; example_sentence?: string; source_title?: string }) =>
      api.addVocabulary(payload),
    onSuccess: () => {
      setNewWord('');
      setNewDefinition('');
      setNewExample('');
      setNewSource('');
      setShowAddForm(false);
      setFormMsg(null);
      queryClient.invalidateQueries({ queryKey: ['my_vocabulary'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary_usage'] });
    },
    onError: (err: any) => {
      setFormMsg(err?.message || 'Failed to save word.');
    },
  });

  const toggleMasteryMutation = useMutation({
    mutationFn: ({ id, mastery }: { id: string; mastery: 'learning' | 'mastered' }) =>
      api.updateVocabularyMastery(id, mastery),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my_vocabulary'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteVocabulary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my_vocabulary'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary_usage'] });
    },
  });

  const speakWord = (word: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-GB';
      window.speechSynthesis.speak(u);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim()) {
      setFormMsg('Please enter a vocabulary word.');
      return;
    }
    addMutation.mutate({
      word: newWord.trim(),
      definition: newDefinition.trim() || 'Personal saved vocabulary',
      example_sentence: newExample.trim(),
      source_title: newSource.trim() || 'Manual Entry',
    });
  };

  const usageMap = usageData?.usage || {};
  const totalSaved = vocabList.length;
  const masteredCount = vocabList.filter((v) => v.mastery === 'mastered').length;
  const learningCount = totalSaved - masteredCount;
  const reusedCount = vocabList.filter((v) => (usageMap[v.word.toLowerCase()] || []).length > 0).length;

  const filteredWords = vocabList.filter((v) => {
    const usedIn = usageMap[v.word.toLowerCase()] || [];
    if (filterMode === 'learning' && v.mastery !== 'learning') return false;
    if (filterMode === 'mastered' && v.mastery !== 'mastered') return false;
    if (filterMode === 'used' && usedIn.length === 0) return false;
    if (filterMode === 'unused' && usedIn.length > 0) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        v.word.toLowerCase().includes(q) ||
        v.definition.toLowerCase().includes(q) ||
        (v.source_title || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* ================================================================= */}
      {/* 3D LEXICON PORTAL HEADER                                          */}
      {/* ================================================================= */}
      <div className="relative overflow-hidden rounded-4xl border border-border/80 glass-panel-3d p-7 sm:p-10 shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl bg-amber-500/15 text-amber-500 border border-amber-500/30 shadow-lg">
              <Bookmark className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-500">
                  Personal Lexicon & Study Space
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {totalSaved} saved word{totalSaved === 1 ? '' : 's'}
                </span>
              </div>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                Saved Vocabularies & Word Bank
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                Every word you save while reading stories, articles, letters, or emails lives here. Practice pronunciation, track mastery, and reuse these words in your next write-up for personalized AI feedback.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              onClick={() => setShowAddForm((prev) => !prev)}
              className="btn-tactile-secondary inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-foreground"
            >
              <Plus className="h-4 w-4 text-primary" />
              <span>{showAddForm ? 'Close Form' : 'Add Custom Word'}</span>
            </button>
            <Link
              to="/studio"
              className="btn-tactile-3d inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs sm:text-sm font-bold text-primary-foreground"
            >
              <Feather className="h-4 w-4" />
              <span>Practice in Studio →</span>
            </Link>
          </div>
        </div>

        {/* Account Scope Tip */}
        <div className="mt-5 pt-4 border-t border-border/50 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          {user ? (
            <span>
              Word Bank synced for <strong className="text-foreground">{user.full_name}</strong> — AI automatically checks these words in your Writing Studio drafts.
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span>Showing words saved in your current session. AI checks these words when evaluating your next write-up!</span>
              <button
                onClick={() => openAuthModal('login')}
                className="font-bold text-primary hover:underline"
              >
                Sign in to sync across devices →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* ADD CUSTOM VOCABULARY WORD PANEL                                  */}
      {/* ================================================================= */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-3xl border border-primary/40 bg-card p-6 shadow-xl space-y-4 animate-fade-in"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-foreground">
              Save a New Word to Your Bank
            </h3>
          </div>
          {formMsg && (
            <p className="text-xs font-semibold text-destructive">{formMsg}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">Word *</label>
              <input
                type="text"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="e.g. luminous"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">Where You Found It</label>
              <input
                type="text"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                placeholder="e.g. Lighthouse at the end of the time."
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary outline-hidden"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-foreground mb-1">Definition</label>
              <input
                type="text"
                value={newDefinition}
                onChange={(e) => setNewDefinition(e.target.value)}
                placeholder="Shining brightly in the dark; clear and inspiring."
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary outline-hidden"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-foreground mb-1">Example Sentence (Optional)</label>
              <input
                type="text"
                value={newExample}
                onChange={(e) => setNewExample(e.target.value)}
                placeholder="The luminous beam guided the sailors safely back to shore."
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary outline-hidden"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-tactile-secondary rounded-xl px-4 py-2 text-xs font-semibold text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="btn-tactile-3d rounded-xl px-5 py-2 text-xs font-bold text-primary-foreground"
            >
              {addMutation.isPending ? 'Saving...' : 'Save Vocabulary Word'}
            </button>
          </div>
        </form>
      )}

      {/* ================================================================= */}
      {/* SUMMARY STATS ROW (4 3D KPI CARDS)                                */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Interactive3DCard maxTilt={9} glareOpacity={0.18} className="rounded-3xl">
          <div className="h-full rounded-3xl border border-amber-500/30 bg-card p-5 shadow-md preserve-3d">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Total Saved Words
            </span>
            <div className="mt-3 flex items-baseline gap-2 translate-z-sm">
              <span className="font-serif text-4xl font-extrabold text-foreground">
                {totalSaved}
              </span>
              <span className="text-xs text-muted-foreground">in Word Bank</span>
            </div>
            <p className="mt-3 pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              Collected from reading & AI guides
            </p>
          </div>
        </Interactive3DCard>

        <Interactive3DCard maxTilt={9} glareOpacity={0.18} className="rounded-3xl">
          <div className="h-full rounded-3xl border border-emerald-500/30 bg-card p-5 shadow-md preserve-3d">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Applied in Write-Ups
            </span>
            <div className="mt-3 flex items-baseline gap-2 translate-z-sm">
              <span className="font-serif text-4xl font-extrabold text-foreground">
                {reusedCount}
              </span>
              <span className="text-xs text-muted-foreground">reused words</span>
            </div>
            <p className="mt-3 pt-2 border-t border-border/50 text-[11px] font-semibold text-emerald-500">
              Verified across your studio write-ups
            </p>
          </div>
        </Interactive3DCard>

        <Interactive3DCard maxTilt={9} glareOpacity={0.18} className="rounded-3xl">
          <div className="h-full rounded-3xl border border-primary/30 bg-card p-5 shadow-md preserve-3d">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Mastered
            </span>
            <div className="mt-3 flex items-baseline gap-2 translate-z-sm">
              <span className="font-serif text-4xl font-extrabold text-foreground">
                {masteredCount}
              </span>
              <span className="text-xs text-muted-foreground">confident words</span>
            </div>
            <p className="mt-3 pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              Mark mastered once comfortable
            </p>
          </div>
        </Interactive3DCard>

        <Interactive3DCard maxTilt={9} glareOpacity={0.18} className="rounded-3xl">
          <div className="h-full rounded-3xl border border-sky-500/30 bg-card p-5 shadow-md preserve-3d">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Currently Learning
            </span>
            <div className="mt-3 flex items-baseline gap-2 translate-z-sm">
              <span className="font-serif text-4xl font-extrabold text-foreground">
                {learningCount}
              </span>
              <span className="text-xs text-muted-foreground">words to practice</span>
            </div>
            <p className="mt-3 pt-2 border-t border-border/50 text-[11px] text-primary font-semibold">
              Use them in Studio for AI praise
            </p>
          </div>
        </Interactive3DCard>
      </div>

      {/* ================================================================= */}
      {/* LAYOUT TOGGLE, SEARCH & FILTERS TOOLBAR                           */}
      {/* ================================================================= */}
      <div className="rounded-3xl border border-border/80 bg-card p-5 space-y-4 shadow-md">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search saved words, definitions, or source titles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-input bg-background/70 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Layout Mode Switcher (3D Flashcards vs Compact Study List) */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <span className="text-xs font-bold text-muted-foreground mr-1">Layout:</span>
            <button
              onClick={() => setLayoutMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                layoutMode === 'cards'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'border border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>3D Flashcards</span>
            </button>
            <button
              onClick={() => setLayoutMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                layoutMode === 'list'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'border border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Study Dictionary List</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-border/50">
          <span className="text-[11px] font-bold uppercase text-muted-foreground mr-1">Filter:</span>
          {(
            [
              { id: 'all', label: 'All Saved' },
              { id: 'learning', label: 'Learning' },
              { id: 'mastered', label: 'Mastered' },
              { id: 'used', label: 'Used in Write-Ups' },
              { id: 'unused', label: 'Try Next' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterMode(f.id)}
              className={`rounded-xl px-3 py-1 text-xs font-semibold transition-all ${
                filterMode === f.id
                  ? 'bg-secondary text-primary border border-primary/40'
                  : 'text-muted-foreground hover:bg-secondary/60'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* VOCABULARY CONTENT AREA (3D FLASHCARDS OR STUDY LIST)             */}
      {/* ================================================================= */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 rounded-3xl border border-border bg-card animate-pulse" />
          ))}
        </div>
      ) : filteredWords.length > 0 ? (
        layoutMode === 'cards' ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWords.map((vocab: VocabularyWord) => {
              const usedWritings = usageMap[vocab.word.toLowerCase()] || [];
              const isMastered = vocab.mastery === 'mastered';

              return (
                <Interactive3DCard
                  key={vocab.id}
                  maxTilt={8}
                  glareOpacity={0.16}
                  scaleOnHover={1.02}
                  className="rounded-3xl h-full"
                >
                  <div className="flex flex-col justify-between h-full rounded-3xl border border-border/80 bg-card p-6 shadow-md hover:border-primary/50 transition-colors preserve-3d">
                    <div className="preserve-3d">
                      {/* Word + Speaker + Delete */}
                      <div className="flex items-start justify-between gap-2 translate-z-sm">
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-2xl font-extrabold text-foreground capitalize">
                            {vocab.word}
                          </h3>
                          <button
                            onClick={() => speakWord(vocab.word)}
                            className="rounded-xl border border-border/70 bg-secondary/50 p-1.5 text-muted-foreground hover:text-primary transition-colors"
                            title="Listen to pronunciation"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>

                        <button
                          onClick={() => deleteMutation.mutate(vocab.id)}
                          className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                          title="Remove from Word Bank"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Source Badge */}
                      {vocab.source_title && (
                        <div className="mt-2 inline-flex items-center gap-1 rounded-lg bg-secondary/60 px-2.5 py-0.5 text-[11px] font-medium text-primary/90 translate-z-xs">
                          <BookOpen className="h-3 w-3 shrink-0" />
                          <span className="truncate max-w-[210px]">From: {vocab.source_title}</span>
                        </div>
                      )}

                      {/* Definition & Example */}
                      <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed translate-z-xs">
                        {vocab.definition || 'Saved from your reading list.'}
                      </p>
                      {vocab.example_sentence && (
                        <p className="mt-2 rounded-xl border border-border/50 bg-background/50 p-2.5 text-xs italic text-foreground/85 translate-z-xs">
                          "{vocab.example_sentence}"
                        </p>
                      )}
                    </div>

                    {/* Footer: Used-In Badge + Mastery Toggle */}
                    <div className="mt-5 pt-4 border-t border-border/50 space-y-3 translate-z-xs">
                      {usedWritings.length > 0 ? (
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-500 font-semibold flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            Used in {usedWritings.length} write-up{usedWritings.length > 1 ? 's' : ''}: {usedWritings[0].title}
                          </span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-muted-foreground flex items-center justify-between">
                          <span>Not used in a write-up yet</span>
                          <Link to="/studio" className="font-bold text-primary hover:underline">
                            Use in Studio →
                          </Link>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <button
                          onClick={() =>
                            toggleMasteryMutation.mutate({
                              id: vocab.id,
                              mastery: isMastered ? 'learning' : 'mastered',
                            })
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                            isMastered
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                              : 'border-border bg-secondary/50 text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {isMastered ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Star className="h-3.5 w-3.5" />}
                          <span>{isMastered ? 'Mastered ✓' : 'Mark Mastered'}</span>
                        </button>

                        <span className="text-[10px] text-muted-foreground">
                          {new Date(vocab.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              );
            })}
          </div>
        ) : (
          /* COMPACT STUDY DICTIONARY LIST LAYOUT */
          <div className="rounded-3xl border border-border/80 bg-card overflow-hidden shadow-lg divide-y divide-border/60">
            {filteredWords.map((vocab: VocabularyWord) => {
              const usedWritings = usageMap[vocab.word.toLowerCase()] || [];
              const isMastered = vocab.mastery === 'mastered';
              return (
                <div
                  key={vocab.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-secondary/20 transition-colors"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-serif text-lg font-extrabold text-foreground capitalize">
                        {vocab.word}
                      </span>
                      <button
                        onClick={() => speakWord(vocab.word)}
                        className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-primary"
                        title="Listen"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      {vocab.source_title && (
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-semibold text-primary">
                          From: {vocab.source_title}
                        </span>
                      )}
                      {usedWritings.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-500">
                          <Check className="h-3 w-3" />
                          Applied in: {usedWritings.map((u) => u.title).slice(0, 2).join(', ')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">{vocab.definition}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      onClick={() =>
                        toggleMasteryMutation.mutate({
                          id: vocab.id,
                          mastery: isMastered ? 'learning' : 'mastered',
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                        isMastered
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                          : 'border-border bg-secondary/50 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {isMastered ? 'Mastered ✓' : 'Learning'}
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate(vocab.id)}
                      className="rounded-xl border border-border p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      title="Delete word"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="rounded-4xl border border-dashed border-border bg-card p-12 text-center space-y-4 shadow-sm">
          <Bookmark className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="font-serif text-xl font-bold text-foreground">
            {totalSaved > 0 ? 'No matching saved words' : 'Your Saved Vocabularies Layout is Empty'}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            {totalSaved > 0
              ? 'Try clearing your filter or search query.'
              : 'Click any word while reading a story, article, letter, or email — or save words from the AI Deep Analysis Guide — and they will appear here ready for your next write-up!'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setShowAddForm(true)}
              className="btn-tactile-secondary rounded-2xl px-5 py-2.5 text-xs font-bold text-foreground"
            >
              + Add a Word Manually
            </button>
            <Link
              to="/stories"
              className="btn-tactile-3d inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-xs font-bold text-primary-foreground"
            >
              <BookOpen className="h-4 w-4" />
              <span>Read & Collect Words</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
