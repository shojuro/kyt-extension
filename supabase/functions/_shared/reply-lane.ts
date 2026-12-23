// Replies found through the question they answered, to sit beside the
// messages found by meaning. Pure module: tests/unit/reply-lane.test.js. The
// lookup itself is the SQL function replies_to_turns.
//
// Why: recall set, batch 3, 2026-12-23. "How did you explain standard error
// to me?" never showed the judge the reply. The reply is a table of I/O
// streams, 0.22 close to the question (its vector is sound: its neighbours
// are the right messages). The user's own 'What is "stderr"?' was the second
// closest message of all, at 0.65, and the reply is the next message in that
// conversation. A short question says what was asked; its answer is one
// message further on, in words the new question need not share.

import type { SectionHit } from "./turn-sections.ts";
import { JUDGE_REPLY_PASSAGES, TURN_KIND, type TurnCandidate } from "./section-judge.ts";
import { isRecallAttempt } from "./recall-attempts.ts";

/** A user message shorter than this is a prompt whose reply is worth showing (the length under which a bare question is dropped). */
export const SHORT_PROMPT_CHARS = 120;
/** Short prompts whose replies are looked up, at most. */
export const REPLY_PROMPTS = 6;
/** A reply this long after its prompt is not taken as its answer (one hour). Also written in the SQL function. */
export const MAX_REPLY_GAP_MS = 3600000;
/** Marks a passage the reply lane found (logs only). */
export const REPLY_LANE = "reply";
/** Characters of the prompt shown in a passage's label. */
const LABEL_CHARS = SHORT_PROMPT_CHARS;

export interface ShortPrompt {
    id: string;
    content: string;
    vector_similarity: number;
}

/**
 * The user's own short messages among the search's candidates, closest to the
 * new message first. An earlier attempt to recall the same thing is left out:
 * its reply is an assistant looking for the memory, not the memory.
 */
export function shortPrompts(candidates: unknown, query?: unknown, max = REPLY_PROMPTS): ShortPrompt[] {
    if (!Array.isArray(candidates)) return [];
    const out: ShortPrompt[] = [];
    for (const c of candidates as TurnCandidate[]) {
        if (!c || typeof c.id !== "string" || typeof c.content !== "string") continue;
        const content = c.content.trim();
        if (!content || content.length >= SHORT_PROMPT_CHARS) continue;
        const speakers = Array.isArray(c.speakers) ? c.speakers.map(String) : [];
        if (speakers.length !== 1 || speakers[0] !== "user") continue;
        if (isRecallAttempt({ content, speakers }, query)) continue;
        out.push({ id: c.id, content, vector_similarity: Number(c.vector_similarity) || 0 });
    }
    return out.sort((a, b) => b.vector_similarity - a.vector_similarity).slice(0, max);
}

/** A row of replies_to_turns: the reply, and the id of the prompt it follows. */
export interface ReplyRow {
    question_id: string;
    id: string;
    content?: string;
    platform?: string;
    speakers?: string[];
    created_at?: string;
}

/**
 * Replies shaped as whole-message candidates, one per reply, ordered by how
 * close their prompt was to the new message. `asked` carries the prompt.
 */
export function replyTurnCandidates(rows: unknown, prompts: unknown): TurnCandidate[] {
    if (!Array.isArray(rows) || !Array.isArray(prompts)) return [];
    const byId = new Map((prompts as ShortPrompt[]).filter((p) => p && typeof p.id === "string").map((p) => [p.id, p]));
    const seen = new Set<string>();
    const out: TurnCandidate[] = [];
    const placed = (rows as ReplyRow[])
        .filter((r) => r && typeof r.id === "string" && typeof r.content === "string" && r.content.trim() && byId.has(r.question_id))
        .sort((a, b) => byId.get(b.question_id)!.vector_similarity - byId.get(a.question_id)!.vector_similarity);
    for (const r of placed) {
        if (seen.has(r.id)) continue;
        seen.add(r.id);
        const prompt = byId.get(r.question_id)!;
        out.push({
            id: r.id,
            content: r.content as string,
            platform: r.platform ?? "unknown",
            speakers: r.speakers ?? ["assistant"],
            created_at: r.created_at ?? "",
            vector_similarity: prompt.vector_similarity,
            asked: prompt.content,
        });
    }
    return out;
}

/**
 * Replies as passages for the judge, leaving out any message another lane
 * already supplied. The prompt is the passage's label; the passage itself is
 * the reply. The closeness shown is the prompt's.
 */
export function replyPassages(
    candidates: TurnCandidate[],
    alreadyShown: Iterable<string>,
    max = JUDGE_REPLY_PASSAGES,
): SectionHit[] {
    const shown = new Set(alreadyShown);
    const out: SectionHit[] = [];
    for (const c of candidates ?? []) {
        if (!c || typeof c.id !== "string" || typeof c.content !== "string" || !c.content.trim()) continue;
        if (shown.has(c.id)) continue;
        shown.add(c.id);
        out.push({
            id: c.id,
            turn_id: c.id,
            kind: TURN_KIND,
            section_index: 0,
            heading: typeof c.asked === "string" && c.asked ? `Reply to the user's message: "${c.asked.slice(0, LABEL_CHARS)}"` : "",
            content: c.content,
            similarity: Number(c.vector_similarity) || 0,
            platform: c.platform ?? "unknown",
            speakers: c.speakers ?? [],
            created_at: c.created_at ?? "",
            lane: REPLY_LANE,
        } as unknown as SectionHit);
        if (out.length >= max) break;
    }
    return out;
}
