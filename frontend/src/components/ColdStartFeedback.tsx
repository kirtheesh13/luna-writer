import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, RefreshCw } from 'lucide-react';

interface ColdStartFeedbackProps {
  isLoading: boolean;
  onRetry?: () => void;
  resourceLabel?: string;
  slowThresholdSeconds?: number;
}

const SlowLoadWatcher: React.FC<{
  onRetry?: () => void;
  resourceLabel: string;
  slowThresholdSeconds: number;
}> = ({ onRetry, resourceLabel, slowThresholdSeconds }) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (elapsedSeconds < slowThresholdSeconds) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-primary/35 bg-primary/10 px-4 py-3.5 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in"
    >
      <div className="flex items-start gap-2.5">
        <Clock className="h-4 w-4 text-primary shrink-0 mt-0.5 animate-pulse" />
        <div>
          <p className="font-semibold text-foreground">
            Waking up {resourceLabel}... ({elapsedSeconds}s)
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            First visits after server idle can take up to 35 seconds. Wait a moment or retry the connection.
          </p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn-tactile-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-foreground shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  );
};

export const ColdStartFeedback: React.FC<ColdStartFeedbackProps> = ({
  isLoading,
  onRetry,
  resourceLabel = 'Luna Writer services',
  slowThresholdSeconds = 3,
}) => {
  if (!isLoading) return null;
  return (
    <SlowLoadWatcher
      onRetry={onRetry}
      resourceLabel={resourceLabel}
      slowThresholdSeconds={slowThresholdSeconds}
    />
  );
};

interface FallbackNoticeBannerProps {
  reason?: string;
  onRetry?: () => void;
  context?: string;
}

export const FallbackNoticeBanner: React.FC<FallbackNoticeBannerProps> = ({
  reason,
  onRetry,
  context = 'built-in sample library data',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">
            Showing {context} while the live API is unavailable.
          </p>
          <p className="text-muted-foreground">
            Newly published community pieces or account-synced updates may not appear until reconnected.
            {reason ? ` (${reason})` : ''}
          </p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn-tactile-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-foreground shrink-0 self-start sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry Live Sync</span>
        </button>
      )}
    </div>
  );
};
