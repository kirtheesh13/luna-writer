import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  Feather,
  FileText,
  Flame,
  Headphones,
  Lightbulb,
  Mail,
  MessageSquare,
  Scroll,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { SEED_WRITINGS } from '@/data/seedWritings';
import { CURATED_CONVERSATIONS } from '@/data/conversationsData';
import { useTheme } from '@/context/ThemeContext';
import { Interactive3DCard } from '@/components/Interactive3DCard';
import { LunaHero3DArt } from '@/components/LunaHero3DArt';
import { ColdStartFeedback, FallbackNoticeBanner } from '@/components/ColdStartFeedback';

export const HomePage: React.FC = () => {
  const { setIsCustomizerOpen } = useTheme();

  const {
    data: featuredData,
    isLoading,
    error: featuredError,
    refetch: refetchFeatured,
  } = useQuery({
    queryKey: ['featured_writings'],
    queryFn: () => api.getWritings(),
    retry: 2,
  });

  const { data: achievements } = useQuery({
    queryKey: ['home_achievements'],
    queryFn: () => api.getAchievements(),
    retry: 1,
  });

  const { data: weeklyStats } = useQuery({
    queryKey: ['weekly_improvement'],
    queryFn: () => api.getWeeklyImprovement(),
    retry: 1,
  });

  const { data: librarySummary } = useQuery({
    queryKey: ['library_summary'],
    queryFn: () => api.getLibrarySummary(),
    retry: 1,
  });

  const storiesCount =
    librarySummary?.counts?.stories ?? SEED_WRITINGS.filter((w) => w.category === 'stories').length;
  const articlesCount =
    librarySummary?.counts?.articles ?? SEED_WRITINGS.filter((w) => w.category === 'articles').length;
  const lettersCount =
    librarySummary?.counts?.letters ?? SEED_WRITINGS.filter((w) => w.category === 'letters').length;
  const emailsCount =
    librarySummary?.counts?.emails ?? SEED_WRITINGS.filter((w) => w.category === 'emails').length;
  const conversationsCount = librarySummary?.conversations_total ?? CURATED_CONVERSATIONS.length;
  const writingsTotalCount = storiesCount + articlesCount + lettersCount + emailsCount;
  const totalItemsCount = librarySummary?.library_total ?? writingsTotalCount + conversationsCount;

  const wordsOfMoment = [
    { word: 'Luminous', type: 'adj.', def: 'Radiating or reflecting light; shining, inspiring clarity.' },
    { word: 'Resonant', type: 'adj.', def: 'Deep, clear, and continuing to evoke meaning long after reading.' },
    { word: 'Serendipity', type: 'n.', def: 'The occurrence of valuable discoveries by happy chance.' },
    { word: 'Eloquent', type: 'adj.', def: 'Fluent, graceful, and deeply persuasive in discourse.' },
  ];
  const [wordIdx, setWordIdx] = useState(0);

  const categories = [
    {
      id: 'stories',
      title: 'Short Stories',
      desc: 'Imaginative narratives, rich sensory descriptions, and gripping character journeys.',
      icon: BookOpen,
      path: '/stories',
      gradient: 'from-purple-900/25 via-indigo-900/10 to-card/90',
      borderColor: 'border-purple-500/30 hover:border-purple-400/80',
      badge: 'Narrative Craft',
      count: `${storiesCount} Available`,
      badgeColor: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
      symbol: '✦ Storytelling Sanctuary',
    },
    {
      id: 'articles',
      title: 'Articles & Essays',
      desc: 'Insightful non-fiction, analytical reasoning, and structured educational discourse.',
      icon: Scroll,
      path: '/articles',
      gradient: 'from-blue-900/25 via-cyan-900/10 to-card/90',
      borderColor: 'border-blue-500/30 hover:border-blue-400/80',
      badge: 'Logical Flow',
      count: `${articlesCount} Available`,
      badgeColor: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
      symbol: '✦ Analytical Clarity',
    },
    {
      id: 'letters',
      title: 'Letters & Notes',
      desc: 'Formal inquiries, heartfelt personal letters, and persuasive correspondence.',
      icon: Feather,
      path: '/letters',
      gradient: 'from-amber-900/25 via-orange-900/10 to-card/90',
      borderColor: 'border-amber-500/30 hover:border-amber-400/80',
      badge: 'Tone & Empathy',
      count: `${lettersCount} Available`,
      badgeColor: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      symbol: '✦ Heart & Correspondence',
    },
    {
      id: 'emails',
      title: 'Modern Emails',
      desc: 'Professional workplace communication, project updates, and polished polite messages.',
      icon: Mail,
      path: '/emails',
      gradient: 'from-emerald-900/25 via-teal-900/10 to-card/90',
      borderColor: 'border-emerald-500/30 hover:border-emerald-400/80',
      badge: 'Concise Clarity',
      count: `${emailsCount} Available`,
      badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      symbol: '✦ Modern Workplace Mastery',
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      
      {/* =================================================================== */}
      {/* 3D HERO SECTION: 3D Celestial Open Book with Quill & Stardust       */}
      {/* =================================================================== */}
      <section className="perspective-1000 relative overflow-hidden rounded-4xl border border-border/80 glass-panel-3d p-8 sm:p-14 lg:p-16 shadow-2xl">
        
        {/* Dynamic Background Glow Orbs */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-96 w-96 rounded-full bg-primary/20 blur-[100px] animate-pulse-glow" />
        <div className="pointer-events-none absolute -right-20 -bottom-20 h-96 w-96 rounded-full bg-accent/20 blur-[120px] animate-pulse-glow" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="inline-flex items-center gap-2.5 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary shadow-sm backdrop-blur-md">
              <Sparkles className="h-4 w-4 animate-spin-slow" />
              <span>Transform from an ordinary reader into a true writer</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.12]">
              Evolve Your Language. <br />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Master the Art
              </span> of True Writing.
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground max-w-xl">
              Explore curated Speaking conversations and four Writing rooms, uncover vocabulary gems on every line, and practice in a private auto-saving studio. Track streaks, weekly CEFR growth, and let AI unlock your publication.
            </p>

            {/* Interactive Word of the Moment Pill */}
            <div
              onClick={() => setWordIdx((prev) => (prev + 1) % wordsOfMoment.length)}
              className="inline-flex items-center gap-2.5 rounded-2xl border border-border/80 bg-secondary/50 px-4 py-2 text-xs text-foreground backdrop-blur-md cursor-pointer hover:border-primary/50 transition-all shadow-xs group"
              title="Click to reveal another inspiring vocabulary gem"
            >
              <Lightbulb className="h-4 w-4 text-amber-500 group-hover:scale-110 transition-transform" />
              <span>
                <strong>{wordsOfMoment[wordIdx].word}</strong> ({wordsOfMoment[wordIdx].type}):{' '}
                <span className="text-muted-foreground">{wordsOfMoment[wordIdx].def}</span>
              </span>
              <span className="text-[10px] text-primary font-bold ml-1">✦ Next</span>
            </div>

            {/* 3D Tactile Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/stories"
                className="btn-tactile-3d inline-flex items-center gap-2.5 rounded-2xl px-7 py-3.5 text-sm font-bold text-primary-foreground shadow-lg"
              >
                <BookOpen className="h-4 w-4" />
                <span>Explore Stories Library</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/studio"
                className="btn-tactile-secondary inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-foreground"
              >
                <Feather className="h-4 w-4 text-primary" />
                <span>Open Writing Studio</span>
              </Link>

              <button
                onClick={() => setIsCustomizerOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors py-2 px-1"
              >
                <span>🎨 7 Themes & Typography</span>
              </button>
            </div>

            {/* Daily Reading & Weekly Writing Momentum Bar */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border/80 bg-secondary/40 p-4 shadow-sm flex flex-col justify-between gap-2 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-500 shadow-sm">
                    <Flame className="h-5 w-5 fill-current animate-bounce" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                      Today's Reading (Resets 12 AM)
                    </span>
                    <p className="text-xs sm:text-sm font-extrabold text-foreground">
                      {achievements?.today_count ?? 0} read today • {achievements?.streak_days ?? 0}d streak
                    </p>
                  </div>
                </div>
                <Link
                  to="/weekly-growth?tab=reading"
                  className="text-[11px] font-bold text-primary hover:underline self-end"
                >
                  Achievements &amp; Habits →
                </Link>
              </div>

              <div className="rounded-2xl border border-border/80 bg-secondary/40 p-4 shadow-sm flex flex-col justify-between gap-2 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-primary shadow-sm">
                    <Feather className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Weekly Write-Ups
                      </span>
                      {weeklyStats?.needs_reminder && (
                        <span className="rounded bg-amber-500/20 text-amber-500 px-1.5 py-0.5 text-[9px] font-bold">
                          Goal: &gt; 1
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-foreground">
                      {weeklyStats?.this_week_count ?? 0} this week
                      {weeklyStats?.current_cefr_level ? ` • CEFR ${weeklyStats.current_cefr_level}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 text-[11px] font-bold">
                  <Link to="/write-ups" className="text-muted-foreground hover:text-primary">
                    My Records
                  </Link>
                  <Link to="/weekly-growth" className="text-primary hover:underline">
                    Growth Hub →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Column: 3D Interactive Masterpiece Artwork */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[420px] preserve-3d">
            <LunaHero3DArt className="w-full" totalItemsCount={totalItemsCount} />
          </div>

        </div>
      </section>

      {/* =================================================================== */}
      {/* GROUPED PORTALS: 1. SPEAKING -> 2. WRITING                          */}
      {/* =================================================================== */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-primary">
              Ordered Learning Pathways
            </span>
            <h2 className="mt-1 font-serif text-2xl sm:text-4xl font-extrabold text-foreground">
              Explore Speaking &amp; Writing Spaces
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Move cursor or click any portal card for kinetic 3D tilt, specular waves, and direct room access.
            </p>
          </div>
          <span
            data-testid="homepage-library-total"
            className="text-xs font-semibold text-muted-foreground"
          >
            {totalItemsCount} Complete Items Ready ({conversationsCount} Speaking • {writingsTotalCount} Writing)
          </span>
        </div>

        {/* GROUP 1: SPEAKING */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-cyan-400">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>01 · Speaking</span>
            </span>
            <span className="text-xs text-muted-foreground">
              Natural two-speaker conversations with synced audio and AI CEFR analysis
            </span>
          </div>

          <Interactive3DCard
            maxTilt={6}
            glareOpacity={0.22}
            scaleOnHover={1.015}
            className="rounded-3xl"
          >
            <Link
              to="/conversations"
              className="group relative flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-3xl border border-cyan-500/35 hover:border-cyan-400/80 bg-gradient-to-r from-cyan-900/20 via-indigo-900/15 to-card/95 p-7 shadow-lg transition-colors duration-300 preserve-3d"
            >
              <div className="flex items-start gap-4 sm:gap-5 preserve-3d">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-card shadow-md text-cyan-400 transition-transform duration-300 group-hover:scale-110 translate-z-md">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-cyan-500/30 bg-cyan-500/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      Listening &amp; Spoken Flow
                    </span>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {conversationsCount} Available
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                    Conversation Practice
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                    Hear natural two-speaker dialogues across curated real-world and science topics. Practice lively follow-ups, see how speakers keep a conversation moving on its Main Topic, and consult an AI review when you’re ready.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-primary shrink-0 self-end md:self-center">
                <Headphones className="h-4 w-4" />
                <span>Enter Conversation Room</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </Interactive3DCard>
        </div>

        {/* GROUP 2: WRITING */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-primary">
              <Feather className="h-3.5 w-3.5" />
              <span>02 · Writing</span>
            </span>
            <span className="text-xs text-muted-foreground">
              Stories, Articles, Letters, Emails, Growth &amp; Achievements, Write-Ups, and Word Bank
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Interactive3DCard
                  key={cat.id}
                  maxTilt={10}
                  glareOpacity={0.22}
                  scaleOnHover={1.03}
                  className="h-full rounded-3xl"
                >
                  <Link
                    to={cat.path}
                    className={`group relative flex flex-col justify-between h-full rounded-3xl border ${cat.borderColor} bg-gradient-to-b ${cat.gradient} p-7 shadow-lg transition-colors duration-300 preserve-3d`}
                  >
                    <div className="preserve-3d">
                      <div className="flex items-center justify-between">
                        {/* 3D Elevated Floating Icon in Z-Space */}
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-card shadow-md text-primary transition-transform duration-300 group-hover:scale-110 translate-z-md">
                          <Icon className="h-6 w-6" />
                        </div>
                        <span className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${cat.badgeColor} translate-z-sm`}>
                          {cat.badge}
                        </span>
                      </div>

                      <h3 className="mt-6 font-serif text-xl font-bold text-foreground group-hover:text-primary transition-colors translate-z-sm">
                        {cat.title}
                      </h3>

                      <p className="mt-2 text-xs text-muted-foreground leading-relaxed translate-z-xs">
                        {cat.desc}
                      </p>

                      <div className="mt-4 text-[10px] font-semibold text-primary/80 translate-z-xs">
                        {cat.symbol}
                      </div>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-border/50 pt-4 text-xs font-semibold text-foreground/80 translate-z-sm">
                      <span className="text-muted-foreground">{cat.count}</span>
                      <span className="inline-flex items-center gap-1 text-primary group-hover:translate-x-1 transition-transform">
                        <span>Enter Room</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </Interactive3DCard>
              );
            })}
          </div>

          {/* Writing Suite Companion Hubs (Growth & Achievements, My Write-Ups, Word Bank) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                title: 'Growth & Achievements',
                desc: 'Submerged Weekly CEFR progress curves, milestone badges, and daily reading habits.',
                to: '/weekly-growth',
                icon: Trophy,
                accent: 'border-amber-500/30 hover:border-amber-400/70',
                iconClass: 'text-amber-500 bg-amber-500/15',
              },
              {
                title: 'My Write-Ups',
                desc: 'Full chronological archive of your Studio compositions, word counts, and AI scores.',
                to: '/write-ups',
                icon: FileText,
                accent: 'border-violet-500/30 hover:border-violet-400/70',
                iconClass: 'text-violet-400 bg-violet-500/15',
              },
              {
                title: 'Word Bank',
                desc: 'Interactive saved vocabulary study deck tracked across your Studio reviews.',
                to: '/vocabulary',
                icon: Bookmark,
                accent: 'border-emerald-500/30 hover:border-emerald-400/70',
                iconClass: 'text-emerald-400 bg-emerald-500/15',
              },
            ].map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <Interactive3DCard key={tool.to} maxTilt={7} glareOpacity={0.18} className="rounded-2xl">
                  <Link
                    to={tool.to}
                    className={`group flex items-center justify-between gap-4 rounded-2xl border ${tool.accent} bg-card/85 p-5 shadow-md transition-colors preserve-3d`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tool.iconClass} translate-z-sm`}>
                        <ToolIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-serif text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                          {tool.title}
                        </h4>
                        <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                          {tool.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-primary shrink-0 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Interactive3DCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3-STEP MASTERCLASS SYSTEM: Interactive 3D Depth Steps               */}
      {/* =================================================================== */}
      <section className="rounded-4xl border border-border/80 glass-panel-3d p-8 sm:p-12 shadow-2xl">
        <div className="max-w-2xl">
          <span className="text-xs font-extrabold uppercase tracking-widest text-primary">
            How Luna Writer Works
          </span>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold text-foreground">
            The 3-Step Reading & Writing Masterclass
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Move seamlessly from absorbing masterclass prose to drafting your own work, with guaranteed AI evaluation and real publication milestones.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          
          {/* Step 1 */}
          <Interactive3DCard maxTilt={8} glareOpacity={0.2} className="rounded-3xl">
            <div className="h-full rounded-3xl border border-border/80 bg-card/70 p-6 shadow-md flex flex-col justify-between preserve-3d">
              <div className="preserve-3d">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400 font-serif font-black text-lg shadow-sm translate-z-md">
                  01
                </div>
                <h3 className="mt-5 font-serif text-lg font-bold text-foreground translate-z-sm">
                  Read, Absorb & Save Words
                </h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed translate-z-xs">
                  Click any word while reading to hear pronunciation, reveal rich definitions, and save directly to your Vocabulary Vault for daily mastery.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-border/50 text-[11px] font-semibold text-primary translate-z-xs">
                Builds effortless vocabulary
              </div>
            </div>
          </Interactive3DCard>

          {/* Step 2 */}
          <Interactive3DCard maxTilt={8} glareOpacity={0.2} className="rounded-3xl">
            <div className="h-full rounded-3xl border border-border/80 bg-card/70 p-6 shadow-md flex flex-col justify-between preserve-3d">
              <div className="preserve-3d">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400 font-serif font-black text-lg shadow-sm translate-z-md">
                  02
                </div>
                <h3 className="mt-5 font-serif text-lg font-bold text-foreground translate-z-sm">
                  Write with Auto-Save Peace
                </h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed translate-z-xs">
                  Choose Story, Article, Letter, or Email. Auto-save ensures not a single phrase is lost, or upload existing Word documents (.docx) seamlessly.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-border/50 text-[11px] font-semibold text-primary translate-z-xs">
                Distraction-free focus
              </div>
            </div>
          </Interactive3DCard>

          {/* Step 3 */}
          <Interactive3DCard maxTilt={8} glareOpacity={0.2} className="rounded-3xl">
            <div className="h-full rounded-3xl border border-border/80 bg-card/70 p-6 shadow-md flex flex-col justify-between preserve-3d">
              <div className="preserve-3d">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 font-serif font-black text-lg shadow-sm translate-z-md">
                  03
                </div>
                <h3 className="mt-5 font-serif text-lg font-bold text-foreground translate-z-sm">
                  CEFR A1+ Publishing Milestone
                </h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed translate-z-xs">
                  Gemini AI reviews your draft. Any coherent piece of 20+ words reaching CEFR A1 or higher (score 50+) unlocks public publishing! Pre-A1 drafts stay private so you can keep practicing.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-border/50 text-[11px] font-semibold text-primary translate-z-xs">
                Real quality validation
              </div>
            </div>
          </Interactive3DCard>

        </div>
      </section>

      {/* =================================================================== */}
      {/* FEATURED WRITINGS SHOWCASE: Responsive 3D Tilt Cards                */}
      {/* =================================================================== */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-foreground">
              Featured Community Pieces
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Sample the stories, letters, and articles crafted by our community.
            </p>
          </div>
          <Link
            to="/stories"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            <span>View All Stories</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {featuredData?.source === 'fallback' && !isLoading && (
          <FallbackNoticeBanner
            reason={featuredData.fallbackReason}
            onRetry={() => refetchFeatured()}
            context="built-in featured samples"
          />
        )}

        {isLoading ? (
          <div className="space-y-4">
            <ColdStartFeedback
              isLoading={isLoading}
              onRetry={() => refetchFeatured()}
              resourceLabel="Featured Community Pieces"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-52 rounded-3xl border border-border bg-card p-6 shadow-md animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : featuredError ? (
          <div className="rounded-3xl border border-destructive/30 bg-destructive/10 p-6 text-center space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold text-foreground">
              Unable to load featured pieces while connecting to the server.
            </p>
            <button
              type="button"
              onClick={() => refetchFeatured()}
              className="btn-tactile-secondary rounded-xl px-4 py-2 text-xs font-bold text-foreground"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredData?.items?.slice(0, 6).map((writing) => (
              <Interactive3DCard
                key={writing.id}
                maxTilt={8}
                glareOpacity={0.16}
                scaleOnHover={1.02}
                className="rounded-3xl h-full"
              >
                <Link
                  to={`/reader/${writing.id}`}
                  className="group flex flex-col justify-between h-full rounded-3xl border border-border/80 bg-card p-6 shadow-md transition-colors hover:border-primary/50 preserve-3d"
                >
                  <div className="preserve-3d">
                    <div className="flex items-center justify-between translate-z-sm">
                      <span className="rounded-lg border border-border/80 bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                        {writing.category}
                      </span>
                      <span className="rounded-lg bg-primary/10 text-primary px-2.5 py-1 text-[10px] font-bold">
                        CEFR Level {writing.level}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-lg font-bold text-foreground group-hover:text-primary transition-colors translate-z-sm">
                      {writing.title}
                    </h3>
                    
                    <p className="mt-2 text-xs text-muted-foreground line-clamp-3 leading-relaxed translate-z-xs">
                      {writing.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground translate-z-xs">
                    <span className="font-medium text-foreground">{writing.author_name}</span>
                    <span className="flex items-center gap-1 font-semibold text-primary">
                      <Clock className="h-3.5 w-3.5" />
                      {writing.reading_time_minutes} min read
                    </span>
                  </div>
                </Link>
              </Interactive3DCard>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};
