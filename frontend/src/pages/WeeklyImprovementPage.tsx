import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  Feather,
  Flame,
  Mail,
  Scroll,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Interactive3DCard } from '@/components/Interactive3DCard';
import { ColdStartFeedback, FallbackNoticeBanner } from '@/components/ColdStartFeedback';
import { CategoryType, TimelinePoint } from '@/types';

const CEFR_LABELS = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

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

export const WeeklyImprovementPage: React.FC = () => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['weekly_improvement'],
    queryFn: () => api.getWeeklyImprovement(),
  });

  const [hoveredPoint, setHoveredPoint] = useState<TimelinePoint | null>(null);

  const thisWeekCount = data?.this_week_count ?? 0;
  const weeklyGoal = data?.weekly_goal ?? 2; // > 1 write-up means at least 2
  const needsReminder = data?.needs_reminder ?? true;
  const progressPct = Math.min(100, Math.round((thisWeekCount / weeklyGoal) * 100));

  const weeks = data?.weekly_breakdown || [];
  const maxWeekCount = Math.max(2, ...weeks.map((w) => w.write_up_count));

  const timeline = data?.timeline || [];
  const activePoint = hoveredPoint || (timeline.length > 0 ? timeline[timeline.length - 1] : null);

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* ================================================================= */}
      {/* 3D PORTAL HEADER                                                  */}
      {/* ================================================================= */}
      <div className="relative overflow-hidden rounded-4xl border border-border/80 glass-panel-3d p-7 sm:p-10 shadow-2xl">
        <div className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl bg-primary/15 text-primary border border-primary/30 shadow-lg">
              <TrendingUp className="h-7 w-7" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                <Sparkles className="h-3 w-3" />
                CEFR Growth & Weekly Cadence
              </span>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                Weekly Writing Improvement
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                Track your weekly CEFR evolution from Pre-A1 toward C2 mastery alongside your weekly write-up count. Write more than 1 piece per week to unlock clear week-over-week growth comparisons.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <Link
              to="/write-ups"
              className="btn-tactile-secondary inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-foreground"
            >
              <span>All Write-Up Records</span>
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
      </div>

      {data?.source === 'fallback' && !isLoading && (
        <FallbackNoticeBanner
          reason={data.fallbackReason}
          onRetry={() => refetch()}
          context="locally cached weekly growth records"
        />
      )}

      {isLoading ? (
        <div className="space-y-4">
          <ColdStartFeedback
            isLoading={isLoading}
            onRetry={() => refetch()}
            resourceLabel="Weekly CEFR Growth"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-36 rounded-3xl border border-border bg-card animate-pulse" />
            ))}
          </div>
        </div>
      ) : data ? (
        <>
          {/* =============================================================== */}
          {/* REMINDER BANNER WHEN USER HAS NOT WRITTEN > 1 WRITE-UP (<= 1)   */}
          {/* =============================================================== */}
          <div
            className={`relative overflow-hidden rounded-4xl border p-6 sm:p-8 shadow-xl transition-all ${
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
                    {data.reminder_title}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                    {data.reminder_message}
                  </p>

                  {/* Visual Target Progress Bar */}
                  <div className="pt-2 max-w-md">
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                      <span className="text-muted-foreground">Weekly Minimum (&gt; 1 Write-Up)</span>
                      <span className={needsReminder ? 'text-amber-500' : 'text-emerald-400'}>
                        {thisWeekCount} / {weeklyGoal}+ write-ups
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden border border-border/60">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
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

          {/* =============================================================== */}
          {/* 4 KEY WEEKLY METRIC CARDS (3D Interactive Cards)                */}
          {/* =============================================================== */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Write-Up Count This Week */}
            <Interactive3DCard maxTilt={10} glareOpacity={0.2} className="rounded-3xl h-full">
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
                      {data.this_week_count}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      write-up{data.this_week_count === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
                <p className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground translate-z-xs">
                  {data.weekly_count_change > 0
                    ? `↑ +${data.weekly_count_change} more than last week`
                    : data.weekly_count_change < 0
                    ? `↓ ${Math.abs(data.weekly_count_change)} fewer than last week`
                    : `Last week: ${data.last_week_count} piece${data.last_week_count === 1 ? '' : 's'}`}
                </p>
              </div>
            </Interactive3DCard>

            {/* Card 2: Weekly CEFR Improvement */}
            <Interactive3DCard maxTilt={10} glareOpacity={0.2} className="rounded-3xl h-full">
              <div className="h-full rounded-3xl border border-violet-500/30 bg-card p-6 shadow-md flex flex-col justify-between preserve-3d">
                <div className="preserve-3d">
                  <div className="flex items-center justify-between translate-z-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Current CEFR Level
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                      {data.cefr_level_change < 0 ? (
                        <TrendingDown className="h-4 w-4" />
                      ) : (
                        <TrendingUp className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2 translate-z-md">
                    <span className="font-serif text-4xl font-extrabold text-foreground">
                      {data.current_cefr_level || '—'}
                    </span>
                    {data.cefr_level_change !== 0 && (
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${
                          data.cefr_level_change > 0
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {data.cefr_level_change > 0 ? `+${data.cefr_level_change}` : data.cefr_level_change}{' '}
                        band{Math.abs(data.cefr_level_change) === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground translate-z-xs">
                  {data.previous_cefr_level && data.current_cefr_level
                    ? `Progression: ${data.previous_cefr_level} → ${data.current_cefr_level}`
                    : `Peak achieved: ${data.highest_cefr_level || 'None yet'}`}
                </p>
              </div>
            </Interactive3DCard>

            {/* Card 3: AI Score & Quality */}
            <Interactive3DCard maxTilt={10} glareOpacity={0.2} className="rounded-3xl h-full">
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
                      {data.current_avg_score !== null && data.current_avg_score !== undefined
                        ? `${data.current_avg_score}`
                        : '—'}
                    </span>
                    <span className="text-xs text-muted-foreground">/ 100 pts</span>
                  </div>
                </div>
                <p className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground translate-z-xs">
                  {data.score_change !== null && data.score_change !== undefined
                    ? `${data.score_change >= 0 ? '+' : ''}${data.score_change} pts vs baseline`
                    : 'Run AI Quality Check in Studio'}
                </p>
              </div>
            </Interactive3DCard>

            {/* Card 4: Total Output */}
            <Interactive3DCard maxTilt={10} glareOpacity={0.2} className="rounded-3xl h-full">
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
                      {data.total_write_ups}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({data.total_words_written.toLocaleString()} words)
                    </span>
                  </div>
                </div>
                <p className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground translate-z-xs">
                  {data.this_week_words.toLocaleString()} words written this week
                </p>
              </div>
            </Interactive3DCard>
          </div>

          {/* =============================================================== */}
          {/* CHARTS ROW: 4-WEEK OUTPUT BARS & CEFR TRAJECTORY CURVE          */}
          {/* =============================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart 1: 4-Week Write-Up Count & Weekly Average CEFR */}
            <div className="lg:col-span-6 rounded-4xl border border-border/80 glass-panel-3d p-6 sm:p-8 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl font-extrabold text-foreground">
                      Weekly Write-Up Count & CEFR
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Rolling 7-day windows showing weekly volume & average CEFR band
                    </p>
                  </div>
                  <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-500">
                    Target: &gt; 1 / week
                  </span>
                </div>

                {/* Bar Chart */}
                <div className="mt-8 relative h-56 flex items-end justify-around gap-3 sm:gap-5 px-2 pb-2 border-b border-border/70">
                  {/* Dashed reference line for Weekly Goal = 2 (> 1 write-up) */}
                  <div
                    className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-amber-500/50 z-10 flex justify-end"
                    style={{ bottom: `${(2 / maxWeekCount) * 85}%` }}
                  >
                    <span className="text-[9px] font-bold text-amber-500 bg-card/90 px-1.5 -mt-2.5 rounded">
                      Goal (&gt; 1)
                    </span>
                  </div>

                  {weeks.map((wk, idx) => {
                    const heightPct = wk.write_up_count === 0 ? 4 : Math.max(14, (wk.write_up_count / maxWeekCount) * 85);
                    const metGoal = wk.write_up_count > 1;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                        <div className="mb-1.5 text-center">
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
                          className={`w-full max-w-[54px] rounded-t-2xl transition-all duration-500 relative shadow-lg ${
                            wk.write_up_count === 0
                              ? 'bg-secondary/60 border border-border/50'
                              : metGoal
                              ? 'bg-gradient-to-t from-primary to-accent'
                              : 'bg-gradient-to-t from-amber-600/80 to-amber-400/90'
                          }`}
                          style={{ height: `${heightPct}%` }}
                          title={`${wk.week_label} (${wk.date_range}): ${wk.write_up_count} write-ups, Avg CEFR ${wk.avg_cefr_level || 'N/A'}`}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* X-Axis Week Labels */}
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

            {/* Chart 2: CEFR Progression Timeline */}
            <div className="lg:col-span-6 rounded-4xl border border-border/80 glass-panel-3d p-6 sm:p-8 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl font-extrabold text-foreground">
                      CEFR Progression Curve
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Hover any point to inspect your growth from Pre-A1 up to C2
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
                          <linearGradient id="cefrAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>

                        {/* Horizontal CEFR Level Grid Lines */}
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

                        {/* Smooth Connecting Line + Area */}
                        {(() => {
                          const pts = timeline.slice(-12);
                          const coords = pts.map((pt, idx) => {
                            const x =
                              pts.length === 1
                                ? 220
                                : 56 + (idx / (pts.length - 1)) * 335;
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
                              {areaStr && <path d={areaStr} fill="url(#cefrAreaGrad)" />}
                              {coords.length >= 2 && (
                                <polyline
                                  fill="none"
                                  stroke="hsl(var(--primary))"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  points={polylineStr}
                                />
                              )}
                              {coords.map(({ x, y, pt }) => {
                                const isSel = activePoint?.id === pt.id;
                                return (
                                  <g
                                    key={pt.id}
                                    className="cursor-pointer"
                                    onMouseEnter={() => setHoveredPoint(pt)}
                                  >
                                    <circle
                                      cx={x}
                                      cy={y}
                                      r={isSel ? 8 : 5.5}
                                      fill="hsl(var(--primary))"
                                      stroke="hsl(var(--background))"
                                      strokeWidth="2.5"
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

                    {/* Inspected Point Details Pill */}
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

          {/* =============================================================== */}
          {/* AI IMPROVEMENT INSIGHTS & FORMAT MASTERY MATRIX                 */}
          {/* =============================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Coaching & Weekly Summary */}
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
                {data.improvement_summary}
              </div>

              <div className="space-y-2.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                  Recommended Next Steps
                </span>
                {data.next_step_tips.map((tip, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-background/50 p-3 text-xs text-muted-foreground"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed text-foreground/90">{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Mastery Grid */}
            <div className="lg:col-span-7 rounded-4xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-lg font-extrabold text-foreground">
                    Practice Across Writing Formats
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Best CEFR level & write-up volume across all 4 literary categories
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.category_breakdown.map((cat) => {
                  const meta = getCategoryMeta(cat.category);
                  const CatIcon = meta.icon;
                  return (
                    <Interactive3DCard key={cat.category} maxTilt={8} glareOpacity={0.14} className="rounded-2xl">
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
        </>
      ) : null}
    </div>
  );
};
