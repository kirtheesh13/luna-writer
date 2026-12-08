import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Feather,
  Flame,
  History,
  Layers,
  Mail,
  Scroll,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Interactive3DCard } from '@/components/Interactive3DCard';
import { ColdStartFeedback, FallbackNoticeBanner } from '@/components/ColdStartFeedback';
import { CategoryType, TimelinePoint } from '@/types';

const CEFR_LABELS = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

type HubTab = 'all' | 'writing' | 'reading';

function parseInitialTab(raw: string | null): HubTab {
  if (raw === 'writing' || raw === 'reading' || raw === 'all') return raw;
  return 'all';
}

function getCategoryMeta(cat: CategoryType) {
  switch (cat) {
    case 'articles':
      return { label: 'Articles', icon: Scroll, color: 'text-blue-400', bg: 'bg-blue-500/15' };
    case 'letters':
      return { label: 'Letters', icon: Feather, color: 'text-amber-400', bg: 'bg-amber-500/15' };
    case 'emails':
      return { label: 'Emails', icon: Mail, color: 'text-emerald-400', bg: 'bg-emerald-500/15' };
    case 'stories':
    default:
      return { label: 'Stories', icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-500/15' };
  }
}

export const GrowthAchievementsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<HubTab>(() => parseInitialTab(searchParams.get('tab')));
  const [selectedPoint, setSelectedPoint] = useState<TimelinePoint | null>(null);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'in_progress'>('all');
  const [inspectedBadgeId, setInspectedBadgeId] = useState<string | null>(null);

  const {
    data: weeklyData,
    isLoading: weeklyLoading,
    refetch: refetchWeekly,
  } = useQuery({
    queryKey: ['weekly_improvement'],
    queryFn: () => api.getWeeklyImprovement(),
  });

  const {
    data: achievements,
    isLoading: achievementsLoading,
    refetch: refetchAchievements,
  } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => api.getAchievements(),
  });

  const handleSelectTab = (next: HubTab) => {
    setActiveTab(next);
    if (next === 'all') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab: next }, { replace: true });
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const order: HubTab[] = ['all', 'writing', 'reading'];
    const currentIdx = order.indexOf(activeTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelectTab(order[(currentIdx + 1) % order.length]);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelectTab(order[(currentIdx - 1 + order.length) % order.length]);
    }
  };

  const handleRetryAll = () => {
    void refetchWeekly();
    void refetchAchievements();
  };

  const isLoading = (weeklyLoading && !weeklyData) || (achievementsLoading && !achievements);
  const thisWeekCount = weeklyData?.this_week_count ?? 0;
  const weeklyGoal = weeklyData?.weekly_goal ?? 2;
  const needsReminder = weeklyData?.needs_reminder ?? true;
  const progressPct = Math.min(100, Math.round((thisWeekCount / weeklyGoal) * 100));

  const weeks = weeklyData?.weekly_breakdown || [];
  const maxWeekCount = Math.max(2, ...weeks.map((w) => w.write_up_count));

  const timeline = weeklyData?.timeline || [];
  const activePoint = selectedPoint || (timeline.length > 0 ? timeline[timeline.length - 1] : null);

  const filteredBadges = useMemo(() => {
    const all = achievements?.badges || [];
    if (badgeFilter === 'unlocked') return all.filter((b) => b.unlocked);
    if (badgeFilter === 'in_progress') return all.filter((b) => !b.unlocked);
    return all;
  }, [achievements?.badges, badgeFilter]);

  const unlockedCount = (achievements?.badges || []).filter((b) => b.unlocked).length;
  const totalBadgesCount = (achievements?.badges || []).length;

  const showWritingSection = activeTab === 'all' || activeTab === 'writing';
  const showReadingSection = activeTab === 'all' || activeTab === 'reading';

  return (
    <div className="space-y-8 pb-16">
      {/* ================================================================= */}
      {/* UNIFIED GROWTH & ACHIEVEMENTS HEADER                              */}
      {/* ================================================================= */}
      <div className="stagger-in-1 relative overflow-hidden rounded-4xl border border-border/80 glass-panel-3d p-6 sm:p-10 shadow-2xl">
        <div className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-accent/15 blur-3xl animate-pulse-glow" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-primary/15 blur-3xl animate-pulse-glow" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-primary/25 to-amber-500/20 text-primary border border-primary/30 shadow-lg animate-float-slow">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                  <Sparkles className="h-3 w-3" />
                  Unified Writing Growth &amp; Reading Habits
                </span>
                {achievements && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-500">
                    <Flame className="h-3 w-3 fill-current" />
                    {achievements.streak_days}d streak · {unlockedCount}/{totalBadgesCount} badges
                  </span>
                )}
              </div>

              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                Growth &amp; Achievements Hub
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                Track your weekly CEFR writing trajectory alongside your daily reading habits, unlocked milestone badges, and midnight-resetting reading activity in one unified space.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <Link
              to="/write-ups"
              className="btn-tactile-secondary inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-foreground"
            >
              <span>My Write-Up Records</span>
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

        {/* Interactive Hub View Switcher */}
        <div className="relative z-10 mt-6 pt-5 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Growth and Achievements views"
            onKeyDown={handleTabKeyDown}
            className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-border/80 bg-background/60 p-1.5 backdrop-blur-md shadow-inner"
          >
            {[
              { id: 'all' as HubTab, label: 'All Progress', icon: Layers },
              { id: 'writing' as HubTab, label: 'Weekly Writing Growth', icon: TrendingUp },
              { id: 'reading' as HubTab, label: 'Badges & Reading Habits', icon: Trophy },
            ].map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-primary ${
                    selected
                      ? 'btn-tactile-3d text-primary-foreground shadow-md scale-[1.02]'
                      : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground active:scale-95'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-medium text-muted-foreground">
            Click charts, badges, or cards to explore kinetic insights
          </span>
        </div>
      </div>

      {(weeklyData?.source === 'fallback' || achievements?.source === 'fallback') && !isLoading && (
        <FallbackNoticeBanner
          reason={weeklyData?.fallbackReason || achievements?.fallbackReason}
          onRetry={handleRetryAll}
          context="locally cached growth and reading habits"
        />
      )}

      {isLoading ? (
        <div className="space-y-4">
          <ColdStartFeedback
            isLoading={isLoading}
            onRetry={handleRetryAll}
            resourceLabel="Growth & Achievements"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-36 rounded-3xl border border-border bg-card animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* =============================================================== */}
          {/* UNIFIED CADENCE + DAILY READING COCKPIT BANNER                  */}
          {/* =============================================================== */}
          {weeklyData && (
            <div
              className={`stagger-in-2 relative overflow-hidden rounded-4xl border p-6 sm:p-8 shadow-xl transition-all ${
                needsReminder
                  ? 'border-amber-500/50 bg-gradient-to-br from-amber-500/15 via-card to-primary/10'
                  : 'border-emerald-500/40 bg-gradient-to-br from-emerald-500/15 via-card to-primary/10'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border shadow-md ${
                      needsReminder
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-500 animate-bounce'
                        : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    }`}
                  >
                    {needsReminder ? <Bell className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider border ${
                          needsReminder
                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-500'
                            : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                        }`}
                      >
                        {needsReminder ? 'Action Needed · Reminder' : 'Weekly Minimum Met ✓'}
                      </span>
                      <span className="text-xs font-bold text-muted-foreground">
                        This week: {thisWeekCount} write-up{thisWeekCount === 1 ? '' : 's'} (Goal: &gt; 1 write-up)
                      </span>
                    </div>

                    <h2 className="font-serif text-xl sm:text-2xl font-extrabold text-foreground">
                      {weeklyData.reminder_title}
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                      {weeklyData.reminder_message}
                    </p>

                    <div className="pt-2 max-w-md">
                      <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                        <span className="text-muted-foreground">Weekly Minimum (&gt; 1 Write-Up)</span>
                        <span className={needsReminder ? 'text-amber-500' : 'text-emerald-400'}>
                          {thisWeekCount} / {weeklyGoal}+ write-ups
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden border border-border/60">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            needsReminder ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.max(6, progressPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  to="/studio"
                  className="btn-tactile-3d inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-xs sm:text-sm font-bold text-primary-foreground shrink-0 self-start lg:self-center"
                >
                  <Feather className="h-4 w-4" />
                  <span>{thisWeekCount === 0 ? 'Write First Piece Now' : 'Write Another Piece →'}</span>
                </Link>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SECTION 1: WEEKLY WRITING GROWTH METRICS & CHARTS               */}
          {/* =============================================================== */}
          {showWritingSection && weeklyData && (
            <div className="space-y-6 stagger-in-3">
              {/* 4 Weekly Writing Metric Cards */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <Interactive3DCard maxTilt={10} glareOpacity={0.22} className="rounded-3xl h-full">
                  <div className="h-full rounded-3xl border border-primary/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between translate-z-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          This Week's Count
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                          <BarChart3 className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                        <span className="font-serif text-4xl font-extrabold text-foreground">
                          {weeklyData.this_week_count}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          write-up{weeklyData.this_week_count === 1 ? '' : 's'}
                        </span>
                      </div>
                    </div>
                    <p className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground translate-z-xs">
                      {weeklyData.weekly_count_change > 0
                        ? `↑ +${weeklyData.weekly_count_change} more than last week`
                        : weeklyData.weekly_count_change < 0
                        ? `↓ ${Math.abs(weeklyData.weekly_count_change)} fewer than last week`
                        : `Last week: ${weeklyData.last_week_count} piece${weeklyData.last_week_count === 1 ? '' : 's'}`}
                    </p>
                  </div>
                </Interactive3DCard>

                <Interactive3DCard maxTilt={10} glareOpacity={0.22} className="rounded-3xl h-full">
                  <div className="h-full rounded-3xl border border-violet-500/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between translate-z-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Current CEFR Level
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                          {weeklyData.cefr_level_change < 0 ? (
                            <TrendingDown className="h-4 w-4" />
                          ) : (
                            <TrendingUp className="h-4 w-4" />
                          )}
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                        <span className="font-serif text-4xl font-extrabold text-foreground">
                          {weeklyData.current_cefr_level || '—'}
                        </span>
                        {weeklyData.cefr_level_change !== 0 && (
                          <span
                            className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${
                              weeklyData.cefr_level_change > 0
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-amber-500/15 text-amber-400'
                            }`}
                          >
                            {weeklyData.cefr_level_change > 0
                              ? `+${weeklyData.cefr_level_change}`
                              : weeklyData.cefr_level_change}{' '}
                            band{Math.abs(weeklyData.cefr_level_change) === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground translate-z-xs">
                      {weeklyData.previous_cefr_level && weeklyData.current_cefr_level
                        ? `Progression: ${weeklyData.previous_cefr_level} → ${weeklyData.current_cefr_level}`
                        : `Peak achieved: ${weeklyData.highest_cefr_level || 'None yet'}`}
                    </p>
                  </div>
                </Interactive3DCard>

                <Interactive3DCard maxTilt={10} glareOpacity={0.22} className="rounded-3xl h-full">
                  <div className="h-full rounded-3xl border border-emerald-500/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between translate-z-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Weekly Quality Score
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                          <Award className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                        <span className="font-serif text-4xl font-extrabold text-foreground">
                          {weeklyData.current_avg_score !== null && weeklyData.current_avg_score !== undefined
                            ? `${weeklyData.current_avg_score}`
                            : '—'}
                        </span>
                        <span className="text-xs text-muted-foreground">/ 100 pts</span>
                      </div>
                    </div>
                    <p className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground translate-z-xs">
                      {weeklyData.score_change !== null && weeklyData.score_change !== undefined
                        ? `${weeklyData.score_change >= 0 ? '+' : ''}${weeklyData.score_change} pts vs baseline`
                        : 'Run AI Quality Check in Studio'}
                    </p>
                  </div>
                </Interactive3DCard>

                <Interactive3DCard maxTilt={10} glareOpacity={0.22} className="rounded-3xl h-full">
                  <div className="h-full rounded-3xl border border-amber-500/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between translate-z-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          All-Time Write-Ups
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                          <Flame className="h-4 w-4 fill-current" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                        <span className="font-serif text-4xl font-extrabold text-foreground">
                          {weeklyData.total_write_ups}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({weeklyData.total_words_written.toLocaleString()} words)
                        </span>
                      </div>
                    </div>
                    <p className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground translate-z-xs">
                      {weeklyData.this_week_words.toLocaleString()} words written this week
                    </p>
                  </div>
                </Interactive3DCard>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 rounded-4xl border border-border/80 glass-panel-3d p-6 sm:p-8 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-xl font-extrabold text-foreground">
                          Weekly Write-Up Count &amp; CEFR
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Rolling 7-day windows showing weekly volume &amp; average CEFR band
                        </p>
                      </div>
                      <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-500">
                        Target: &gt; 1 / week
                      </span>
                    </div>

                    <div className="mt-8 relative h-56 flex items-end justify-around gap-3 sm:gap-5 px-2 pb-2 border-b border-border/70">
                      <div
                        className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-amber-500/50 z-10 flex justify-end"
                        style={{ bottom: `${(2 / maxWeekCount) * 85}%` }}
                      >
                        <span className="text-[9px] font-bold text-amber-500 bg-card/90 px-1.5 -mt-2.5 rounded">
                          Goal (&gt; 1)
                        </span>
                      </div>

                      {weeks.map((wk, idx) => {
                        const heightPct =
                          wk.write_up_count === 0 ? 4 : Math.max(14, (wk.write_up_count / maxWeekCount) * 85);
                        const metGoal = wk.write_up_count > 1;
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                            <div className="mb-1.5 text-center transition-transform duration-300 group-hover:-translate-y-1">
                              <span className="block text-sm font-extrabold text-foreground">
                                {wk.write_up_count}
                              </span>
                              {wk.avg_cefr_level && (
                                <span className="inline-block rounded-md bg-primary/15 border border-primary/30 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                                  {wk.avg_cefr_level}
                                </span>
                              )}
                            </div>
                            <div
                              className={`animate-bar-rise w-full max-w-[54px] rounded-t-2xl transition-all duration-500 relative shadow-lg group-hover:brightness-110 ${
                                wk.write_up_count === 0
                                  ? 'bg-secondary/60 border border-border/50'
                                  : metGoal
                                  ? 'bg-gradient-to-t from-primary to-accent'
                                  : 'bg-gradient-to-t from-amber-600/80 to-amber-400/90'
                              }`}
                              style={{ height: `${heightPct}%`, animationDelay: `${idx * 90}ms` }}
                              title={`${wk.week_label} (${wk.date_range}): ${wk.write_up_count} write-ups, Avg CEFR ${wk.avg_cefr_level || 'N/A'}`}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                      {weeks.map((wk, i) => (
                        <div key={i}>
                          <span className="block text-xs font-bold text-foreground">{wk.week_label}</span>
                          <span className="block text-[10px] text-muted-foreground">{wk.date_range}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Interactive CEFR Progression Curve */}
                <div className="lg:col-span-6 rounded-4xl border border-border/80 glass-panel-3d p-6 sm:p-8 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-xl font-extrabold text-foreground">
                          CEFR Progression Curve
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Hover or click any point to pulse &amp; inspect your growth toward C2
                        </p>
                      </div>
                      {activePoint && (
                        <span className="rounded-lg bg-primary/15 border border-primary/30 px-2.5 py-1 text-[11px] font-bold text-primary">
                          {activePoint.cefr_level} · {activePoint.score}/100
                        </span>
                      )}
                    </div>

                    {timeline.length > 0 ? (
                      <div className="mt-6">
                        <div className="relative h-56 w-full">
                          <svg viewBox="0 0 420 200" className="w-full h-full overflow-visible">
                            <defs>
                              <linearGradient id="cefrAreaGradMerged" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.38" />
                                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.02" />
                              </linearGradient>
                            </defs>

                            {CEFR_LABELS.map((lbl, rIdx) => {
                              const y = 175 - (rIdx / 6) * 150;
                              return (
                                <g key={lbl}>
                                  <line
                                    x1="42"
                                    y1={y}
                                    x2="405"
                                    y2={y}
                                    stroke="hsl(var(--border))"
                                    strokeOpacity="0.45"
                                    strokeDasharray={rIdx === 1 ? '4 3' : undefined}
                                  />
                                  <text
                                    x="34"
                                    y={y + 3}
                                    textAnchor="end"
                                    className="fill-muted-foreground text-[9px] font-bold"
                                  >
                                    {lbl}
                                  </text>
                                </g>
                              );
                            })}

                            {(() => {
                              const pts = timeline.slice(-12);
                              const coords = pts.map((pt, idx) => {
                                const x =
                                  pts.length === 1 ? 220 : 56 + (idx / (pts.length - 1)) * 335;
                                const y = 175 - (pt.cefr_rank / 6) * 150;
                                return { x, y, pt };
                              });

                              const polylineStr = coords.map((c) => `${c.x},${c.y}`).join(' ');
                              const areaStr =
                                coords.length >= 2
                                  ? `M ${coords[0].x},175 L ${coords.map((c) => `${c.x},${c.y}`).join(' L ')} L ${
                                      coords[coords.length - 1].x
                                    },175 Z`
                                  : '';

                              return (
                                <>
                                  {areaStr && <path d={areaStr} fill="url(#cefrAreaGradMerged)" />}
                                  {coords.length >= 2 && (
                                    <polyline
                                      fill="none"
                                      stroke="hsl(var(--primary))"
                                      strokeWidth="3"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      pathLength={100}
                                      className="animate-svg-draw"
                                      points={polylineStr}
                                    />
                                  )}
                                  {coords.map(({ x, y, pt }) => {
                                    const isSel = activePoint?.id === pt.id;
                                    return (
                                      <g
                                        key={pt.id}
                                        className="cursor-pointer"
                                        onMouseEnter={() => setSelectedPoint(pt)}
                                        onClick={() => setSelectedPoint(pt)}
                                      >
                                        {isSel && (
                                          <circle
                                            cx={x}
                                            cy={y}
                                            r="14"
                                            fill="hsl(var(--accent) / 0.18)"
                                            className="animate-ping"
                                          />
                                        )}
                                        <circle
                                          cx={x}
                                          cy={y}
                                          r={isSel ? 8.5 : 5.5}
                                          fill={isSel ? 'hsl(var(--accent))' : 'hsl(var(--primary))'}
                                          stroke="hsl(var(--background))"
                                          strokeWidth="2.5"
                                          className="transition-all duration-200"
                                        />
                                        <text
                                          x={x}
                                          y="194"
                                          textAnchor="middle"
                                          className="fill-muted-foreground text-[8px]"
                                        >
                                          {pt.date_label}
                                        </text>
                                      </g>
                                    );
                                  })}
                                </>
                              );
                            })()}
                          </svg>
                        </div>

                        {activePoint && (
                          <div className="mt-3 rounded-2xl border border-border bg-secondary/40 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                            <div className="truncate">
                              <span className="font-bold text-foreground">{activePoint.title}</span>
                              <span className="text-muted-foreground ml-2 capitalize">
                                ({activePoint.category} · {activePoint.word_count} words)
                              </span>
                            </div>
                            <Link
                              to={`/studio/${activePoint.id}`}
                              className="font-bold text-primary hover:underline shrink-0"
                            >
                              Open →
                            </Link>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-8 rounded-3xl border border-dashed border-border p-10 text-center space-y-2">
                        <Target className="mx-auto h-9 w-9 text-muted-foreground/50" />
                        <p className="font-serif text-sm font-bold text-foreground">
                          Your CEFR Curve Awaits
                        </p>
                        <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                          Write your first two pieces in the Studio to plot your weekly improvement trajectory.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mentor Summary + Format Mastery Matrix */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 rounded-4xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-extrabold text-foreground">
                        Weekly CEFR Mentor Summary
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        Actionable coaching based on your progression
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 text-xs sm:text-sm text-foreground leading-relaxed font-medium">
                    {weeklyData.improvement_summary}
                  </div>

                  <div className="space-y-2.5">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                      Recommended Next Steps
                    </span>
                    {weeklyData.next_step_tips.map((tip, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-background/50 p-3 text-xs text-muted-foreground transition-colors hover:border-primary/40"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed text-foreground/90">{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-4xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl space-y-5">
                  <div>
                    <h3 className="font-serif text-lg font-extrabold text-foreground">
                      Practice Across Writing Formats
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Best CEFR level &amp; write-up volume across all 4 literary categories
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {weeklyData.category_breakdown.map((cat) => {
                      const meta = getCategoryMeta(cat.category);
                      const CatIcon = meta.icon;
                      return (
                        <Interactive3DCard key={cat.category} maxTilt={8} glareOpacity={0.16} className="rounded-2xl">
                          <div className="rounded-2xl border border-border/80 bg-secondary/20 p-4 flex flex-col justify-between h-full preserve-3d">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${meta.bg} ${meta.color}`}>
                                  <CatIcon className="h-4 w-4" />
                                </div>
                                <div>
                                  <h4 className="font-serif text-sm font-bold text-foreground">
                                    {meta.label}
                                  </h4>
                                  <span className="text-[11px] text-muted-foreground">
                                    {cat.count} written · {cat.total_words} words
                                  </span>
                                </div>
                              </div>

                              <span className="rounded-lg border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-extrabold text-primary">
                                {cat.best_cefr_level || '—'}
                              </span>
                            </div>

                            <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-[11px]">
                              <span className="text-muted-foreground">
                                {cat.latest_cefr_level ? `Latest: CEFR ${cat.latest_cefr_level}` : 'Not practiced yet'}
                              </span>
                              <Link
                                to={`/studio?category=${cat.category}`}
                                className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                              >
                                <span>Write</span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          </div>
                        </Interactive3DCard>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SECTION 2: READING HABITS, MILESTONE BADGES & ACTIVITY LOG      */}
          {/* =============================================================== */}
          {showReadingSection && achievements && (
            <div className="space-y-8 stagger-in-4">
              {/* Reading Habits Metrics */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <Interactive3DCard maxTilt={10} glareOpacity={0.22} className="rounded-3xl h-full">
                  <div className="h-full rounded-3xl border border-primary/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between translate-z-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Today's Reads
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary shadow-xs">
                          <BookOpen className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                        <span className="font-serif text-4xl font-extrabold text-foreground">
                          {achievements.today_count}
                        </span>
                        <span className="text-xs text-muted-foreground">pieces read today</span>
                      </div>
                    </div>
                    <p className="mt-4 pt-3 border-t border-border/50 text-[10px] text-muted-foreground/90 flex items-center gap-1.5 translate-z-xs">
                      <span>🔄</span>
                      <span>Automatically resets at 12:00 AM midnight</span>
                    </p>
                  </div>
                </Interactive3DCard>

                <Interactive3DCard maxTilt={10} glareOpacity={0.22} className="rounded-3xl h-full">
                  <div className="h-full rounded-3xl border border-blue-500/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between translate-z-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Weekly Read Avg
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 shadow-xs">
                          <TrendingUp className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                        <span className="font-serif text-4xl font-extrabold text-foreground">
                          {achievements.weekly_average}
                        </span>
                        <span className="text-xs text-muted-foreground">per day (7 days)</span>
                      </div>
                    </div>
                    <p className="mt-4 pt-3 border-t border-border/50 text-[10px] text-muted-foreground translate-z-xs">
                      {achievements.weekly_total} total pieces completed this week
                    </p>
                  </div>
                </Interactive3DCard>

                <Interactive3DCard maxTilt={10} glareOpacity={0.22} className="rounded-3xl h-full">
                  <div className="h-full rounded-3xl border border-amber-500/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between translate-z-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Active Reading Streak
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500 shadow-xs">
                          <Flame className="h-4 w-4 fill-current animate-bounce" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                        <span className="font-serif text-4xl font-extrabold text-foreground">
                          {achievements.streak_days}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          consecutive day{achievements.streak_days === 1 ? '' : 's'}
                        </span>
                      </div>
                    </div>
                    <p className="mt-4 pt-3 border-t border-border/50 text-[10px] text-muted-foreground translate-z-xs">
                      Read once daily to keep your streak glowing!
                    </p>
                  </div>
                </Interactive3DCard>

                <Interactive3DCard maxTilt={10} glareOpacity={0.22} className="rounded-3xl h-full">
                  <div className="h-full rounded-3xl border border-emerald-500/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between translate-z-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Total Completed
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 shadow-xs">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                        <span className="font-serif text-4xl font-extrabold text-foreground">
                          {achievements.total_completed}
                        </span>
                        <span className="text-xs text-muted-foreground">writings finished</span>
                      </div>
                    </div>
                    <p className="mt-4 pt-3 border-t border-border/50 text-[10px] text-muted-foreground translate-z-xs">
                      Knowledge and vocabulary gained forever
                    </p>
                  </div>
                </Interactive3DCard>
              </div>

              {/* Milestone Badges Vault (Interactive Clickable 3D Badges) */}
              <div className="rounded-4xl border border-border/80 glass-panel-3d p-6 sm:p-10 space-y-6 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl font-extrabold text-foreground">
                      Milestone Badges
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Hover or click any badge for 3D holographic inspection and unlock breakdown.
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary/40 p-1">
                    {[
                      { id: 'all' as const, label: `All (${totalBadgesCount})` },
                      { id: 'unlocked' as const, label: `Unlocked (${unlockedCount})` },
                      { id: 'in_progress' as const, label: `Locked (${totalBadgesCount - unlockedCount})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setBadgeFilter(f.id)}
                        className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition-all active:scale-95 ${
                          badgeFilter === f.id
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredBadges.map((b) => {
                    const isInspected = inspectedBadgeId === b.id;
                    return (
                      <Interactive3DCard
                        key={b.id}
                        maxTilt={12}
                        glareOpacity={b.unlocked ? 0.28 : 0.1}
                        scaleOnHover={1.03}
                        className="rounded-3xl"
                      >
                        <button
                          type="button"
                          onClick={() => setInspectedBadgeId(isInspected ? null : b.id)}
                          aria-expanded={isInspected}
                          className={`milestone-badge-trigger w-full text-left flex items-start gap-4 rounded-3xl border p-5 transition-all duration-300 preserve-3d focus-visible:outline-2 focus-visible:outline-primary ${
                            isInspected
                              ? 'border-primary ring-2 ring-primary/40 bg-primary/10 shadow-xl'
                              : b.unlocked
                              ? 'border-primary/40 bg-card shadow-lg'
                              : 'border-border/60 bg-secondary/20 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <div
                            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-secondary border border-border/80 text-3xl shadow-md translate-z-md transition-transform duration-300 ${
                              isInspected ? 'scale-110 rotate-6' : ''
                            }`}
                          >
                            {b.icon}
                          </div>
                          <div className="flex-1 preserve-3d">
                            <div className="flex items-center justify-between gap-2 translate-z-sm">
                              <h4 className="font-serif font-bold text-sm text-foreground">{b.name}</h4>
                              {b.unlocked && (
                                <span className="rounded-md bg-emerald-500/15 text-emerald-400 px-2 py-0.5 text-[10px] font-bold border border-emerald-500/20 shrink-0">
                                  Unlocked ✓
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground leading-relaxed translate-z-xs">
                              {b.description}
                            </p>
                            {b.progress && (
                              <span className="mt-2.5 block text-[10px] font-semibold text-primary translate-z-xs">
                                Progress: {b.progress}
                              </span>
                            )}
                            {isInspected && (
                              <div className="mt-3 rounded-xl border border-primary/25 bg-card/80 px-3 py-2 text-[11px] font-medium text-foreground animate-fade-in">
                                {b.unlocked
                                  ? 'Milestone earned — keep compounding your daily reading and writing streaks!'
                                  : 'Read curated pieces and compose in Writing Studio to unlock this milestone.'}
                              </div>
                            )}
                          </div>
                        </button>
                      </Interactive3DCard>
                    );
                  })}
                </div>
              </div>

              {/* Reading History Log */}
              <div className="rounded-4xl border border-border/80 bg-card p-6 sm:p-10 space-y-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl font-extrabold text-foreground flex items-center gap-2">
                      <History className="h-5 w-5 text-primary" />
                      <span>Reading Activity History</span>
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Every writing you finished reading, recorded securely in the database.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {achievements.recent_history.length} record{achievements.recent_history.length === 1 ? '' : 's'}
                  </span>
                </div>

                {achievements.recent_history.length > 0 ? (
                  <div className="divide-y divide-border/60 rounded-2xl border border-border overflow-hidden shadow-inner">
                    {achievements.recent_history.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-background/50 hover:bg-secondary/40 transition-colors gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          <div>
                            <Link
                              to={`/reader/${item.writing_id}`}
                              className="font-serif text-sm font-bold text-foreground hover:text-primary transition-colors"
                            >
                              {item.writing_title}
                            </Link>
                            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="capitalize">{item.category}</span>
                              <span>•</span>
                              <span>{item.word_count} words</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-muted-foreground self-end sm:self-auto">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {item.read_date}
                          </span>
                          <Link
                            to={`/reader/${item.writing_id}`}
                            className="btn-tactile-secondary rounded-xl px-3 py-1.5 text-xs font-semibold text-foreground inline-flex items-center"
                          >
                            Read Again
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-dashed border-border p-10 text-center space-y-2">
                    <BookOpen className="mx-auto h-9 w-9 text-muted-foreground/40" />
                    <p className="font-serif text-sm font-bold text-foreground">
                      No Finished Readings Recorded Yet
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Finish any Story, Article, Letter, or Email and click Finish Reading to log it here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
