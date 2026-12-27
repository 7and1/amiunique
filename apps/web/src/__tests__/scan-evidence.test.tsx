import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AnalysisResult } from '@amiunique/core';
import { DimensionExplorer } from '@/components/scan/dimension-explorer';
import { ContributionPanel } from '@/components/home/contribution-panel';
import { OptOutForm } from '@/components/legal/opt-out-form';
import { FingerprintComparisonPanel } from '@/components/ui/fingerprint-comparison';
import { resultFixture } from '../../tests/fixtures/analysis-result';

function render(element: React.ReactElement) {
  const root = document.createElement('div');
  root.innerHTML = renderToStaticMarkup(element);
  return root;
}

describe('Evidence in a saved result', () => {
  it('omits failed probes from rarity badges and group estimates', () => {
    const details = {
      hw_canvas_hash: 'unsupported',
      hw_webgl_hash: 'error',
      hw_webgl_renderer: '',
      hw_memory: 0,
      hw_cpu_cores: 0,
    } as AnalysisResult['details'];
    const fields = render(<DimensionExplorer details={details} />);
    expect(fields.textContent).not.toContain('Unique');
    expect(fields.textContent).not.toContain('Very Rare');
    expect(fields.textContent?.match(/Not measured/g)).toHaveLength(5);
    const groups = render(<ContributionPanel details={details} />);
    expect(groups.textContent).not.toContain('%');
    expect(groups.textContent).toContain('No measured signals');
  });

  it('keeps measured zeroes and false values but skips unavailable dependent fields', () => {
    const details = {
      hw_touch_points: 0,
      sys_tz_offset: 0,
      cap_cookies: false,
      ch_available: false,
      ch_mobile: false,
      rtc_available: false,
      rtc_media_device_count: 0,
    } as AnalysisResult['details'];
    const fields = render(<DimensionExplorer details={details} />);
    expect(fields.textContent?.match(/Not measured/g)).toHaveLength(2);
    expect(fields.querySelector('#dimension-group-hardware')?.textContent).toContain('0');
    expect(fields.querySelector('#dimension-group-system')?.textContent).toContain('0');
    expect(fields.querySelector('#dimension-group-capabilities')?.textContent).toContain('No');
  });

  it('does not infer a first visit from the absence of a different local result', () => {
    const current = {
      ...resultFixture,
      details: resultFixture.details as Partial<AnalysisResult['details']>,
    } as AnalysisResult;
    const panel = render(<FingerprintComparisonPanel currentResult={current} />);
    expect(panel.textContent).not.toContain('First scan');
    expect(panel.textContent).toContain('local history');
  });

  it('keeps the deletion form inert without JS and describes matching records', () => {
    const form = render(<OptOutForm />);
    expect(form.querySelector('button[type="submit"]')?.matches(':disabled')).toBe(true);
    expect(form.textContent).toContain('all records matching');
    expect(form.textContent).not.toContain('Exact browser session');
    expect(form.querySelector('input[type="text"]')?.hasAttribute('name')).toBe(false);
  });
});
