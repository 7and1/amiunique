import { AlertTriangle, CheckCircle2, CircleHelp, Eye, Info, ShieldCheck } from 'lucide-react';
import type {
  AnalysisResult,
  ConsistencyCheck,
  ConsistencyCheckSeverity,
  ConsistencyCheckStatus,
  ConsistencyReport as ConsistencyReportData,
} from '@amiunique/core';
import { cn } from '@/lib/utils';

type ReportDetails = Partial<AnalysisResult['details']>;

interface ConsistencyReportProps {
  report: ConsistencyReportData | undefined;
  lies: AnalysisResult['lies'];
  details?: ReportDetails;
}

interface DisplayCheck {
  code: string;
  title: string;
  message?: string;
  label?: string;
  status: ConsistencyCheckStatus;
  severity: ConsistencyCheckSeverity;
}

const legacyChecks: Array<{
  code: keyof AnalysisResult['lies'];
  title: string;
  requires?: Array<keyof ReportDetails>;
}> = [
  {
    code: 'os_mismatch',
    title: 'Operating system signals',
    requires: ['sys_user_agent', 'sys_platform'],
  },
  {
    code: 'browser_mismatch',
    title: 'Browser identity',
    requires: ['sys_user_agent'],
  },
  {
    code: 'resolution_mismatch',
    title: 'Screen geometry',
    requires: ['hw_screen_width', 'hw_screen_height'],
  },
  {
    code: 'timezone_mismatch',
    title: 'Timezone internals',
    requires: ['sys_timezone', 'sys_tz_offset'],
  },
  {
    code: 'webgl_mismatch',
    title: 'Graphics identity',
    requires: ['sys_user_agent', 'hw_webgl_renderer', 'hw_webgl_vendor'],
  },
  {
    code: 'headless',
    title: 'Headless browser signals',
  },
  {
    code: 'automation',
    title: 'Automation signals',
  },
];

const statusStyles: Record<
  ConsistencyCheckStatus,
  {
    label: string;
    icon: typeof CheckCircle2;
    iconClass: string;
    badgeClass: string;
    rowClass: string;
  }
> = {
  pass: {
    label: 'Passed',
    icon: CheckCircle2,
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
    rowClass: 'border-slate-200/80 dark:border-slate-700',
  },
  flagged: {
    label: 'Flagged',
    icon: AlertTriangle,
    iconClass: 'text-amber-600 dark:text-amber-400',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    rowClass: 'border-amber-200/90 bg-amber-50/40 dark:border-amber-500/20 dark:bg-amber-500/5',
  },
  unavailable: {
    label: 'Unavailable',
    icon: CircleHelp,
    iconClass: 'text-slate-500 dark:text-slate-400',
    badgeClass:
      'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    rowClass: 'border-slate-200/80 dark:border-slate-700',
  },
  indeterminate: {
    label: 'Inconclusive',
    icon: Info,
    iconClass: 'text-sky-600 dark:text-sky-400',
    badgeClass:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
    rowClass: 'border-sky-200/80 bg-sky-50/30 dark:border-sky-500/20 dark:bg-sky-500/5',
  },
};

const severityLabels: Record<ConsistencyCheckSeverity, string | null> = {
  none: null,
  advisory: 'Advisory',
  warning: 'Warning',
  critical: 'Critical',
};

function toLegacyDisplayChecks(
  lies: AnalysisResult['lies'],
  details: ReportDetails
): DisplayCheck[] {
  return legacyChecks.map(check => {
    // The API defaults omitted flags to false. Only details preserves their presence.
    const reported = typeof details[`lie_${check.code}` as const] === 'boolean';
    const missing = check.requires?.some(key => {
      const value = details[key];
      return value == null || (typeof value === 'string' && !value.trim());
    });
    const flagged = lies[check.code];
    const unavailable = !flagged && (!reported || missing);
    return {
      code: check.code,
      title: check.title,
      label: !unavailable && !flagged ? 'No flag' : undefined,
      message:
        flagged && missing
          ? 'The scan flagged this check without all comparison values.'
          : undefined,
      status: unavailable ? 'unavailable' : flagged ? 'flagged' : 'pass',
      severity: flagged ? 'warning' : 'none',
    };
  });
}

function comparisonMessage(check: ConsistencyCheck, details: ReportDetails) {
  if (check.status !== 'flagged') return check.message;
  if (check.code === 'timezone_geo_mismatch' && details.sys_timezone && details.net_timezone) {
    return (
      `Your browser reports ${details.sys_timezone}. The connection suggests ${details.net_timezone}. ` +
      'Travel or a VPN can explain the difference. Check your device’s time zone and VPN location.'
    );
  }
  if (check.code === 'language_geo_mismatch' && details.net_country) {
    // Match the first region used by the report, including fallback languages.
    for (const locale of [details.sys_language, ...(details.sys_languages ?? [])]) {
      const region = locale
        ?.split(/[-_]/)
        .slice(1)
        .find(part => /^([a-z]{2}|[0-9]{3})$/i.test(part));
      if (region) {
        return (
          `Your language region is ${region.toUpperCase()}. The connection suggests ${details.net_country}. ` +
          'A move can leave these settings unchanged. Check your browser’s preferred languages.'
        );
      }
    }
  }
  return check.message;
}

function CheckRow({ check }: { check: DisplayCheck }) {
  const style = statusStyles[check.status];
  const Icon = style.icon;
  const severityLabel = severityLabels[check.severity];

  return (
    <li className={cn('rounded-xl border p-4', style.rowClass)}>
      <div className="flex items-start gap-3">
        <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', style.iconClass)} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold">{check.title}</h4>
            <span
              className={cn(
                'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium',
                style.badgeClass
              )}
            >
              {check.label || severityLabel || style.label}
            </span>
          </div>
          {check.message && (
            <p className="mt-1 break-words text-sm leading-6 text-muted-foreground">
              {check.message}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export function ConsistencyReport({ report, lies, details = {} }: ConsistencyReportProps) {
  const browserChecks = toLegacyDisplayChecks(lies, details);
  const unmeasured = browserChecks.filter(check => check.status === 'unavailable');
  const reported = browserChecks.filter(check => check.status !== 'unavailable');
  const browserFlagged = browserChecks.filter(check => check.status === 'flagged').length;
  const networkFlagged = report ? report.contradiction_count + report.risk_signal_count : 0;
  const totalFlagged = browserFlagged + networkFlagged;
  const incomplete =
    unmeasured.length > 0 ||
    !report ||
    report.checks.some(check => check.status === 'unavailable' || check.status === 'indeterminate');

  return (
    <section className="frosted-card" aria-labelledby="consistency-heading">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between dark:border-slate-700">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Cross-layer checks
            </p>
            <h2 id="consistency-heading" className="mt-1 text-xl font-semibold">
              Privacy and consistency report
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {totalFlagged === 1 ? '1 check flagged.' : `${totalFlagged} checks flagged.`}{' '}
              {incomplete && 'Some checks could not be completed.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-sm sm:shrink-0">
          <div>
            <span className="block font-mono text-xl font-semibold">
              {report?.contradiction_count ?? '—'}
            </span>
            <span className="text-xs text-muted-foreground">Cross-layer contradictions</span>
          </div>
          <div>
            <span className="block font-mono text-xl font-semibold">
              {report?.risk_signal_count ?? '—'}
            </span>
            <span className="text-xs text-muted-foreground">Network signals</span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Eye className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            Browser self-checks
          </h3>
          {reported.length > 0 && (
            <ul className="mt-3 space-y-3">
              {reported.map(check => (
                <CheckRow key={check.code} check={check} />
              ))}
            </ul>
          )}
          {unmeasured.length > 0 && (
            <div className="mt-3 rounded-xl border p-4">
              <h4 className="text-sm font-semibold">Not measured</h4>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                This report lacks a result or a required value for these checks.
              </p>
              <ul className="mt-2 list-inside list-disc text-sm leading-6">
                {unmeasured.map(check => (
                  <li key={check.code}>{check.title}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            Browser × network checks
          </h3>
          {report ? (
            <ul className="mt-3 space-y-3">
              {report.checks.map(check => (
                <CheckRow
                  key={check.code}
                  check={{ ...check, message: comparisonMessage(check, details) }}
                />
              ))}
            </ul>
          ) : (
            <div className="mt-3 rounded-xl border border-slate-200 p-5 dark:border-slate-700">
              <div className="flex items-start gap-3">
                <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Network checks unavailable</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    This saved result predates cross-layer checks or the required network signals
                    were unavailable. It is not treated as a clean result.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
