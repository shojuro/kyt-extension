/**
 * The loop that drives extract_facts (src/facts-runner.js). It must
 * finish the backlog and must never spin on a call that makes no progress.
 */
import { describe, it, expect } from 'vitest';
import { extractFacts } from '../../src/facts-runner.js';

const quiet = { log: () => {} };
const run = (r) => ({ success: true, processed: 0, with_facts: 0, facts_written: 0, failed: 0, remaining: 0, stopped: null, ...r });

function fakeCall(replies) {
  const calls = [];
  const call = async (name, body, opts) => {
    calls.push({ name, body, opts });
    const next = replies[Math.min(calls.length - 1, replies.length - 1)];
    if (next instanceof Error) throw next;
    return next;
  };
  return { call, calls };
}

describe('extractFacts', () => {
  it('repeats until nothing is left, through time-budget stops, and adds up the totals', async () => {
    const { call, calls } = fakeCall([
      run({ processed: 20, with_facts: 18, facts_written: 150, remaining: 40, stopped: 'time_budget' }),
      run({ processed: 20, with_facts: 20, facts_written: 170, remaining: 20 }),
      run({ processed: 20, with_facts: 19, facts_written: 160, failed: 1, remaining: 0 }),
    ]);
    const totals = await extractFacts(call, { limit: 20 }, quiet);
    expect(calls).toHaveLength(3);
    expect(calls[0]).toEqual({ name: 'extract_facts', body: { limit: 20 }, opts: { timeoutMs: 140000 } });
    expect(totals).toMatchObject({ success: true, runs: 3, processed: 60, with_facts: 57, facts_written: 480, failed: 1, remaining: 0, stopped: null });
  });

  it('stops when the a provider is down', async () => {
    const { call, calls } = fakeCall([run({ processed: 2, remaining: 900, stopped: 'provider_unavailable' })]);
    const totals = await extractFacts(call, {}, quiet);
    expect(calls).toHaveLength(1);
    expect(totals.stopped).toBe('provider_unavailable');
  });

  it('retries a provider outage when asked, and gives up after that many in a row', async () => {
    const down = run({ processed: 2, remaining: 900, stopped: 'provider_unavailable' });
    const waits = [];
    const control = { ...quiet, outageRetries: 2, pauseMs: 5, sleep: async (ms) => { waits.push(ms); } };
    const a = fakeCall([down, run({ processed: 20, remaining: 0 })]);
    expect(await extractFacts(a.call, {}, control)).toMatchObject({ runs: 2, processed: 22, remaining: 0, stopped: null });
    expect(waits).toEqual([5]);
    const b = fakeCall([down]);
    const totals = await extractFacts(b.call, {}, control);
    expect(b.calls).toHaveLength(3);
    expect(totals.stopped).toBe('provider_unavailable');
  });

  it('stops when a call makes no progress', async () => {
    const { call, calls } = fakeCall([run({ processed: 0, failed: 3, remaining: 12 })]);
    const totals = await extractFacts(call, {}, quiet);
    expect(calls).toHaveLength(1);
    expect(totals.stopped).toBe('no_progress');
  });

  it('stops on an error reply or a thrown error, and never exceeds maxRuns', async () => {
    const a = fakeCall([{ success: false, error: 'boom' }]);
    expect(await extractFacts(a.call, {}, quiet)).toMatchObject({ success: false, error: 'boom' });
    const b = fakeCall([new Error('timeout')]);
    expect(await extractFacts(b.call, {}, quiet)).toMatchObject({ success: false, error: 'timeout' });
    const c = fakeCall([run({ processed: 5, remaining: 99 })]);
    const totals = await extractFacts(c.call, {}, { ...quiet, maxRuns: 4 });
    expect(c.calls).toHaveLength(4);
    expect(totals.stopped).toBe('max_runs');
  });

  it('does not start a second loop while one is running', async () => {
    let release;
    const gate = new Promise((r) => { release = r; });
    const calls = [];
    const call = async () => { calls.push(1); await gate; return run({ processed: 3, remaining: 0 }); };
    const first = extractFacts(call, {}, quiet);
    const second = extractFacts(call, {}, quiet);
    release();
    expect(await second).toEqual(await first);
    expect(calls).toHaveLength(1);
  });
});

describe('extractFacts in labels mode', () => {
  it('asks for a labels run and adds up what was labelled', async () => {
    const { call, calls } = fakeCall([
      run({ processed: 20, facts_labelled: 55, facts_unknown: 2, remaining: 20, stopped: 'time_budget' }),
      run({ processed: 20, facts_labelled: 60, remaining: 0 }),
    ]);
    const totals = await extractFacts(call, { limit: 20, labels: true }, quiet);
    expect(calls[0].body).toEqual({ limit: 20, labels: true });
    expect(totals).toMatchObject({ runs: 2, processed: 40, facts_labelled: 115, facts_unknown: 2, remaining: 0, stopped: null });
  });

  it('does not ask for labels unless told to', async () => {
    const { call, calls } = fakeCall([run({ processed: 1, remaining: 0 })]);
    await extractFacts(call, { labels: 'yes' }, quiet);
    expect(calls[0].body).toEqual({});
  });
});
