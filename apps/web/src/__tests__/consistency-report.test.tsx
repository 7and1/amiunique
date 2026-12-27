import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AnalysisResult, ConsistencyReport as ConsistencyReportData } from '@amiunique/core';
import { ConsistencyReport } from '@/components/scan/consistency-report';
import { VerdictCard } from '@/components/scan/verdict-card';
import { resultFixture } from '../../tests/fixtures/analysis-result';

const cleanLies: AnalysisResult['lies'] = {
  os_mismatch: false,
  browser_mismatch: false,
  resolution_mismatch: false,
  timezone_mismatch: false,
  webgl_mismatch: false,
  headless: false,
  automation: false,
};

const dualStackReport: ConsistencyReportData = {
  contradiction_count: 0,
  risk_signal_count: 0,
  checks: [
    {
      code: 'webrtc_ip_leak',
      status: 'indeterminate',
      severity: 'none',
      category: 'contradiction',
      state: 'different_address_family',
      title: 'WebRTC address exposure',
      message:
        'The WebRTC candidate and connection use different address families, so no leak is inferred.',
    },
  ],
};

describe('ConsistencyReport', () => {
  it('does not turn missing flags or skipped browser checks into passes', () => {
    const html = renderToStaticMarkup(
      <ConsistencyReport
        report={undefined}
        lies={cleanLies}
        details={{
          lie_timezone_mismatch: false,
          sys_timezone: '',
          sys_tz_offset: 0,
          lie_webgl_mismatch: false,
          hw_webgl_renderer: '',
        }}
      />
    );

    expect(html).not.toContain('Passed');
    expect(html).toContain('Not measured');
    expect(html).toContain('Timezone internals');
    expect(html).toContain('Graphics identity');
    expect(html).not.toContain('No issues found');
  });

  it('keeps a reported zero offset distinct from a missing offset', () => {
    const html = renderToStaticMarkup(
      <ConsistencyReport
        report={dualStackReport}
        lies={cleanLies}
        details={{ lie_timezone_mismatch: false, sys_timezone: 'UTC', sys_tz_offset: 0 }}
      />
    );

    expect(html.match(/No flag/g)).toHaveLength(1);
    expect(html).not.toContain('internally consistent');
  });

  it('explains the compared zones and the first language with a region', () => {
    const report: ConsistencyReportData = {
      contradiction_count: 2,
      risk_signal_count: 0,
      checks: [
        {
          code: 'timezone_geo_mismatch',
          title: 'Timezone consistency',
          message: 'The browser timezone differs from the timezone reported for the connection.',
          status: 'flagged',
          severity: 'warning',
          category: 'contradiction',
        },
        {
          code: 'language_geo_mismatch',
          title: 'Language and location',
          message: 'The browser language region differs from the connection country.',
          status: 'flagged',
          severity: 'advisory',
          category: 'contradiction',
        },
      ],
    };
    const html = renderToStaticMarkup(
      <ConsistencyReport
        report={report}
        lies={cleanLies}
        details={{
          sys_timezone: 'Europe/Paris',
          net_timezone: 'America/New_York',
          sys_language: 'fr',
          sys_languages: ['fr-FR', 'en-US'],
          net_country: 'US',
        }}
      />
    );

    expect(html).toContain('Europe/Paris');
    expect(html).toContain('America/New_York');
    expect(html).toContain('language region is FR');
    expect(html).toContain('connection suggests US');
    expect(html).toContain('VPN');
    expect(html).toContain('Check your');
    expect(html).toContain('Not measured');
  });

  it('keeps one exact match separate from aligned checks and labels the IP score', () => {
    const aligned = resultFixture.consistency.checks.filter(
      check => check.category === 'contradiction' && check.status === 'pass'
    );
    const result = {
      ...resultFixture,
      details: resultFixture.details as Partial<AnalysisResult['details']>,
      consistency: { checks: aligned, contradiction_count: 0, risk_signal_count: 0 },
      result: {
        ...resultFixture.result,
        is_unique: true,
        uniqueness_ratio: 1,
        exact_match_count: 1,
        uniqueness_display: '1 of 15,000',
        tracking_risk: 'high',
        message: 'Your browser fingerprint is UNIQUE in our database! You can be easily tracked.',
      },
    } as AnalysisResult;
    const html = renderToStaticMarkup(
      <>
        <VerdictCard result={result} onScanAgain={() => {}} onOpenHistory={() => {}} />
        <ConsistencyReport
          report={result.consistency}
          lies={result.lies}
          details={result.details}
        />
      </>
    );

    expect(html).not.toContain('You Are Unique');
    expect(html).not.toContain('easily tracked');
    expect(html).toContain('1 of 15,000');
    expect(html).toContain('IP score');
    expect(html).toContain('contradiction');
    expect(html).toContain('0 checks flagged');
    expect(html.match(/Passed/g)).toHaveLength(3);
  });

  it('does not present a dual-stack comparison as a leak', () => {
    const html = renderToStaticMarkup(
      <ConsistencyReport report={dualStackReport} lies={cleanLies} />
    );

    expect(html).toContain('Inconclusive');
    expect(html).toContain('different address families');
    expect(html).not.toContain('VPN leaked');
  });

  it('treats a missing report as unavailable rather than clean', () => {
    const html = renderToStaticMarkup(<ConsistencyReport report={undefined} lies={cleanLies} />);

    expect(html).toContain('Network checks unavailable');
    expect(html).toContain('not treated as a clean result');
  });
});
