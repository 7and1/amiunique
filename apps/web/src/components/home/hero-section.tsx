'use client';

import { ArrowDown, Fingerprint } from 'lucide-react';
import { ScanButton } from '@/components/home/scan-button';
import { LiveCounter } from '@/components/home/live-counter';
import { useScanFlow } from '@/lib/scan-flow';
import { useHydrated } from '@/hooks/use-hydrated';
import { useGlobalStats } from '@/hooks/use-stats';
import { snapshotGlobal } from '@/lib/stats-seed';
import { brand, matchExample, scanNotice } from '@/data/scan-guide';

export function HeroSection({ onScanRequest }: { onScanRequest?: () => void }) {
  const { phase, preferredMode, setPreferredMode } = useScanFlow();
  const hydrated = useHydrated();
  const { data: stats, error, refresh } = useGlobalStats(snapshotGlobal);

  return (
    <section className="bg-gradient-to-b from-white/80 to-transparent dark:from-slate-900/70">
      <div className="container mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-16">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
            <Fingerprint aria-hidden="true" className="h-5 w-5" />
            {brand} · Independent browser fingerprint test
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            How rare is your browser fingerprint?
          </h1>
          <p className="mt-4 text-lg leading-7 text-muted-foreground">
            Compare your browser with recorded scans. See how often its signals match and which
            settings disagree.
          </p>
          <a
            href="#read-results"
            className="mt-4 inline-flex items-center gap-2 font-semibold text-indigo-700 underline-offset-4 hover:underline dark:text-indigo-300"
          >
            Read a sample result without scanning
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
          <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-700">
            <p className="mb-4 max-w-lg text-sm leading-6 text-muted-foreground">
              <strong>Runs only when you click a scan button.</strong> {scanNotice}{' '}
              <a href="/legal/privacy/" className="underline underline-offset-2">
                Privacy policy
              </a>
            </p>
            {hydrated && (
              <label className="mb-4 flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  disabled={phase === 'collecting' || phase === 'analyzing'}
                  checked={preferredMode === 'lite'}
                  onChange={e => setPreferredMode(e.target.checked ? 'lite' : 'full')}
                  className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600"
                />
                <span>
                  <strong>Lite mode</strong>
                  <span className="block text-sm text-muted-foreground">
                    Skip audio, fonts, plugin and WebRTC probes. Both modes submit a scan.
                  </span>
                </span>
              </label>
            )}
            <ScanButton onActivate={onScanRequest} />
            <noscript>A new scan needs JavaScript. The example and guide work without it.</noscript>
          </div>
        </div>
        <div
          id="read-results"
          className="min-w-0 scroll-mt-24 overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-card dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="bg-indigo-950 px-6 py-6 text-white sm:px-8">
            <p className="text-sm font-medium text-indigo-200">Example result</p>
            <h2 className="mt-2 text-2xl font-semibold">{matchExample.label}</h2>
            <p className="mt-4 font-mono text-4xl font-bold tracking-tight">{matchExample.count}</p>
            <p className="mt-2 text-sm text-indigo-100">Exact matches out of recorded scans</p>
          </div>
          <div className="space-y-4 p-6 leading-7 sm:px-8">
            <p>{matchExample.meaning}</p>
            <p className="text-sm leading-6 text-muted-foreground">{matchExample.calculation}</p>
            <a
              href="#check-guide"
              className="inline-block font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
            >
              How to read the checks
            </a>
          </div>
        </div>
      </div>
      <div className="container mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 pb-5">
        {error ? (
          <p role="status" className="text-sm text-muted-foreground">
            Current totals are unavailable. The example still works.{' '}
            <button type="button" onClick={refresh} className="underline">
              Retry totals
            </button>
          </p>
        ) : stats ? (
          <LiveCounter
            baseline={stats.total_fingerprints}
            updatedAt={stats.updated_at}
            refresh={refresh}
          />
        ) : null}
        <a href="/stats/" className="text-sm font-medium underline underline-offset-2">
          View aggregate statistics
        </a>
      </div>
    </section>
  );
}
