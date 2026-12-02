/**
 * Runs the extract_facts edge function until every one of the user's own
 * messages has been read for facts (see supabase/functions/_shared/memory-facts.ts).
 *
 * The function handles a batch of messages per call and reports how many are
 * left. This loop repeats the call and stops as soon as a call makes no
 * progress or reports that it had to stop, so a provider outage cannot turn
 * into an endless loop. A manual run may ask for a few retries of a provider
 * outage (outageRetries): the embedding host times out on about one batch in
 * five (2026-11-28), and without retries a long run ends at the first one. Only one loop runs at a time (the timer and a manual
 * run would otherwise read the same messages twice, and each read is a paid model call).
 *
 * @param {(name: string, body: object, opts: object) => Promise<object>} call  callEdgeFunction
 * @param {{limit?: number}} [options]
 * @param {{maxRuns?: number, log?: Function, outageRetries?: number, pauseMs?: number, sleep?: Function}} [control]
 * @returns {Promise<object>} totals across runs
 */
let inFlight = null;

export function extractFacts(call, options = {}, control = {}) {
  if (inFlight) {
    (control.log || console.log)('🧾 Facts: a run is already going; not starting a second one.');
    return inFlight;
  }
  inFlight = runBackfill(call, options, control).finally(() => { inFlight = null; });
  return inFlight;
}

async function runBackfill(call, options, control) {
  const { log = console.log, outageRetries = 0, pauseMs = 30000 } = control;
  const maxRuns = control.maxRuns ?? 300;
  const sleep = control.sleep || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  let outages = 0;
  const body = {};
  if (typeof options.limit === 'number') body.limit = options.limit;
  // A labels run labels facts already written instead of reading messages
  // (see supabase/functions/_shared/fact-labels.ts). Same loop, same stops.
  if (options.labels === true) body.labels = true;

  const totals = { success: true, runs: 0, processed: 0, with_facts: 0, facts_written: 0, facts_labelled: 0, facts_unknown: 0, failed: 0, remaining: null, stopped: null };
  for (let run = 0; run < maxRuns; run++) {
    let result;
    try {
      result = await call('extract_facts', body, { timeoutMs: 140000 });
    } catch (err) {
      totals.success = false;
      totals.error = err?.message || String(err);
      break;
    }
    if (!result || result.success === false) {
      totals.success = false;
      totals.error = result?.error || 'extract_facts failed';
      break;
    }
    totals.runs++;
    for (const key of ['processed', 'with_facts', 'facts_written', 'facts_labelled', 'facts_unknown', 'failed']) {
      totals[key] += Number(result[key]) || 0;
    }
    totals.remaining = result.remaining == null ? null : Number(result.remaining);
    log(body.labels
      ? `🧾 Labels: run ${totals.runs}: ${result.processed} messages, ${result.facts_labelled} facts labelled, ${result.facts_unknown} unknown, ${totals.remaining ?? '?'} messages left`
      : `🧾 Facts: run ${totals.runs}: ${result.processed} messages, ${result.facts_written} facts, ${result.failed} failed, ${totals.remaining ?? '?'} messages left`);
    if (totals.remaining === 0) break;
    // "time_budget" just means the call ran out of time; anything else is a real stop.
    if (result.stopped === 'provider_unavailable' && outages < outageRetries && run < maxRuns - 1) {
      outages++;
      log(`🧾 Facts: a provider did not answer; trying again in ${Math.round(pauseMs / 1000)} s (${outages} of ${outageRetries} in a row)`);
      await sleep(pauseMs);
      continue;
    }
    if (result.stopped && result.stopped !== 'time_budget') {
      totals.stopped = result.stopped;
      break;
    }
    outages = 0;
    if ((Number(result.processed) || 0) === 0) {
      totals.stopped = 'no_progress';
      break;
    }
    if (run === maxRuns - 1) totals.stopped = 'max_runs';
  }
  return totals;
}
