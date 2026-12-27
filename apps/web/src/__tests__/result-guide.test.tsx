import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GET } from '@/app/index.md/route';
import { HeroSection } from '@/components/home/hero-section';
import { ResultGuide } from '@/components/home/result-guide';
import { ScanFlowProvider } from '@/lib/scan-flow';

function renderGuide() {
  const element = document.createElement('div');
  element.innerHTML = renderToStaticMarkup(
    <ScanFlowProvider>
      <HeroSection />
      <ResultGuide />
    </ScanFlowProvider>
  );
  return element;
}

describe('Reading a result before JavaScript runs', () => {
  it('explains repeat observations and unknowns in HTML and Markdown', async () => {
    const response = GET();
    expect(response.headers.get('Content-Type')).toContain('text/markdown');
    for (const text of [renderGuide().textContent, await response.text()]) {
      expect(text).toContain('zero other scans');
      expect(text).toContain('3 other scans');
      expect(text).toContain('1 in 500');
      expect(text).toContain('Zero contradictions can still include skipped checks');
      expect(text).toContain('An assistant cannot scan your browser');
      expect(text).not.toContain('Where you sit on the bell curve');
    }
  });

  it('offers public examples and privacy information without starting a scan', () => {
    const page = renderGuide();
    expect(
      page.querySelector('button[aria-label="Scan my fingerprint"]')?.hasAttribute('disabled')
    ).toBe(true);
    for (const href of ['#read-results', '#check-guide', '/index.md', '/legal/privacy/']) {
      expect(page.querySelector(`a[href="${href}"]`)).toBeTruthy();
      if (href.startsWith('#')) expect(page.querySelector(href)).toBeTruthy();
    }
    expect(page.textContent).toContain('up to 90 days');
  });
});
