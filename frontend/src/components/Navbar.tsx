import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Feather,
  Flame,
  Layout,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Palette,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { isNavItemActive, NAV_GROUPS } from '@/lib/navigationConfig';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { user, logout, openAuthModal } = useAuth();
  const { setIsCustomizerOpen } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: weeklyStats } = useQuery({
    queryKey: ['weekly_improvement'],
    queryFn: () => api.getWeeklyImprovement(),
    staleTime: 1000 * 60,
    retry: 1,
  });

  const needsWeeklyReminder = weeklyStats?.needs_reminder ?? false;

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/85 backdrop-blur-xl transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group shrink-0 active:scale-95 transition-transform duration-200"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6">
            <Moon className="h-5 w-5 fill-current" />
          </div>
          <div>
            <span className="font-serif text-lg font-bold tracking-tight text-foreground sm:text-xl">
              Luna Writer
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Masterclass
            </span>
          </div>
        </Link>

        {/* Desktop Grouped Navigation: Home | Speaking | Writing */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-2 xl:flex">
          <Link
            to="/"
            className={`relative rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 active:scale-95 ${
              isActive('/')
                ? 'bg-secondary text-primary shadow-xs font-semibold ring-1 ring-primary/30'
                : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
            }`}
          >
            Home
          </Link>

          {NAV_GROUPS.map((group) => {
            const isSpeaking = group.id === 'speaking';
            return (
              <div
                key={group.id}
                role="group"
                aria-label={`${group.label} pages`}
                className={`relative flex items-center gap-0.5 rounded-2xl border px-2 py-1 backdrop-blur-md transition-colors ${
                  isSpeaking
                    ? 'border-cyan-500/30 bg-cyan-500/[0.05]'
                    : 'border-primary/25 bg-primary/[0.04]'
                }`}
              >
                <span
                  className={`pointer-events-none absolute -top-2.5 left-3 inline-flex items-center gap-1 rounded-full border bg-background px-1.5 py-[1px] text-[9px] font-extrabold uppercase tracking-widest shadow-xs ${
                    isSpeaking
                      ? 'border-cyan-500/35 text-cyan-400'
                      : 'border-primary/35 text-primary'
                  }`}
                >
                  {isSpeaking ? (
                    <MessageSquare className="h-2.5 w-2.5" />
                  ) : (
                    <Sparkles className="h-2.5 w-2.5" />
                  )}
                  <span>{group.label}</span>
                </span>

                {group.items.map((item) => {
                  const active = isNavItemActive(location.pathname, item);
                  const showDot = Boolean(item.hasReminderDot && needsWeeklyReminder);
                  return (
                    <Link
                      key={item.id}
                      to={item.path}
                      className={`group/nav relative rounded-xl px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 active:scale-95 flex items-center gap-1 ${
                        active
                          ? 'bg-secondary text-primary shadow-xs font-semibold'
                          : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
                      }`}
                    >
                      <span>{item.name}</span>
                      {showDot && (
                        <span
                          className="h-2 w-2 rounded-full bg-amber-500 animate-pulse"
                          title="Weekly Reminder: Write more than 1 write-up this week!"
                        />
                      )}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-2 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-primary via-accent to-primary"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Right Action Icons & Auth */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Appearance / Theme Customizer Button */}
          <button
            onClick={() => setIsCustomizerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-all duration-200 hover:bg-secondary hover:text-foreground active:scale-90"
            title="Appearance & Theme Presets"
            aria-label="Customize layout and colors"
          >
            <Palette className="h-4 w-4" />
          </button>

          {/* Writing Studio CTA Button */}
          <Link
            to="/studio"
            className="btn-tactile-3d hidden items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-primary-foreground sm:inline-flex"
          >
            <Feather className="h-3.5 w-3.5" />
            <span>Write</span>
          </Link>

          {/* User Sign-In or Profile */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className={`flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-all duration-200 hover:bg-secondary active:scale-95 ${
                  isActive('/dashboard') ? 'bg-secondary text-primary font-semibold' : 'text-foreground'
                }`}
              >
                <User className="h-4 w-4 text-primary" />
                <span className="hidden xl:inline max-w-[100px] truncate">{user.full_name}</span>
                {user.reading_streak > 0 && (
                  <span
                    className="flex items-center text-xs font-bold text-amber-500"
                    title={`${user.reading_streak} day reading streak!`}
                  >
                    <Flame className="h-3.5 w-3.5 fill-current" />
                    {user.reading_streak}
                  </span>
                )}
              </Link>
              <button
                onClick={logout}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-all duration-200 hover:bg-destructive/10 hover:text-destructive active:scale-90"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('login')}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs sm:text-sm font-medium text-foreground transition-all duration-200 hover:bg-secondary active:scale-95 whitespace-nowrap"
            >
              <LogIn className="h-4 w-4 text-muted-foreground" />
              <span>Sign In</span>
            </button>
          )}

          {/* Mobile / Tablet Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-transform active:scale-90 xl:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5 text-foreground" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Grouped Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="border-b border-border bg-background/95 backdrop-blur-xl px-4 py-4 xl:hidden animate-fade-in">
          <div className="flex flex-col gap-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition-all active:scale-98 ${
                isActive('/') ? 'bg-secondary text-primary' : 'text-muted-foreground hover:bg-secondary/50'
              }`}
            >
              Home
            </Link>

            {NAV_GROUPS.map((group) => (
              <div key={group.id} className="space-y-1">
                <div className="px-3 pt-1 text-[10px] font-extrabold uppercase tracking-widest text-primary">
                  {group.label}
                </div>
                <div className="flex flex-col gap-1">
                  {group.items.map((item) => {
                    const active = isNavItemActive(location.pathname, item);
                    const showDot = Boolean(item.hasReminderDot && needsWeeklyReminder);
                    return (
                      <Link
                        key={item.id}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all active:scale-98 ${
                          active
                            ? 'bg-secondary text-primary font-semibold'
                            : 'text-muted-foreground hover:bg-secondary/50'
                        }`}
                      >
                        <span>{item.name}</span>
                        {showDot && (
                          <span className="rounded-full bg-amber-500/20 text-amber-500 px-2 py-0.5 text-[10px] font-bold">
                            Reminder
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            <Link
              to="/studio"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-tactile-3d mt-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-primary-foreground"
            >
              <Feather className="h-4 w-4" />
              <span>Writing Studio</span>
            </Link>
            {user && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-secondary"
              >
                <Layout className="h-4 w-4 text-primary" />
                <span>My Vault &amp; Drafts</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
