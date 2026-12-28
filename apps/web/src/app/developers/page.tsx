import {
  Code2,
  Boxes,
  Server,
  Shield,
  Clock,
  BookOpen,
  Lock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export const metadata = {
  title: 'Browser fingerprint API and result fields',
  description:
    'Read aggregate statistics or interpret an existing AmiUnique result. Learn which requests write data and how to handle missing evidence.',
  alternates: { canonical: '/developers/' },
};

const endpoints = [
  {
    method: 'POST',
    path: '/api/analyze',
    description:
      'Writes a scan record. Only submit with the visitor’s permission. Read counts from result and individual checks from consistency.checks. The example shows selected response fields.',
    response: `{
  "success": true,
  "result": {
    "exact_match_count": 1,
    "total_fingerprints": 2000,
    "is_unique": true
  }
}`,
  },
  {
    method: 'POST',
    path: '/api/deletion',
    description:
      'Queues a deletion request. Only the visitor should request deletion using their own hash. A pending receipt does not confirm completion.',
    response: `{
  "success": true,
  "data": {
    "id": "req_bronze_123",
    "status": "pending",
    "created_at": 1701234567890,
    "sla_hours": 24
  }
}`,
  },
  {
    method: 'GET',
    path: '/api/stats',
    description:
      'Aggregate scans only. unique_sessions counts distinct full hashes and unique_devices counts distinct hardware hashes. Neither field counts people.',
    response: `{
  "success": true,
  "data": {
    "total_fingerprints": 1234567,
    "unique_sessions": 892341,
    "unique_devices": 456789,
    "updated_at": 1701234567890
  }
}`,
  },
  {
    method: 'GET',
    path: '/api/stats/browsers?limit=10',
    description: 'Browser distribution with counts and percentages for dashboard visualizations.',
    response: `{
  "success": true,
  "data": {
    "distribution": [
      { "name": "Chrome", "count": 45231, "percentage": "67.2" },
      { "name": "Firefox", "count": 12453, "percentage": "18.5" }
    ],
    "total": 67312
  }
}`,
  },
  {
    method: 'GET',
    path: '/api/stats/daily?days=30',
    description: 'Daily scan counts and distinct hardware hashes.',
    response: `{
  "success": true,
  "data": {
    "trends": [
      { "date": "2024-01-15", "total_visits": 4521, "unique_devices": 3892 }
    ],
    "period_days": 30
  }
}`,
  },
  {
    method: 'GET',
    path: '/api/stats/os?limit=10',
    description: 'Operating system distribution across all analyzed fingerprints.',
    response: `{ "success": true, "data": { "distribution": [] } }`,
  },
  {
    method: 'GET',
    path: '/api/stats/countries?limit=20',
    description: 'Geographic distribution based on visitor location data.',
    response: `{ "success": true, "data": { "distribution": [] } }`,
  },
  {
    method: 'GET',
    path: '/api/stats/screens?limit=15',
    description: 'Screen resolution distribution for viewport analysis.',
    response: `{ "success": true, "data": { "distribution": [] } }`,
  },
  {
    method: 'GET',
    path: '/api/health',
    description: 'Health check endpoint for monitoring and uptime verification.',
    response: `{
  "status": "healthy",
  "timestamp": 1701234567890,
  "latency_ms": 2
}`,
  },
];

const resultSnippet = `// Read an existing response. This function makes no requests.
function otherMatches(report) {
  const count = report?.result?.exact_match_count;
  if (!report?.success || !Number.isSafeInteger(count) || count < 1) {
    return null; // No usable count
  }
  return count - 1;
}`;

const dimensionCategories = [
  {
    name: 'Hardware & Rendering',
    count: 20,
    examples: [
      'Canvas hash',
      'WebGL renderer',
      'Audio fingerprint',
      'GPU vendor',
      'Screen dimensions',
    ],
  },
  {
    name: 'System & OS',
    count: 15,
    examples: ['Platform', 'User-Agent', 'Timezone', 'Installed fonts', 'Intl APIs'],
  },
  {
    name: 'Browser Capabilities',
    count: 15,
    examples: ['Storage APIs', 'Web Workers', 'WASM support', 'Permissions', 'DeviceMemory'],
  },
  {
    name: 'Media Codecs',
    count: 10,
    examples: ['H.264', 'H.265', 'VP8', 'VP9', 'AV1', 'Opus', 'AAC'],
  },
  {
    name: 'Network Edge',
    count: 15,
    examples: ['ASN', 'TLS cipher', 'HTTP protocol', 'IP type', 'Server location'],
  },
  {
    name: 'Behavior & Lies',
    count: 5,
    examples: ['Timezone consistency', 'WebGL spoofing', 'Canvas noise', 'UA mismatch'],
  },
];

export default function DevelopersPage() {
  return (
    <>
      <div className="py-16">
        <div className="container mx-auto max-w-6xl px-4 space-y-16">
          {/* Hero Header */}
          <header className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Code2 className="h-4 w-4" /> Edge-first fingerprint API
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl">
              Developer Documentation
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
              Read aggregate statistics or interpret a result the visitor already has. A remote
              request cannot test someone else’s browser or recover a private scan.
            </p>
          </header>

          <section className="mx-auto max-w-3xl space-y-5 leading-7">
            <h2 className="text-2xl font-semibold">Read a result without sending a scan</h2>
            <p>
              For public counts, use{' '}
              <a
                className="break-all underline"
                href="https://amiunique-api.7and1.workers.dev/api/stats"
              >
                GET /api/stats
              </a>
              . The response includes data.total_fingerprints and data.updated_at in Unix
              milliseconds. Use the total from the original result when explaining a scan.
            </p>
            <p>
              A successful POST to /api/analyze returns result, hashes and details at the top level.
              It can add a record. Never submit a test on behalf of a visitor or log their hashes.
              For an existing response, subtract the current scan from the exact match count.
            </p>
            <pre className="overflow-x-auto rounded-xl bg-slate-950 p-5 text-sm text-slate-100">
              <code>{resultSnippet}</code>
            </pre>
            <p>
              A return value of zero means no other matching scan. A missing value leaves the count
              unknown. For a rate limit (429), wait before retrying a read. On a server error,
              report the result as unavailable. Avoid repeating a submission to recover a missing
              response.
            </p>
            <a className="font-semibold underline" href="/#read-results">
              See the worked example
            </a>
          </section>

          {/* Three-Lock System */}
          <section className="rounded-3xl border border-white/20 bg-white/80 p-8 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500">
                <Lock className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-500 dark:text-amber-400">
                  Architecture
                </p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Three-Lock Hash System
                </h2>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  name: 'Gold Lock',
                  subtitle: 'Hardware fingerprint',
                  description:
                    'Combines rendering, screen, audio and hardware signals. Drivers and browser settings can change the result.',
                  stability: 'Most stable',
                  color: 'from-amber-500 to-yellow-500',
                  border: 'border-amber-500/30',
                },
                {
                  name: 'Silver Lock',
                  subtitle: 'Software fingerprint',
                  description:
                    'Combines browser and platform signals such as fonts, language, time zone and plugins.',
                  stability: 'Stable',
                  color: 'from-slate-400 to-slate-500',
                  border: 'border-slate-400/30',
                },
                {
                  name: 'Bronze Lock',
                  subtitle: 'Full fingerprint',
                  description:
                    'Combines Gold and Silver with the network ASN, edge location and TLS cipher. Exact matches count this full hash.',
                  stability: 'Session-bound',
                  color: 'from-orange-600 to-amber-700',
                  border: 'border-orange-500/30',
                },
              ].map(lock => (
                <div
                  key={lock.name}
                  className={`rounded-2xl border ${lock.border} bg-white/60 p-6 dark:bg-slate-800/60`}
                >
                  <div
                    className={`inline-flex rounded-xl bg-gradient-to-r ${lock.color} px-3 py-1 text-xs font-bold text-white`}
                  >
                    {lock.name}
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                    {lock.subtitle}
                  </p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {lock.description}
                  </p>
                  <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-500">
                    Stability: {lock.stability}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Dimension Categories */}
          <section className="rounded-3xl border border-white/20 bg-white/80 p-8 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-500">
                <Boxes className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-sky-500 dark:text-sky-400">
                  Collectors
                </p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  80+ Fingerprint Dimensions
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {dimensionCategories.map(cat => (
                <div
                  key={cat.name}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                      {cat.count}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cat.examples.map(ex => (
                      <span
                        key={ex}
                        className="rounded-md bg-white px-2 py-1 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* API Reference */}
          <section className="rounded-3xl border border-white/20 bg-white/80 p-8 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500">
                  <Server className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-500 dark:text-emerald-400">
                    Reference
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    API Endpoints
                  </h2>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 dark:border-slate-700 dark:bg-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">Base URL</p>
                <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                  https://amiunique-api.7and1.workers.dev
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {endpoints.map(endpoint => (
                <details
                  key={endpoint.path}
                  className="group rounded-2xl border border-slate-100 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                >
                  <summary className="flex cursor-pointer items-center justify-between p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                          endpoint.method === 'POST'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                            : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-400'
                        }`}
                      >
                        {endpoint.method}
                      </span>
                      <span className="font-mono text-sm text-slate-900 dark:text-white">
                        {endpoint.path}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-90" />
                  </summary>
                  <div className="border-t border-slate-100 p-4 dark:border-slate-700">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {endpoint.description}
                    </p>
                    <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Example response fields
                    </p>
                    <pre className="mt-2 rounded-xl bg-slate-900 p-4 text-xs text-slate-100 overflow-x-auto">
                      <code>{endpoint.response}</code>
                    </pre>
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* SDK Info Cards */}
          <section className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: 'TypeScript Support',
                description:
                  'Full type definitions included. Types mirror packages/core/src/types.ts for end-to-end type safety.',
                icon: BookOpen,
                color: 'from-indigo-500 to-purple-500',
              },
              {
                title: 'Hash Stability',
                description:
                  'Updates, browser settings and network changes can alter the hash. A match alone cannot establish identity.',
                icon: Shield,
                color: 'from-emerald-500 to-teal-500',
              },
            ].map(card => (
              <div
                key={card.title}
                className="rounded-3xl border border-white/20 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80"
              >
                <div
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${card.color}`}
                >
                  <card.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {card.description}
                </p>
              </div>
            ))}
          </section>

          {/* Rate Limits */}
          <section className="rounded-3xl border border-white/20 bg-white/80 p-8 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-rose-500 dark:text-rose-400">
                  Limits
                </p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Rate Limiting</h2>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="py-3 px-4 font-semibold text-slate-600 dark:text-slate-400">
                      Endpoint
                    </th>
                    <th className="py-3 px-4 font-semibold text-slate-600 dark:text-slate-400">
                      Limit
                    </th>
                    <th className="py-3 px-4 font-semibold text-slate-600 dark:text-slate-400">
                      Window
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { endpoint: '/api/analyze', limit: '10 requests', window: '60 seconds' },
                    { endpoint: '/api/stats/*', limit: '60 requests', window: '60 seconds' },
                    { endpoint: '/api/health', limit: '120 requests', window: '60 seconds' },
                  ].map(row => (
                    <tr
                      key={row.endpoint}
                      className="border-b border-slate-100 dark:border-slate-800"
                    >
                      <td className="py-3 px-4 font-mono text-slate-900 dark:text-white">
                        {row.endpoint}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{row.limit}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{row.window}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Rate limits are per-IP and enforced at the edge. Exceeding limits returns{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">
                429 Too Many Requests
              </code>
              .
            </p>
          </section>

          {/* CTA */}
          <section className="rounded-3xl border border-white/20 bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-center shadow-lg">
            <h2 className="text-2xl font-bold text-white">Review the data policy</h2>
            <p className="mt-2 text-slate-300">
              Check which signals are sent, how long records are kept and how visitors can request
              deletion.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <a
                href="/legal/privacy/"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-semibold text-slate-900 shadow-lg transition-all hover:shadow-xl"
              >
                Privacy policy
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/7and1/amiunique"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
              >
                <Code2 className="h-4 w-4" />
                View on GitHub
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
              {['Open source', 'Privacy-first', '90-day retention'].map(item => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {item}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
