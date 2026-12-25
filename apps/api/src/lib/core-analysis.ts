/**
 * Client for the analysis service.
 * Runs after the visitor's response has been built, so it can neither change nor delay it.
 */

import type { CFRequest, Env } from '../types/env.js';
import { handleAnalyze } from '../vendor/worker.mjs';

const MAX_CORE_SIGNALS_BYTES = 32 * 1024;
/**
 * Runs in the background, so it can wait. Giving up early risks a stored copy whose
 * reference never reaches us, which a deletion request could then not find.
 */
const ANALYZE_TIMEOUT_MS = 10_000;
const DELETE_BATCH_SIZE = 100;
const DELETE_TIMEOUT_MS = 10_000;
const CORE_REF_PATTERN = /^bronze\.h1:[0-9a-f]{64}$/;

export interface CoreSignals {
  schema: string;
  signals: Record<string, unknown>;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Take only `schema` and `signals` from the untrusted body; anything else is ignored. */
export function readCoreSignals(rawBody: unknown): CoreSignals | null {
  const core = isPlainObject(rawBody) ? rawBody.core_signals : undefined;
  if (!isPlainObject(core)) return null;
  const { schema, signals } = core;
  if (typeof schema !== 'string' || !isPlainObject(signals)) return null;
  if (new TextEncoder().encode(JSON.stringify(core)).byteLength > MAX_CORE_SIGNALS_BYTES) {
    return null;
  }
  return { schema, signals };
}

/** Delete stored observations by reference. Throws unless every batch succeeded. */
export async function deleteCoreObservations(env: Env, refs: string[]): Promise<void> {
  if (refs.length === 0) return;
  if (!env.PRIVATE_ORIGIN || !env.CONSUMER_KEY) {
    throw new Error('Analysis service is not configured');
  }
  const url = `${env.PRIVATE_ORIGIN.replace(/\/+$/, '')}/v1/observations/delete`;
  for (let i = 0; i < refs.length; i += DELETE_BATCH_SIZE) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': env.CONSUMER_KEY },
      body: JSON.stringify({ refs: refs.slice(i, i + DELETE_BATCH_SIZE) }),
      signal: AbortSignal.timeout(DELETE_TIMEOUT_MS),
    }).catch(() => null);
    if (!response?.ok) {
      throw new Error(`Analysis service deletion failed (${response?.status ?? 'unreachable'})`);
    }
  }
}

/** Remember which stored observation belongs to a visit, so a deletion request can reach it. */
async function saveCoreRef(db: D1Database, visitId: string, ref: string): Promise<boolean> {
  try {
    const result = await db
      .prepare(`UPDATE visits SET raw_json = json_set(raw_json, '$.core_ref', ?) WHERE id = ?`)
      .bind(ref, visitId)
      .run();
    // Zero changes: the visit was deleted while the analysis was running.
    return result.success && result.meta?.changes !== 0;
  } catch {
    return false;
  }
}

export async function runCoreAnalysis(input: {
  env: Env;
  request: CFRequest;
  visitId: string;
  core: CoreSignals;
  /** Undefined when the browser did not run the WebRTC probe. */
  webrtcCandidates?: string[];
  contradictionCount: number;
}): Promise<void> {
  const { env, request, visitId, core, webrtcCandidates, contradictionCount } = input;
  const startedAt = Date.now();
  try {
    const payload = { ...core, webrtc_candidates: webrtcCandidates };
    const response = await handleAnalyze(
      {
        headers: request.headers,
        cf: request.cf,
        body: new Response(JSON.stringify(payload)).body,
      },
      env,
      { timeoutMs: ANALYZE_TIMEOUT_MS }
    );
    const result = await response.json<{
      core_status?: string;
      verdict?: string;
      trust_score?: number | null;
      stored?: boolean;
      hashes?: { bronze?: string } | null;
    }>();

    // Two scorers run side by side; these lines are what compares them.
    console.log(
      `[core-analysis] status=${result.core_status ?? `http_${response.status}`} verdict=${result.verdict ?? 'none'} trust_score=${result.trust_score ?? 'none'} stored=${result.stored === true} duration_ms=${Date.now() - startedAt} contradictions=${contradictionCount}`
    );

    const ref = result.hashes?.bronze;
    if (result.stored !== true || !ref || !CORE_REF_PATTERN.test(ref)) return;
    if (!(await saveCoreRef(env.DB, visitId, ref))) {
      await deleteCoreObservations(env, [ref]);
      console.warn('[core-analysis] reference not saved; stored copy deleted');
    }
  } catch (err) {
    console.error('[core-analysis] failed:', err instanceof Error ? err.message : 'Unknown error');
  }
}
