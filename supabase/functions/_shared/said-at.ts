// When a message was said, as opposed to when it was stored.
//
// chat_turns.created_at is the time of storing. For imported history the two
// differ: 6,868 of 23,839 messages were stored more than two days after they
// were said (2026-12-01), 3,326 of them all on one import day. The time of
// saying is in start_timestamp (milliseconds). Everything that shows or
// reasons about a date (the judge's passages, the facts, search results) must
// use the time of saying, or "first", "latest" and "in early 2026" are judged
// against the wrong dates for a third of the history.
//
// Pure module: tests/unit/said-at.test.js.

/** ChatGPT's launch: nothing captured can be older. */
const EARLIEST_MS = Date.UTC(2022, 10, 30);
/** A clock a little ahead is tolerated; anything further is not a real time. */
const FUTURE_SLACK_MS = 24 * 60 * 60 * 1000;

/**
 * The time of saying as an ISO string, or `fallback` when start_timestamp is
 * missing or not a believable time.
 */
export function saidAtIso(startTimestamp: unknown, fallback: string | null = null, now: number = Date.now()): string | null {
    const ms = typeof startTimestamp === "string" ? Number(startTimestamp) : startTimestamp;
    if (typeof ms !== "number" || !Number.isFinite(ms)) return fallback;
    if (ms < EARLIEST_MS || ms > now + FUTURE_SLACK_MS) return fallback;
    return new Date(ms).toISOString();
}

export interface SaidAtRow {
    id: string;
    start_timestamp?: unknown;
}

/** Message id -> time of saying, for the rows that have a believable one. */
export function saidAtByTurn(rows: SaidAtRow[] | null | undefined, now: number = Date.now()): Map<string, string> {
    const out = new Map<string, string>();
    for (const row of rows ?? []) {
        if (!row || typeof row.id !== "string") continue;
        const iso = saidAtIso(row.start_timestamp, null, now);
        if (iso) out.set(row.id, iso);
    }
    return out;
}

/** The message a search item belongs to: a section names its message in turn_id. */
export function turnIdOf(item: { id?: unknown; turn_id?: unknown } | null | undefined): string | null {
    if (!item) return null;
    if (typeof item.turn_id === "string" && item.turn_id) return item.turn_id;
    return typeof item.id === "string" && item.id ? item.id : null;
}

/**
 * Copies of `items` whose created_at is the time of saying. The time of
 * storing is kept as stored_at. Items without a known time are left alone.
 */
export function withSaidAt<T extends { id?: unknown; turn_id?: unknown; created_at?: unknown }>(
    items: T[] | null | undefined,
    saidAt: Map<string, string>,
): T[] {
    return (items ?? []).map((item) => {
        const id = turnIdOf(item);
        const iso = id ? saidAt.get(id) : undefined;
        if (!iso || item.created_at === iso) return item;
        return { ...item, created_at: iso, stored_at: item.created_at ?? null };
    });
}
