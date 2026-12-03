/**
 * Run a recall test set through the extension's own pipeline: the same
 * classification, search, filtering and cap a real message gets. Runs with
 * the signed-in session, so no service key is needed.
 *
 * The caller supplies the pipeline pieces, which keeps this testable:
 *   classify(text)            -> { intent, confidenceThreshold, reason, scores }
 *   escalate(text, c)         -> classification after the second layer
 *   getContext(text, config)  -> { items: [...] }
 *
 * Tests: tests/unit/recall-eval-runner.test.js.
 */
import { validateSet, scoreQuestion, summarise, compareRuns } from './recall-eval-lib.js';

export const RECALL_LAST_RUN_KEY = 'kyt_recall_last_run';

/** Settings a real message would be searched with, from its classification. */
export function configFor(classification, platform) {
  const config = { platform };
  if (classification?.confidenceThreshold) config.confidenceThreshold = classification.confidenceThreshold;
  const technical = classification?.reason?.startsWith('technical_') || (classification?.scores?.codeSignal >= 0.5);
  if (technical) config.queryType = 'technical';
  return config;
}

/**
 * One search, repeated once when the pipeline reports a failure of its own
 * (a timeout or a swallowed error) instead of an answer. Such a reply carries
 * an empty list, which would otherwise be scored as "search found nothing":
 * a miss for a question with an answer and a pass for one without. Recall
 * set, 2026-12-03: four questions hit the 22 s pipeline limit in the browser
 * while the server had returned the expected message for them.
 */
async function searchOnce(deps, question, config) {
  // diagnostics.searchFailed: a search call threw and was swallowed, so an empty list is not an answer.
  const failure = (d) => d?.error || (d?.diagnostics?.searchFailed === true && !(d?.items?.length > 0) ? 'search call failed' : null);
  let data = await deps.getContext(question, config);
  if (failure(data)) data = await deps.getContext(question, config);
  if (failure(data)) throw new Error(`search did not finish: ${failure(data)}`);
  return data;
}

export async function runRecallSet(set, deps, options = {}) {
  const problems = validateSet(set);
  if (problems.length > 0) return { ok: false, problems };
  const { limit = set.questions.length, platform = 'claude', previous = null, onProgress = () => {}, includeHeld = false, only = null } = options;
  // Questions marked split: "held" are kept unseen while a change is built and
  // run once at the end, so a change is not tuned to the questions that score it.
  // `only` (a list of question ids) repeats a few questions, to tell a real
  // failure from run-to-run variation without running the whole set.
  const wanted = Array.isArray(only) && only.length > 0 ? new Set(only) : null;
  const questions = set.questions.filter((q) => (wanted ? wanted.has(q.id) : includeHeld || q.split !== 'held'));
  const scores = [];
  for (const q of questions.slice(0, limit)) {
    const started = Date.now();
    let row;
    try {
      let classification = deps.classify(q.question);
      if (classification.intent === 'PASSIVE' && deps.escalate) classification = await deps.escalate(q.question, classification);
      if (classification.intent === 'SKIP') {
        row = { ...scoreQuestion(q, [], { skipped: true }), intent: classification.reason };
      } else {
        const data = await searchOnce(deps, q.question, configFor(classification, platform));
        const items = data?.items ?? [];
        row = {
          ...scoreQuestion(q, items),
          intent: classification.reason,
          // What came back, so a miss can be told apart from a neighbouring turn that also answers.
          returned_ids: items.slice(0, 10).map((item) => item?.turn_id || item?.id).filter(Boolean),
        };
      }
    } catch (e) {
      row = { ...scoreQuestion(q, []), error: String(e?.message ?? e).slice(0, 120) };
      row.pass = false;
    }
    row.ms = Date.now() - started;
    scores.push(row);
    onProgress(row);
  }
  const out = { ok: true, ran_at: new Date().toISOString(), label: options.label ?? null, summary: summarise(scores), scores };
  if (previous?.scores) out.against_previous = compareRuns(previous.scores, scores);
  return out;
}
