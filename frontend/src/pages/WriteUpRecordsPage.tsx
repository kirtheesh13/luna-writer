import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  BookOpen,
  Calendar,
  Clock,
  Edit3,
  Eye,
  Feather,
  FileText,
  Globe,
  Lock,
  Mail,
  RefreshCw,
  Scroll,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Interactive3DCard } from '@/components/Interactive3DCard';
import { CategoryType, CefrLevel, Writing } from '@/types';

const CEFR_ORDER: Record<string, number> = {
  'PRE-A1': 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

function getCefrBadgeStyle(level: string): string {
  const up = (level || 'A1').toUpperCase();
  if (up === 'PRE-A1') return 'bg-amber-500/15 text-amber-500 border-amber-500/30';
  if (up === 'A1' || up === 'A2') return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
  if (up === 'B1' || up === 'B2') return 'bg-violet-500/15 text-violet-400 border-violet-500/30';
  return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
}

function getCategoryIcon(category: CategoryType) {
  switch (category) {
    case 'articles':
      return Scroll;
    case 'letters':
      return Feather;
    case 'emails':
      return Mail;
    case 'stories':
    default:
      return BookOpen;
  }
}

export const WriteUpRecordsPage: React.FC = () => {
  const { user, openAuthModal } = useAuth();
  const queryClient = useQueryClient();

  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [levelFilter, setLevelFilter] = useState<'All' | CefrLevel>('All');
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);

  // Fetch filtered records for listing
  const { data: recordsData, isLoading } = useQuery({
    queryKey: ['my_writeup_records', categoryFilter, statusFilter, levelFilter, search],
    queryFn: () =>
      api.getWriteUpRecords({
        category: categoryFilter,
        status: statusFilter,
        level: levelFilter,
        search,
      }),
  });

  // Fetch overall weekly summary + reminder status
  const { data: weeklyData } = useQuery({
    queryKey: ['weekly_improvement'],
    queryFn: () => api.getWeeklyImprovement(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteWriting(id),
    onSuccess: () => {
      setConfirmDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['my_writeup_records'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_improvement'] });
      queryClient.invalidateQueries({ queryKey: ['my_writings'] });
      queryClient.invalidateQueries({ queryKey: ['writings'] });
    },
  });

  const handleRunCEFRCheck = async (w: Writing) => {
    setEvaluatingId(w.id);
    try {
      const evalRes = await api.evaluateWriting({
        title: w.title,
        content: w.content,
        category: w.category,
      });
      await api.updateWriting(w.id, {
        level: evalRes.cefr_level,
        ai_evaluation: evalRes,
      });
      queryClient.invalidateQueries({ queryKey: ['my_writeup_records'] });
      queryClient.invalidateQueries({ queryKey: ['weekly_improvement'] });
    } catch (err) {
      console.error('Failed to evaluate record:', err);
    } finally {
      setEvaluatingId(null);
    }
  };

  const items = recordsData?.items || [];
  const totalWritten = weeklyData?.total_write_ups ?? items.length;
  const thisWeekCount = weeklyData?.this_week_count ?? 0;
  const needsReminder = weeklyData ? weeklyData.needs_reminder : totalWritten <= 1;

  const publishedCount = items.filter((i) => i.status === 'published').length;
  const draftCount = items.filter((i) => i.status !== 'published').length;
  const totalWords = weeklyData?.total_words_written ?? items.reduce((sum, i) => sum + (i.word_count || 0), 0);

  const highestCefr =
    weeklyData?.highest_cefr_level ||
    (items.length > 0
      ? items.reduce((best, curr) => {
          const currRank = CEFR_ORDER[(curr.level || 'A1').toUpperCase()] ?? 1;
          const bestRank = CEFR_ORDER[(best || 'A1').toUpperCase()] ?? 1;
          return currRank > bestRank ? curr.level : best;
        }, items[0].level)
      : '—');

  const levels: ('All' | CefrLevel)[] = ['All', 'Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* ================================================================= */}
      {/* 3D PORTAL HEADER                                                  */}
      {/* ================================================================= */}
      <div className="relative overflow-hidden rounded-4xl border border-border/80 glass-panel-3d p-7 sm:p-10 shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl bg-primary/15 text-primary border border-primary/30 shadow-lg">
              <FileText className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                  Author Writing Archive
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {totalWritten} written write-up{totalWritten === 1 ? '' : 's'} recorded
                </span>
              </div>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                My Write-Up Records
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                Every story, article, letter, and email you compose in the Writing Studio is logged here with its CEFR rating, word count, privacy status, and AI feedback score.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <Link
              to="/weekly-growth"
              className="btn-tactile-secondary inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-foreground"
            >
              <TrendingUp className="h-4 w-4 text-primary" />
              <span>Growth &amp; Achievements</span>
            </Link>
            <Link
              to="/studio"
              className="btn-tactile-3d inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs sm:text-sm font-bold text-primary-foreground"
            >
              <Feather className="h-4 w-4" />
              <span>Write New Piece</span>
            </Link>
          </div>
        </div>

        {/* Account Scope Info */}
        <div className="mt-5 pt-4 border-t border-border/50 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          {user ? (
            <span>
              Synced to profile: <strong className="text-foreground">{user.full_name}</strong> ({user.email})
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span>Showing your current Guest Writer workspace records.</span>
              <button
                onClick={() => openAuthModal('login')}
                className="font-bold text-primary hover:underline"
              >
                Sign in to link to your permanent account →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* WEEKLY WRITE-UP REMINDER (Shown when user has <= 1 write-up)      */}
      {/* ================================================================= */}
      {needsReminder && (
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-card to-primary/10 p-5 sm:p-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 animate-pulse">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-amber-500/20 text-amber-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                    Writing Reminder
                  </span>
                  <span className="text-xs font-bold text-muted-foreground">
                    {thisWeekCount} / 2 write-ups this week
                  </span>
                </div>
                <h3 className="mt-1 font-serif text-base sm:text-lg font-bold text-foreground">
                  {weeklyData?.reminder_title || 'Write More Than 1 Write-Up This Week!'}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed max-w-2xl">
                  {weeklyData?.reminder_message ||
                    `You currently have ${thisWeekCount} write-up${thisWeekCount === 1 ? '' : 's'} this week. Write more than 1 write-up (at least 2) so we can measure your CEFR level growth!`}
                </p>
              </div>
            </div>

            <Link
              to="/studio"
              className="btn-tactile-3d inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold text-primary-foreground shrink-0"
            >
              <Feather className="h-3.5 w-3.5" />
              <span>Write in Studio →</span>
            </Link>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* KEY RECORD STAT CARDS                                             */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Interactive3DCard maxTilt={9} glareOpacity={0.18} className="rounded-3xl">
          <div className="h-full rounded-3xl border border-primary/30 bg-card p-5 shadow-md preserve-3d">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Total Write-Ups
            </span>
            <div className="mt-3 flex items-baseline gap-2 translate-z-sm">
              <span className="font-serif text-4xl font-extrabold text-foreground">
                {totalWritten}
              </span>
              <span className="text-xs text-muted-foreground">recorded pieces</span>
            </div>
            <p className="mt-3 pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              {publishedCount} published · {draftCount} private/drafts
            </p>
          </div>
        </Interactive3DCard>

        <Interactive3DCard maxTilt={9} glareOpacity={0.18} className="rounded-3xl">
          <div className="h-full rounded-3xl border border-amber-500/30 bg-card p-5 shadow-md preserve-3d">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              This Week's Count
            </span>
            <div className="mt-3 flex items-baseline gap-2 translate-z-sm">
              <span className="font-serif text-4xl font-extrabold text-foreground">
                {thisWeekCount}
              </span>
              <span className="text-xs text-muted-foreground">/ 2+ weekly target</span>
            </div>
            <p className="mt-3 pt-2 border-t border-border/50 text-[11px] font-semibold text-primary">
              {thisWeekCount > 1 ? '✓ Above 1 write-up target' : 'Reminder: Write > 1 piece'}
            </p>
          </div>
        </Interactive3DCard>

        <Interactive3DCard maxTilt={9} glareOpacity={0.18} className="rounded-3xl">
          <div className="h-full rounded-3xl border border-blue-500/30 bg-card p-5 shadow-md preserve-3d">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Words Crafted
            </span>
            <div className="mt-3 flex items-baseline gap-2 translate-z-sm">
              <span className="font-serif text-4xl font-extrabold text-foreground">
                {totalWords.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">words</span>
            </div>
            <p className="mt-3 pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              Across all your drafts & publications
            </p>
          </div>
        </Interactive3DCard>

        <Interactive3DCard maxTilt={9} glareOpacity={0.18} className="rounded-3xl">
          <div className="h-full rounded-3xl border border-emerald-500/30 bg-card p-5 shadow-md preserve-3d">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Best CEFR Level
            </span>
            <div className="mt-3 flex items-baseline gap-2 translate-z-sm">
              <span className="font-serif text-4xl font-extrabold text-foreground">
                {highestCefr}
              </span>
              <span className="text-xs text-muted-foreground">peak rating</span>
            </div>
            <p className="mt-3 pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              {weeklyData?.current_avg_score
                ? `Latest avg score: ${weeklyData.current_avg_score}/100`
                : 'Evaluate drafts to track score'}
            </p>
          </div>
        </Interactive3DCard>
      </div>

      {/* ================================================================= */}
      {/* FILTER & SEARCH TOOLBAR                                           */}
      {/* ================================================================= */}
      <div className="rounded-3xl border border-border/80 bg-card p-5 space-y-4 shadow-md">
        <div className="flex flex-col lg:flex-row gap-4 justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search your write-ups by title, topic, or text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-input bg-background/70 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'published', 'draft'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold capitalize transition-all ${
                  statusFilter === st
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'border border-border bg-secondary/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                {st === 'all' ? 'All Status' : st === 'published' ? 'Published' : 'Private Drafts'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border/50">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-[11px] font-bold uppercase text-muted-foreground mr-1">Type:</span>
            {(['all', 'stories', 'articles', 'letters', 'emails'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-xl px-3 py-1 text-xs font-semibold capitalize shrink-0 transition-all ${
                  categoryFilter === cat
                    ? 'bg-secondary text-primary border border-primary/40'
                    : 'text-muted-foreground hover:bg-secondary/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* CEFR Filter */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-[11px] font-bold uppercase text-muted-foreground mr-1">CEFR:</span>
            {levels.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold shrink-0 transition-all ${
                  levelFilter === lvl
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border/60 bg-secondary/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* WRITE-UP RECORDS CARDS GRID                                       */}
      {/* ================================================================= */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 rounded-3xl border border-border bg-card animate-pulse" />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((w) => {
            const CatIcon = getCategoryIcon(w.category);
            const score = w.ai_evaluation?.score;
            const createdStr = new Date(w.created_at).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <Interactive3DCard
                key={w.id}
                maxTilt={7}
                glareOpacity={0.14}
                scaleOnHover={1.015}
                className="rounded-3xl h-full"
              >
                <div className="flex flex-col justify-between h-full rounded-3xl border border-border/80 bg-card p-6 shadow-md hover:border-primary/50 transition-colors preserve-3d">
                  <div className="preserve-3d">
                    {/* Top Row: Category + Visibility + CEFR */}
                    <div className="flex flex-wrap items-center justify-between gap-2 translate-z-sm">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1 text-[11px] font-bold uppercase text-primary">
                        <CatIcon className="h-3 w-3" />
                        {w.category}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold ${
                            w.visibility === 'public' && w.status === 'published'
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                              : 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                          }`}
                        >
                          {w.visibility === 'public' && w.status === 'published' ? (
                            <>
                              <Globe className="h-3 w-3" />
                              Public
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3" />
                              Private {w.status === 'draft' ? 'Draft' : ''}
                            </>
                          )}
                        </span>

                        <span
                          className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold ${getCefrBadgeStyle(
                            w.level
                          )}`}
                        >
                          CEFR {w.level}
                          {score ? ` · ${score}/100` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Title & Preview */}
                    <h3 className="mt-4 font-serif text-lg font-bold text-foreground line-clamp-1 translate-z-sm">
                      {w.title}
                    </h3>
                    <p className="mt-2 text-xs text-muted-foreground line-clamp-3 leading-relaxed translate-z-xs">
                      {w.description || w.content}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-border/50 space-y-3 translate-z-xs">
                    {/* Meta Info */}
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {createdStr}
                      </span>
                      <span className="flex items-center gap-1 font-semibold">
                        <Clock className="h-3 w-3" />
                        {w.word_count} words · {w.reading_time_minutes}m
                      </span>
                    </div>

                    {/* Action Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/studio/${w.id}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-border bg-secondary px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary/80 transition-colors"
                        >
                          <Edit3 className="h-3.5 w-3.5 text-primary" />
                          <span>Edit</span>
                        </Link>

                        <button
                          onClick={() => handleRunCEFRCheck(w)}
                          disabled={evaluatingId === w.id}
                          className="inline-flex items-center gap-1 rounded-xl border border-primary/30 bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                          title="Evaluate CEFR level with AI"
                        >
                          {evaluatingId === w.id ? (
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5" />
                          )}
                          <span>{evaluatingId === w.id ? 'Checking...' : 'AI CEFR'}</span>
                        </button>

                        {w.status === 'published' && (
                          <Link
                            to={`/reader/${w.id}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                            title="Open in Reader"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>

                      {confirmDeleteId === w.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => deleteMutation.mutate(w.id)}
                            className="rounded-lg bg-destructive px-2 py-1 text-[11px] font-bold text-white hover:opacity-90"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-border px-2 py-1 text-[11px] text-muted-foreground"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(w.id)}
                          className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                          title="Delete write-up"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Interactive3DCard>
            );
          })}
        </div>
      ) : (
        <div className="rounded-4xl border border-dashed border-border bg-card p-12 text-center space-y-4 shadow-sm">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="font-serif text-xl font-bold text-foreground">
            {totalWritten > 0 ? 'No matching write-ups found' : 'No written write-ups recorded yet'}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            {totalWritten > 0
              ? 'Try clearing your filters or search box to view all your recorded write-ups.'
              : 'Head to the Writing Studio to craft your first story, article, letter, or email. Every draft and publication is automatically logged here with its CEFR rating!'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            {totalWritten > 0 && (
              <button
                onClick={() => {
                  setCategoryFilter('all');
                  setStatusFilter('all');
                  setLevelFilter('All');
                  setSearch('');
                }}
                className="btn-tactile-secondary rounded-2xl px-5 py-2.5 text-xs font-bold text-foreground"
              >
                Reset Filters
              </button>
            )}
            <Link
              to="/studio"
              className="btn-tactile-3d inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-xs font-bold text-primary-foreground"
            >
              <Feather className="h-4 w-4" />
              <span>Start Writing in Studio</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
