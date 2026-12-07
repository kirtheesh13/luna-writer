import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Clock,
  Headphones,
  MessageSquare,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CefrLevel } from '@/types';
import { Interactive3DCard } from '@/components/Interactive3DCard';
import { ColdStartFeedback, FallbackNoticeBanner } from '@/components/ColdStartFeedback';
import { formatConversationCountLabel } from '@/lib/conversationHelpers';
import { hasActiveLibraryFilters } from '@/lib/libraryFilters';

export const ConversationsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<CefrLevel | 'All'>('All');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['conversations', search, selectedLevel],
    queryFn: () =>
      api.getConversations({
        search: search.trim() || undefined,
        level: selectedLevel === 'All' ? undefined : selectedLevel,
      }),
    retry: 2,
    staleTime: 1000 * 30,
  });

  const levels: (CefrLevel | 'All')[] = ['All', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const filtersActive = hasActiveLibraryFilters(search, selectedLevel);
  const itemCount = data?.total ?? data?.items?.length ?? 0;

  const handleResetFilters = () => {
    setSearch('');
    setSelectedLevel('All');
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* =================================================================== */}
      {/* 3D CONVERSATION PRACTICE HEADER                                     */}
      {/* =================================================================== */}
      <div className="perspective-1000 relative overflow-hidden rounded-4xl border border-border/80 bg-gradient-to-br from-rose-900/25 via-indigo-900/15 to-card/90 p-8 sm:p-12 shadow-2xl glass-panel-3d">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-3xl border border-white/20 bg-card text-primary shadow-xl">
              <MessageSquare className="h-7 w-7 sm:h-8 sm:w-8" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                  Dialogue &amp; Listening Mastery
                </span>
                <span className="text-xs font-semibold text-muted-foreground" data-testid="conversation-library-count">
                  {isLoading ? 'Loading library...' : formatConversationCountLabel(itemCount, filtersActive)}
                </span>
              </div>

              <h1 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
                Conversation Practice
              </h1>

              <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                Listen to natural curated conversations across science, everyday life, and deeper discussions. See how speakers react genuinely, ask follow-up questions, explore subtopics, and return smoothly to a main topic.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary shrink-0 self-start sm:self-auto">
            <Headphones className="h-4 w-4" />
            <span>Curated Listening Room</span>
          </div>
        </div>

        {/* Search & CEFR Filter Bar */}
        <div className="mt-8 pt-6 border-t border-border/60 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              aria-label="Search conversation practice"
              placeholder="Search conversations by title, main topic, speaker, or context..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-input bg-background/80 py-2.5 pl-10 pr-9 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20 shadow-inner"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-2 rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-bold text-muted-foreground mr-1 hidden sm:inline">
              CEFR Filter:
            </span>
            {levels.map((lvl) => {
              const active = selectedLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  aria-pressed={active}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-primary ${
                    active
                      ? 'bg-primary text-primary-foreground shadow-md scale-105'
                      : 'border border-border/70 bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {data?.source === 'fallback' && !isLoading && (
        <FallbackNoticeBanner
          reason={data.fallbackReason}
          onRetry={() => refetch()}
          context="built-in curated conversations"
        />
      )}

      {/* =================================================================== */}
      {/* CONVERSATIONS GRID                                                  */}
      {/* =================================================================== */}
      {isLoading ? (
        <div className="space-y-4">
          <ColdStartFeedback
            isLoading={isLoading}
            onRetry={() => refetch()}
            resourceLabel="Conversation Practice"
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-60 rounded-3xl border border-border bg-card p-6 shadow-md animate-pulse" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-destructive/30 bg-destructive/10 p-8 text-center space-y-3">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
          <h3 className="font-serif text-lg font-bold text-foreground">
            Unable to Connect to Conversation Practice
          </h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            The server may still be waking up after an idle pause. Retry below to load this room.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="btn-tactile-3d inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload Conversations</span>
          </button>
        </div>
      ) : data?.items && data.items.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((conv) => (
            <Interactive3DCard
              key={conv.id}
              maxTilt={8}
              glareOpacity={0.18}
              scaleOnHover={1.025}
              className="h-full rounded-3xl"
            >
              <Link
                to={`/conversations/${conv.id}`}
                className="group flex flex-col justify-between h-full rounded-3xl border border-border/80 bg-card p-6 shadow-md transition-colors duration-300 hover:border-primary/50 preserve-3d focus-visible:outline-2 focus-visible:outline-primary"
              >
                <div className="preserve-3d">
                  <div className="flex flex-wrap items-center justify-between gap-2 translate-z-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-lg bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 text-[11px] font-bold">
                        CEFR Level {conv.level}
                      </span>
                      <span className="rounded-lg border border-border/70 bg-secondary/50 px-2 py-1 text-[10px] font-semibold text-muted-foreground">
                        {conv.context}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {conv.estimated_listening_minutes} min listen
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug translate-z-sm">
                    {conv.title}
                  </h2>

                  <div className="mt-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-1.5 text-[11px] text-foreground translate-z-xs">
                    <span className="font-bold text-primary">Main Topic:</span>{' '}
                    <span className="text-muted-foreground">{conv.main_topic}</span>
                  </div>

                  <p className="mt-2.5 text-xs text-muted-foreground line-clamp-3 leading-relaxed translate-z-xs">
                    {conv.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between gap-2 text-xs translate-z-xs">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground font-medium truncate">
                    <Users className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{conv.speakers.join(' & ')}</span>
                  </span>
                  <span className="font-bold text-primary group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 shrink-0">
                    Listen &amp; Learn →
                  </span>
                </div>
              </Link>
            </Interactive3DCard>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-4">
          <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <h3 className="font-serif text-xl font-bold text-foreground">
            {filtersActive ? 'No matches found' : 'No conversations found'}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            {filtersActive
              ? `No conversations matched ${search.trim() ? `“${search.trim()}”` : 'your selected filters'}${
                  selectedLevel !== 'All' ? ` at CEFR level ${selectedLevel}` : ''
                }. Clear your search or reset filters to view all conversations.`
              : 'Curated listening conversations will appear here soon.'}
          </p>
          {filtersActive && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn-tactile-3d inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold text-primary-foreground"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Clear search &amp; reset filters</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
