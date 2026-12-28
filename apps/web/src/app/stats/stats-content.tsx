'use client';

import Link from 'next/link';
import {
  BarChart3,
  Globe,
  TrendingUp,
  Fingerprint,
  Users,
  Activity,
  ArrowRight,
  Zap,
  Shield,
} from 'lucide-react';
import { useHydrated } from '@/hooks/use-hydrated';
import { useStatsPageData, type StatsSeed } from '@/hooks/use-stats';
import { StatsPageSkeleton } from '@/components/ui/skeleton';
import { DistributionPieChart, DistributionBarChart, TrendsAreaChart } from '@/components/charts';

export function StatsContent({ initial }: { initial?: StatsSeed }) {
  const { stats, browsers, os, devices, trends, loading, error, refresh } =
    useStatsPageData(initial);
  const hydrated = useHydrated();

  if (loading) {
    return <StatsPageSkeleton />;
  }

  if (!stats) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">Fingerprint statistics are unavailable</h1>
        <p className="mt-4">
          Try again later or{' '}
          <a className="underline" href="/#read-results">
            read a sample result
          </a>
          .
        </p>
      </div>
    );
  }

  const browserList = browsers?.data?.distribution ?? [];
  const osList = os?.data?.distribution ?? [];
  const deviceList = devices?.data?.distribution ?? [];
  const trendList = trends?.trends ?? [];
  const lastUpdated = stats.updated_at ? new Date(stats.updated_at) : null;
  const isCached = Boolean((stats as any)?._cached);
  const sourceLabel =
    stats === initial?.stats
      ? 'Saved snapshot'
      : (stats as any)?._source === 'edge-cache'
        ? 'Edge cache'
        : (stats as any)?._source === 'local-cache'
          ? 'Local cache'
          : 'Origin';

  const hasError = Boolean(error);

  return (
    <div className="py-16">
      <div className="container mx-auto max-w-7xl px-4 space-y-16">
        {/* Hero Header */}
        <header className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-400">
            <Activity className="h-4 w-4" /> Aggregate scan data
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl lg:text-6xl">
            Global Fingerprint Statistics
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            This sample includes{' '}
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {stats.total_fingerprints.toLocaleString('en-US')}
            </span>{' '}
            recorded scans, including repeat visits.
          </p>
          {lastUpdated && (
            <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 justify-center">
              Updated{' '}
              <time dateTime={lastUpdated.toISOString()}>
                {hydrated
                  ? lastUpdated.toLocaleString('en-US')
                  : lastUpdated.toISOString().slice(0, 10)}
              </time>
              {isCached && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
                  Cached
                </span>
              )}
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Source: {sourceLabel}
              </span>
            </p>
          )}
          {hasError && (
            <div className="flex items-center justify-center gap-3 text-sm text-amber-600 dark:text-amber-300">
              <span>Some updates failed. Check the timestamp before using these totals.</span>
              <button
                type="button"
                onClick={refresh}
                className="rounded-lg border border-amber-200 px-3 py-1 text-xs font-semibold transition hover:bg-amber-100 dark:border-amber-500/40 dark:hover:bg-amber-500/10"
              >
                Retry now
              </button>
            </div>
          )}
        </header>

        {/* Educational Context Section */}
        <section className="rounded-3xl border border-white/20 bg-gradient-to-br from-slate-50 to-white p-8 shadow-lg dark:border-white/10 dark:from-slate-900 dark:to-slate-800/50">
          <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              What Do These Numbers Actually Mean?
            </h2>

            <p className="leading-7 text-muted-foreground">
              A full fingerprint combines hardware, browser and network signals. One browser can
              produce several fingerprints, and different browsers can share the same one. These
              counts cannot tell you how many people visited or identify anyone.
            </p>
            <p className="leading-7 text-muted-foreground">
              When interpreting an earlier result, use its own total. Scans arrive and expire, so
              this sample can change.{' '}
              <a className="font-medium underline" href="/#read-results">
                See how to read one exact match
              </a>
              .
            </p>
          </div>
        </section>

        {/* Hero Stats Grid */}
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              label: 'Recorded scans',
              value: stats.total_fingerprints.toLocaleString('en-US'),
              icon: Fingerprint,
              hint: 'Includes repeated scans',
              color: 'text-indigo-500',
              bg: 'from-indigo-500/10 to-purple-500/5',
            },
            {
              label: 'Full fingerprints',
              value: stats.unique_sessions.toLocaleString('en-US'),
              icon: Users,
              hint: 'Distinct bronze hashes',
              color: 'text-sky-500',
              bg: 'from-sky-500/10 to-cyan-500/5',
            },
            {
              label: 'Hardware profiles',
              value: stats.unique_devices.toLocaleString('en-US'),
              icon: Shield,
              hint: 'Distinct gold hashes',
              color: 'text-amber-500',
              bg: 'from-amber-500/10 to-orange-500/5',
            },
          ].map(stat => (
            <div
              key={stat.label}
              className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.bg} opacity-50`} />
              <div className="relative">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  {stat.label}
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{stat.hint}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Quick Distribution Preview with Charts */}
        <section className="grid gap-8 lg:grid-cols-3">
          {/* Top Browsers - Horizontal Bar Chart */}
          <div className="rounded-3xl border border-white/20 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 mb-4">
              <Globe className="h-4 w-4 text-indigo-500" />
              Top Browsers
            </div>
            {browserList.length > 0 ? (
              <DistributionBarChart
                data={browserList.slice(0, 6)}
                height={220}
                layout="vertical"
                gradientFrom="#6366f1"
                gradientTo="#a855f7"
              />
            ) : (
              <div className="flex h-[220px] items-center justify-center text-sm text-slate-500">
                No data available
              </div>
            )}
          </div>

          {/* Top OS - Horizontal Bar Chart */}
          <div className="rounded-3xl border border-white/20 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 mb-4">
              <BarChart3 className="h-4 w-4 text-teal-500" />
              Operating Systems
            </div>
            {osList.length > 0 ? (
              <DistributionBarChart
                data={osList.slice(0, 6)}
                height={220}
                layout="vertical"
                gradientFrom="#14b8a6"
                gradientTo="#22c55e"
              />
            ) : (
              <div className="flex h-[220px] items-center justify-center text-sm text-slate-500">
                No data available
              </div>
            )}
          </div>

          {/* Device Mix - Pie Chart */}
          <div className="rounded-3xl border border-white/20 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 mb-4">
              <Zap className="h-4 w-4 text-amber-500" />
              Device Types
            </div>
            {deviceList.length > 0 ? (
              <DistributionPieChart
                data={deviceList}
                height={220}
                colors={['#6366f1', '#0ea5e9', '#f59e0b']}
                showLegend={true}
              />
            ) : (
              <div className="flex h-[220px] items-center justify-center text-sm text-slate-500">
                No data available
              </div>
            )}
          </div>
        </section>

        {/* Trends Area Chart - Full Width */}
        {trendList.length > 0 && (
          <section className="rounded-3xl border border-white/20 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                <TrendingUp className="h-4 w-4 text-indigo-500" />
                Daily Fingerprint Trends
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Last {trendList.length} days
              </span>
            </div>
            <TrendsAreaChart data={trendList} height={320} showGrid={true} />
          </section>
        )}

        {/* Deep Dive Cards */}
        <section className="grid gap-6 md:grid-cols-2">
          {[
            {
              title: 'Daily Fingerprint Trends',
              description:
                'Explore the full 30-day history of visits and distinct hardware profiles visualized with interactive charts.',
              href: '/stats/fingerprints',
              icon: TrendingUp,
              color: 'from-indigo-500 to-purple-500',
              stats: `${trendList.length} days tracked`,
            },
            {
              title: 'Global Distribution',
              description:
                'Dive deeper into browser, OS, country, and screen resolution diversity with detailed pie charts and bar graphs.',
              href: '/stats/global-distribution',
              icon: Globe,
              color: 'from-sky-500 to-cyan-500',
              stats: `${browserList.length + osList.length} dimensions`,
            },
          ].map(card => (
            <Link
              key={card.href}
              href={card.href}
              className="group relative overflow-hidden rounded-3xl border border-white/20 bg-white/80 p-8 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-slate-900/80"
            >
              {/* Gradient background on hover */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 transition-opacity duration-300 group-hover:opacity-5`}
              />

              <div className="relative">
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color}`}
                >
                  <card.icon className="h-6 w-6 text-white" />
                </div>

                <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  Deep dive
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-3 text-slate-600 dark:text-slate-400">{card.description}</p>

                <div className="mt-6 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {card.stats}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 group-hover:gap-2 transition-all">
                    Explore <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </section>

        {/* CTA Section */}
        <section className="text-center space-y-6 py-8">
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Want to see where you fit in these statistics?
          </p>
          <Link
            href="/?scan=1#scan"
            className="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/25"
          >
            <Fingerprint className="h-6 w-6" />
            Scan Your Fingerprint
          </Link>
        </section>
      </div>
    </div>
  );
}
