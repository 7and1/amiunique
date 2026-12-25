/**
 * The analysis service call must stay invisible to the visitor, and every stored
 * copy must stay reachable for a deletion request.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import app from '../src/index.js';
import { handleScheduled } from '../src/scheduled.js';

const ORIGIN = 'https://analysis.example.test';
const KEY = 'test-key';
const REF = `bronze.h1:${'a'.repeat(64)}`;
const CLIENT_IP = '203.0.113.7';
const SUBMISSION_ID = crypto.randomUUID();

const fingerprint = {
  hw_canvas_hash: 'abc123',
  hw_screen_width: 1920,
  hw_screen_height: 1080,
  sys_user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
};
const core = { schema: 'signals.v1', signals: { navigator: { platform: 'Win32' } } };

interface Statement {
  sql: string;
  values: unknown[];
}

function createDB(
  options: { insertChanges?: number; updateChanges?: number; updateThrows?: boolean } = {}
) {
  const ran: Statement[] = [];
  const queue = [{ id: 'req-1', hash_type: 'full', hash_value: 'f00d', retry_count: 0 }];
  const prepare = (sql: string) => {
    const statement: Statement = { sql, values: [] };
    const stmt = {
      bind(...values: unknown[]) {
        statement.values = values;
        return stmt;
      },
      async run() {
        ran.push(statement);
        if (sql.includes('json_set')) {
          if (options.updateThrows) throw new Error('D1 down');
          return { success: true, meta: { changes: options.updateChanges ?? 1 } };
        }
        return { success: true, meta: { changes: options.insertChanges ?? 1 } };
      },
      async first() {
        if (sql.includes('SELECT created_at')) {
          const insert = ran.find(s => s.sql.includes('INTO visits'))!;
          return {
            created_at: 1,
            hardware_hash: insert.values[2],
            software_hash: insert.values[3],
            full_hash: insert.values[4],
          };
        }
        return { exact_count: 1, hardware_count: 1, browser_variant_count: 1, total_count: 1 };
      },
      async all() {
        if (sql.includes('FROM deletion_requests')) return { results: queue };
        if (sql.includes('$.core_ref')) return { results: [{ ref: REF }] };
        return { results: [] };
      },
    };
    return stmt;
  };
  return { prepare, ran };
}

const kv = {
  // A fresh marker keeps the daily retention pass out of the hourly job.
  get: async (key: string) => (key === 'maint:last_success' ? String(Date.now()) : null),
  put: async () => {},
};

const makeEnv = (db: ReturnType<typeof createDB>) => ({
  DB: db,
  RATE_LIMIT_KV: kv,
  ENVIRONMENT: 'test',
  PRIVATE_ORIGIN: ORIGIN,
  CONSUMER_KEY: KEY,
  STORE_OBSERVATIONS: 'true',
});

const serviceReply = {
  verdict: 'clean',
  trust_score: 95,
  stored: true,
  hashes: { bronze: REF },
};
let deletionStatus = 200;
const mockFetch = vi.fn(async (url: string | URL | Request, _init?: RequestInit) =>
  String(url).endsWith('/v1/observations/delete')
    ? new Response('{}', { status: deletionStatus })
    : new Response(JSON.stringify(serviceReply), { status: 200 })
);
const callsTo = (path: string) =>
  mockFetch.mock.calls
    .filter(([url]) => String(url) === ORIGIN + path)
    .map(([, init]) => JSON.parse(String(init!.body)));

async function scan(body: unknown, db = createDB(), env: object = makeEnv(db)) {
  const background: Promise<unknown>[] = [];
  const ctx = {
    waitUntil: (p: Promise<unknown>) => background.push(p),
    passThroughOnException: () => {},
  } as unknown as ExecutionContext;
  const payload = JSON.stringify(body);
  const response = await app.fetch(
    new Request('http://localhost/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': String(payload.length),
        'CF-Connecting-IP': CLIENT_IP,
        'Idempotency-Key': SUBMISSION_ID,
      },
      body: payload,
    }),
    env,
    ctx
  );
  const json = await response.json<{ meta: Record<string, unknown> }>();
  await Promise.all(background);
  const { timestamp: _t, processing_time_ms: _p, ...meta } = json.meta;
  return { status: response.status, visible: { ...json, meta }, db };
}

let logs: string[];

beforeEach(() => {
  deletionStatus = 200;
  mockFetch.mockClear();
  vi.stubGlobal('fetch', mockFetch);
  logs = [];
  for (const level of ['log', 'warn', 'error'] as const) {
    vi.spyOn(console, level).mockImplementation((...args) => void logs.push(args.join(' ')));
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('analysis service call', () => {
  it('leaves the response unchanged and saves only the reference', async () => {
    const before = await scan(fingerprint);
    expect(mockFetch).not.toHaveBeenCalled();

    const after = await scan({ ...fingerprint, core_signals: core });
    expect(after.status).toBe(200);
    expect(after.visible).toEqual(before.visible);
    expect(callsTo('/v1/analyze')).toHaveLength(1);

    const insert = after.db.ran.find(s => s.sql.includes('INTO visits'))!;
    expect(insert.values).not.toContainEqual(expect.stringContaining('core_signals'));
    expect(insert.values).not.toContainEqual(expect.stringContaining('signals.v1'));
    const update = after.db.ran.find(s => s.sql.includes('json_set'))!;
    expect(update.values).toEqual([REF, insert.values[0]]);
    expect(callsTo('/v1/observations/delete')).toHaveLength(0);
  });

  it.each([
    ['a string', 'x'],
    ['an array', [core]],
    ['no signals', { schema: 'signals.v1' }],
    ['signals as an array', { schema: 'signals.v1', signals: [] }],
    ['more than 32 KB', { ...core, signals: { extensions: { pad: 'x'.repeat(33 * 1024) } } }],
  ])('ignores core_signals that is %s', async (_name, bad) => {
    const before = await scan(fingerprint);
    const after = await scan({ ...fingerprint, core_signals: bad });
    expect(after.status).toBe(200);
    expect(after.visible).toEqual(before.visible);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('does not let the client set store, client_ip or edge', async () => {
    const db = createDB();
    await scan(
      {
        ...fingerprint,
        core_signals: { ...core, store: true, client_ip: '198.51.100.1', edge: { ja4: 'fake' } },
      },
      db,
      { ...makeEnv(db), STORE_OBSERVATIONS: undefined }
    );
    const [sent] = callsTo('/v1/analyze');
    expect(sent.store).toBe(false);
    expect(sent.client_ip).toBe(CLIENT_IP);
    expect(sent.edge.ja4).toBeNull();
  });

  it('turns WebRTC addresses into flags', async () => {
    await scan({
      ...fingerprint,
      core_signals: core,
      rtc_available: true,
      rtc_local_ip: '192.168.1.20',
      rtc_public_ip: '198.51.100.9',
    });
    const [sent] = callsTo('/v1/analyze');
    expect(sent.signals.network_leaks).toMatchObject({
      webrtc_probed: true,
      webrtc_has_public_ip: true,
      webrtc_matches_client_ip: false,
    });
    expect(JSON.stringify(sent)).not.toMatch(/192\.168\.1\.20|198\.51\.100\.9/);
  });

  it('does not call the service for a replayed submission', async () => {
    const { status } = await scan(
      { ...fingerprint, core_signals: core },
      createDB({ insertChanges: 0 })
    );
    expect(status).toBe(200);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it.each([
    ['throws', { updateThrows: true }],
    ['finds no visit', { updateChanges: 0 }],
  ])('deletes the stored copy when saving the reference %s', async (_name, options) => {
    const { status } = await scan({ ...fingerprint, core_signals: core }, createDB(options));
    expect(status).toBe(200);
    expect(callsTo('/v1/observations/delete')).toEqual([{ refs: [REF] }]);
  });

  it('waits 10 seconds for the service, so a slow reply still yields its reference', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout');
    await scan({ ...fingerprint, core_signals: core });
    expect(callsTo('/v1/analyze')).toHaveLength(1);
    expect(timeout.mock.calls).toEqual([[10_000]]);
  });

  it('logs scores without identifiers', async () => {
    await scan({ ...fingerprint, core_signals: core });
    const line = logs.find(l => l.startsWith('[core-analysis]'));
    expect(line).toMatch(
      /status=ok verdict=clean trust_score=95 stored=true duration_ms=\d+ contradictions=\d+$/
    );
    expect(logs.join('\n')).not.toMatch(/203\.0\.113\.7|aaaaaaaa|example\.test|test-key/);
  });
});

describe('deletion requests', () => {
  const runHourly = (db: ReturnType<typeof createDB>) =>
    handleScheduled(
      { cron: '0 * * * *', scheduledTime: Date.now() } as ScheduledEvent,
      makeEnv(db) as never,
      {} as ExecutionContext
    );
  const ranSQL = (db: ReturnType<typeof createDB>, text: string) =>
    db.ran.some(s => s.sql.includes(text));

  it('deletes the service copies, then the visits', async () => {
    const db = createDB();
    await runHourly(db);
    expect(callsTo('/v1/observations/delete')).toEqual([{ refs: [REF] }]);
    expect(ranSQL(db, 'DELETE FROM visits')).toBe(true);
    expect(ranSQL(db, "status = 'completed'")).toBe(true);
  });

  it('keeps the request pending and the visits in place when the service fails', async () => {
    deletionStatus = 503;
    const db = createDB();
    await runHourly(db);
    expect(ranSQL(db, 'DELETE FROM visits')).toBe(false);
    expect(ranSQL(db, "status = 'completed'")).toBe(false);
    expect(ranSQL(db, 'retry_count = COALESCE(retry_count, 0) + 1')).toBe(true);
  });
});
