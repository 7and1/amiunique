'use client';

import { useEffect, useMemo, useState } from 'react';
import { useHydrated } from '@/hooks/use-hydrated';

interface LiveCounterProps {
  baseline: number;
  updatedAt?: number;
  refresh?: () => void;
  refreshIntervalMs?: number;
}

export function LiveCounter({
  baseline,
  updatedAt,
  refresh,
  refreshIntervalMs = 60_000,
}: LiveCounterProps) {
  const [count, setCount] = useState(baseline);
  const hydrated = useHydrated();

  useEffect(() => {
    setCount(baseline);
  }, [baseline]);

  // Auto-refresh stats when a refresh callback is provided
  useEffect(() => {
    if (!refresh) return undefined;
    const interval = setInterval(() => refresh(), refreshIntervalMs);
    return () => clearInterval(interval);
  }, [refresh, refreshIntervalMs]);

  const updatedLabel = useMemo(() => {
    if (!updatedAt) return null;
    const minutes = Math.round((updatedAt - Date.now()) / 60000);
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(minutes, 'minute');
  }, [updatedAt]);

  return (
    <div
      className="flex flex-col gap-1 text-sm text-muted-foreground"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="flex items-center gap-3">
        <span
          className="inline-flex h-2 w-2 animate-pulse rounded-full bg-emerald-400"
          aria-hidden="true"
        />
        <p>
          <span className="sr-only">Recorded scans: </span>
          <span className="font-semibold text-foreground">{count.toLocaleString('en-US')}</span>
          <span aria-hidden="true"> recorded scans</span>
          <span className="sr-only"> scans recorded</span>
        </p>
      </div>
      {updatedAt && updatedLabel ? (
        <span className="text-xs">
          {hydrated
            ? `Updated ${updatedLabel}`
            : `Snapshot from ${new Date(updatedAt).toISOString().slice(0, 10)}`}
        </span>
      ) : null}
      {hydrated && refresh && (
        <span className="text-[11px] text-emerald-700 dark:text-emerald-300">
          Auto-refreshes every {(refreshIntervalMs / 1000).toFixed(0)}s
        </span>
      )}
    </div>
  );
}
