/**
 * Second signal set for the analysis service, sent inside the same analyze request.
 * Optional by design: any failure, delay or oversize sends the scan without it.
 */

import type { FingerprintData } from '@amiunique/core';

/** Extra wait after the main collector finishes. */
const CORE_GRACE_MS = 1500;
/** The API ignores larger signal sets and rejects bodies over 50 KB. */
const MAX_CORE_BYTES = 32 * 1024;
const MAX_BODY_BYTES = 49 * 1024;

export interface CoreSignals {
  schema: string;
  signals: object;
}

export type ScanSubmission = FingerprintData & { core_signals?: CoreSignals };

/** Never rejects. */
export async function collectCoreSignals(): Promise<CoreSignals | null> {
  try {
    const { collectSignals } = await import('@/vendor/browser-signals/index.js');
    const { schema, signals } = await collectSignals({ probeWebRTC: false });
    return { schema, signals };
  } catch {
    return null;
  }
}

const byteLength = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).byteLength;

export async function withCoreSignals(
  fingerprint: FingerprintData,
  pending: Promise<CoreSignals | null>
): Promise<ScanSubmission> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const core = await Promise.race([
    pending,
    new Promise<null>(resolve => {
      timer = setTimeout(() => resolve(null), CORE_GRACE_MS);
    }),
  ]);
  clearTimeout(timer);
  if (!core) return fingerprint;

  const submission = { ...fingerprint, core_signals: core };
  return byteLength(core) <= MAX_CORE_BYTES && byteLength(submission) <= MAX_BODY_BYTES
    ? submission
    : fingerprint;
}
