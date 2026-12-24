import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FingerprintData } from '@amiunique/core';
import { withCoreSignals } from '../lib/core-signals';

const fingerprint = { hw_canvas_hash: 'canvas' } as FingerprintData;
const core = { schema: 'signals.v1', signals: { navigator: {} } };

describe('withCoreSignals', () => {
  afterEach(() => vi.useRealTimers());

  it('adds the signals to the submission', async () => {
    expect(await withCoreSignals(fingerprint, Promise.resolve(core))).toEqual({
      ...fingerprint,
      core_signals: core,
    });
  });

  it('sends the scan alone after a failure or 1.5 seconds', async () => {
    expect(await withCoreSignals(fingerprint, Promise.resolve(null))).toBe(fingerprint);

    vi.useFakeTimers();
    const late = withCoreSignals(fingerprint, new Promise(() => {}));
    await vi.advanceTimersByTimeAsync(1500);
    expect(await late).toBe(fingerprint);
  });

  it('never pushes the request over the API body limit', async () => {
    const big = { ...core, signals: { pad: 'x'.repeat(33 * 1024) } };
    expect(await withCoreSignals(fingerprint, Promise.resolve(big))).toBe(fingerprint);

    const wide = { ...fingerprint, pad: 'x'.repeat(30 * 1024) } as FingerprintData;
    const half = { ...core, signals: { pad: 'x'.repeat(25 * 1024) } };
    expect(await withCoreSignals(wide, Promise.resolve(half))).toBe(wide);
  });
});
