// Questions whose answer depends on WHEN something was said: "what did I
// first say about ...", "what is the latest ...", "in early November 2025 ...".
//
// Why: a subject the user returns to often has hundreds of facts. The fact
// lane takes the few closest by meaning, and the first or latest statement,
// or the one from the month asked about, is rarely among them (recall set,
// 2026-12-02: time-price-first and time-three-tiers-nov never reached the
// judge). This module reads the time part of the question and picks, from a
// wider pool of facts on the subject, the ones the question's time points at.
//
// Pure module: tests/unit/time-intent.test.js. The pool comes from the
// nearest_memory_facts function; search_memories shows the judge the messages.

import { JUDGE_SUBJECT_LABEL_PASSAGES, JUDGE_SUBJECT_PASSAGES, JUDGE_TIME_PASSAGES } from "./section-judge.ts";
import { isOnSubject, readLabels, subjectsNamedIn } from "./fact-labels.ts";

export { JUDGE_SUBJECT_LABEL_PASSAGES, JUDGE_SUBJECT_PASSAGES, JUDGE_TIME_PASSAGES };

export type TimeOrder = "first" | "latest";

export interface TimeIntent {
    order: TimeOrder | null;
    /** Start and end of the period asked about, in milliseconds, end exclusive. */
    from: number | null;
    to: number | null;
}

/** Facts read from the index for a time question, and how many messages are shown. */
export const TIME_FACT_POOL = 100;
export const TIME_FACT_SIMILARITY = 0.5;
/** Facts read by label for a named subject, earliest or newest first (memory_facts_on_subjects). */
export const SUBJECT_FACT_POOL = 40;
/**
 * A fact counts as on the subject when it is this close to the best match.
 * Recall set, 2026-12-02: 0.05 was tried and put back. It dropped a newer
 * off-subject message from time-chatgpt-worth-latest (still failing: another
 * off-subject one took its place) but lost the first statement on
 * time-price-first in 2 runs of 2. A similarity cutoff cannot tell "on the
 * subject" apart well enough; see the "single current value" note in
 * docs/recall-roadmap.md. Tune only by the set.
 */
export const SUBJECT_MARGIN = 0.1;
export const TIME_LANE = "time";

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTH_RE = new RegExp(
    `\\b(?:(early|mid|late|the (?:beginning|start|middle|end) of|beginning of|start of|middle of|end of)[\\s-]+)?(${MONTHS.map((m) => `${m}|${m.slice(0, 3)}`).join("|")})\\.?,?\\s+(?:of\\s+)?(20\\d{2})\\b`,
    "i",
);
const YEAR_RE = /\b(?:in|during|back in|from|of)\s+(20\d{2})\b/i;

const FIRST_RE = /\b(?:first|earliest|originally|initially|to begin with)\b/i;
// "last" counts unless it names a period ("last year", "last summer").
const LATEST_RE = /\b(?:latest|most recent(?:ly)?|newest|last(?!\s+(?:year|month|week|night|summer|winter|spring|fall|autumn|time I (?:was|went))))\b/i;

const DAY = 24 * 60 * 60 * 1000;

/** The time part of a question, or null when it has none. */
export function timeIntent(query: unknown): TimeIntent | null {
    const text = typeof query === "string" ? query : "";
    if (!text.trim()) return null;

    let from: number | null = null;
    let to: number | null = null;
    const month = text.match(MONTH_RE);
    if (month) {
        const part = (month[1] ?? "").toLowerCase();
        const index = MONTHS.findIndex((m) => m.startsWith(month[2].toLowerCase().slice(0, 3)));
        const year = Number(month[3]);
        const start = Date.UTC(year, index, 1);
        const end = Date.UTC(year, index + 1, 1);
        // The parts overlap on purpose: "early" and "the end of" are loose words.
        if (/early|beginning|start/.test(part)) { from = start; to = start + 12 * DAY; }
        else if (/mid/.test(part)) { from = start + 8 * DAY; to = start + 22 * DAY; }
        else if (/late|end/.test(part)) { from = start + 18 * DAY; to = end; }
        else { from = start; to = end; }
    } else {
        const year = text.match(YEAR_RE);
        if (year) {
            from = Date.UTC(Number(year[1]), 0, 1);
            to = Date.UTC(Number(year[1]) + 1, 0, 1);
        }
    }

    const order: TimeOrder | null = FIRST_RE.test(text) ? "first" : LATEST_RE.test(text) ? "latest" : null;
    if (!order && from === null) return null;
    return { order, from, to };
}

/** A fact from the pool, without its message's text. */
export interface PoolFact {
    id: string;
    turn_id: string;
    fact: string;
    similarity?: number;
    said_at?: string | null;
    /** Same for copies of one message (a re-import stores the text again, later). */
    content_key?: string | null;
    /** Subject, kind and source as stored (see fact-labels.ts); absent on facts not labelled yet. */
    labels?: unknown;
}

export interface TimedTurn {
    turn_id: string;
    fact: string;
    similarity: number;
    said_at: string;
}

const timeOf = (value: unknown): number => {
    const ms = typeof value === "string" ? Date.parse(value) : NaN;
    return Number.isFinite(ms) ? ms : NaN;
};

/** The subjects a question names, out of those the pool's facts are labelled with (for the search log too). */
export function namedSubjects(question: unknown, pool: PoolFact[] | null | undefined): string[] {
    return subjectsNamedIn(question, (pool ?? []).map((f) => readLabels(f?.labels)));
}

/**
 * The messages a time question points at, best first: one per message, a
 * message and its copies counted once and dated by the earliest copy.
 *
 * - a period: only facts said in it;
 * - "first" / "latest": the facts on the subject (near the best match),
 *   earliest or newest first;
 * - a period alone: the closest by meaning within it.
 *
 * With the question given, labelled facts are narrowed first (fact-labels.ts):
 * what someone else said is left out, and for "first" / "latest" so is a fact
 * that is not about a subject the question names. A fact without labels is
 * kept, and a label that would leave nothing is not applied, so labelling can
 * only narrow what the similarity margin already allowed.
 */
export function selectTimedTurns(
    pool: PoolFact[] | null | undefined,
    intent: TimeIntent | null,
    max = JUDGE_TIME_PASSAGES,
    options: { question?: unknown } = {},
): TimedTurn[] {
    if (!intent) return [];
    let usable = (pool ?? []).filter((f) =>
        f && typeof f.turn_id === "string" && typeof f.fact === "string" && f.fact.trim() && Number.isFinite(timeOf(f.said_at)));
    if (usable.length === 0) return [];

    if (options.question) {
        const labelled = usable.map((f) => ({ f, labels: readLabels(f.labels) }));
        const narrow = (keep: (entry: typeof labelled[number]) => boolean) => {
            const kept = labelled.filter((entry) => usable.includes(entry.f) && keep(entry)).map((entry) => entry.f);
            if (kept.length > 0) usable = kept;
        };
        narrow(({ labels }) => labels?.source !== "quoted");
        if (intent.order) {
            const named = namedSubjects(options.question, usable);
            if (named.length > 0) narrow(({ f, labels }) => isOnSubject(labels, named, f.fact));
        }
    }

    // One entry per message, copies folded into the earliest one.
    const byMessage = new Map<string, TimedTurn & { at: number }>();
    for (const f of usable) {
        const key = typeof f.content_key === "string" && f.content_key ? `k:${f.content_key}` : `t:${f.turn_id}`;
        const at = timeOf(f.said_at);
        const similarity = Number(f.similarity) || 0;
        const seen = byMessage.get(key);
        if (!seen) {
            byMessage.set(key, { turn_id: f.turn_id, fact: f.fact.trim(), similarity, said_at: f.said_at as string, at });
            continue;
        }
        if (at < seen.at) { seen.turn_id = f.turn_id; seen.said_at = f.said_at as string; seen.at = at; }
        if (similarity > seen.similarity) { seen.similarity = similarity; seen.fact = f.fact.trim(); }
    }

    let candidates = [...byMessage.values()];
    if (intent.from !== null && intent.to !== null) {
        candidates = candidates.filter((c) => c.at >= (intent.from as number) && c.at < (intent.to as number));
    }
    if (candidates.length === 0) return [];

    if (intent.order) {
        const best = Math.max(...candidates.map((c) => c.similarity));
        candidates = candidates.filter((c) => c.similarity >= best - SUBJECT_MARGIN);
        candidates.sort((a, b) => (intent.order === "first" ? a.at - b.at : b.at - a.at));
    } else {
        candidates.sort((a, b) => b.similarity - a.similarity);
    }
    return candidates.slice(0, max).map(({ at: _at, ...rest }) => rest);
}

/**
 * The time question's messages, with the earliest (or newest) messages on a
 * named subject added: `subjectFacts` are the facts labelled with a subject
 * the question names, read by label and time, not by closeness of meaning.
 *
 * Why: the pool above holds the 100 closest facts, and the first statement
 * about a thing is often not among them. Recall set, 2026-12-03: the first
 * RunPod message was the 536th closest fact and the earliest of 13 messages
 * labelled RunPod; the first Claude Code message was 65th, outside the margin,
 * and the earliest of 92.
 *
 * Added beside what the margin picked, never in its place: the earliest
 * message that mentions a thing is not always the answer ("what did I first
 * plan to do with X"). A few are added; all are shown in time order.
 */
export function addSubjectTurns(
    picked: TimedTurn[] | null | undefined,
    subjectFacts: PoolFact[] | null | undefined,
    intent: TimeIntent | null,
    max = JUDGE_SUBJECT_PASSAGES,
): TimedTurn[] {
    const base = picked ?? [];
    if (!intent?.order || !Array.isArray(subjectFacts) || subjectFacts.length === 0) return base;
    const order = intent.order;

    const byMessage = new Map<string, TimedTurn & { at: number }>();
    for (const f of subjectFacts) {
        if (!f || typeof f.turn_id !== "string" || typeof f.fact !== "string" || !f.fact.trim()) continue;
        const at = timeOf(f.said_at);
        if (!Number.isFinite(at) || readLabels(f.labels)?.source === "quoted") continue;
        const key = typeof f.content_key === "string" && f.content_key ? `k:${f.content_key}` : `t:${f.turn_id}`;
        const seen = byMessage.get(key);
        if (!seen) byMessage.set(key, { turn_id: f.turn_id, fact: f.fact.trim(), similarity: Number(f.similarity) || 0, said_at: f.said_at as string, at });
        else if (at < seen.at) { seen.turn_id = f.turn_id; seen.fact = f.fact.trim(); seen.said_at = f.said_at as string; seen.at = at; }
    }

    const have = new Set(base.map((t) => t.turn_id));
    const byTime = (a: { at: number }, b: { at: number }) => (order === "first" ? a.at - b.at : b.at - a.at);
    const extra = [...byMessage.values()]
        .filter((c) => !have.has(c.turn_id))
        .filter((c) => intent.from === null || intent.to === null || (c.at >= intent.from && c.at < intent.to))
        .sort(byTime)
        .slice(0, Math.max(0, max));
    if (extra.length === 0) return base;

    return [...base.map((t) => ({ ...t, at: timeOf(t.said_at) })), ...extra]
        .sort(byTime)
        .map(({ at: _at, ...rest }) => rest);
}
