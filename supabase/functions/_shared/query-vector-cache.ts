// The embedding of a question, kept per user for a while, so the same
// question is searched with the same vector every time.
//
// Why: the embedding host returns a slightly different vector for the same
// text from one call to the next (recall set, 2026-12-02: over three runs 62
// of 86 questions had shifted similarities, and 37 of 86 showed the judge a
// different list between two runs minutes apart). That moves two or three
// questions between pass and fail with no change to the code, which is as
// large as the changes being measured. It also saves the embedding call when
// a question is asked again.
//
// What is stored: a hash of the question (not its text), the model name, and
// the vector. Rows are per user and readable by the service role only. A row
// older than QUERY_VECTOR_TTL_DAYS is not used.
//
// The cache can only help: any failure to read or write it falls back to
// embedding the question, as before.
//
// Pure module (the store is passed in): tests/unit/query-vector-cache.test.js.

export const QUERY_VECTOR_TTL_DAYS = 30;
export const QUERY_VECTOR_DIMENSIONS = 1024;
/** Questions longer than this are not kept: they are pasted text, not a question that will be asked again. */
export const QUERY_VECTOR_MAX_CHARS = 2000;

export interface QueryVectorStore {
    /** The stored vector for this user and key, or null. May throw. */
    get(userId: string, key: string): Promise<unknown>;
    /** Store the vector. May throw. */
    put(userId: string, key: string, vector: number[]): Promise<void>;
}

/** The question as compared: outer spaces dropped, inner runs of spaces made one. Case and punctuation are kept. */
export function normalizeQuery(query: unknown): string {
    return String(query ?? "").replace(/\s+/g, " ").trim();
}

/** A key for the question under one embedding model: SHA-256, hex. */
export async function queryVectorKey(query: unknown, model: string): Promise<string> {
    const bytes = new TextEncoder().encode(`${model}\n${normalizeQuery(query)}`);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** A stored vector as numbers, or null when it is not a whole vector. The database returns it as text. */
export function readStoredVector(value: unknown, dimensions = QUERY_VECTOR_DIMENSIONS): number[] | null {
    let parsed = value;
    if (typeof value === "string") {
        try {
            parsed = JSON.parse(value);
        } catch {
            return null;
        }
    }
    if (!Array.isArray(parsed) || parsed.length !== dimensions) return null;
    for (const n of parsed) if (typeof n !== "number" || !Number.isFinite(n)) return null;
    return parsed as number[];
}

/**
 * The vector for a question: the stored one when there is one, otherwise a
 * new one from `embed`, which is then stored. `source` says which.
 */
export async function queryVector(
    store: QueryVectorStore | null | undefined,
    userId: string,
    query: unknown,
    model: string,
    embed: () => Promise<number[]>,
): Promise<{ vector: number[]; source: "stored" | "new" }> {
    const text = normalizeQuery(query);
    if (!store || !userId || !text || text.length > QUERY_VECTOR_MAX_CHARS) {
        return { vector: await embed(), source: "new" };
    }
    let key: string;
    try {
        key = await queryVectorKey(text, model);
        const stored = readStoredVector(await store.get(userId, key));
        if (stored) return { vector: stored, source: "stored" };
    } catch {
        return { vector: await embed(), source: "new" };
    }
    const vector = await embed();
    if (readStoredVector(vector)) {
        try {
            await store.put(userId, key, vector);
        } catch {
            // not stored: the next call embeds again
        }
    }
    return { vector, source: "new" };
}
