/**
 * Embedding provider route: where embedding requests go and how the reply is
 * turned into stored vectors. Pure module (no Deno or network imports) so the
 * unit tests can load it.
 *
 * Provider history:
 * - Until 2026-11-13: Scaleway through the Hugging Face router. Hugging Face
 *   then refused it with HTTP 402 "Pay-as-you go is not enabled for provider
 *   scaleway yet".
 * - Since 2026-11-13: DeepInfra through the same router, same model. Vectors
 *   were checked against stored ones (cosine 0.998+), so old and new rows
 *   stay comparable.
 * - 2026-11-13 17:21 UTC: DeepInfra answered 429 "Model busy" and the router
 *   paused it (503). Scaleway (now billed through the account's own Scaleway
 *   key in the Hugging Face settings) is the second leg: same model, tried
 *   whenever DeepInfra fails.
 * - By 2026-11-28 the router refused the Scaleway route for good (400 "Direct
 *   requests to /scaleway are no longer supported"), and the Hub listed
 *   DeepInfra as the only host of this model (checked 2026-11-30). Worse, the
 *   400 was read as "do not retry", so one DeepInfra timeout failed the whole
 *   request: about one batch in five, and every search for three minutes on
 *   2026-11-30. Scaleway is removed; a timeout is retried. A second host needs
 *   a provider outside the router (its own key); the list below takes one.
 * - 2026-12-01: Scaleway's own API (api.scaleway.ai, key in the function
 *   secret SCALEWAY_API_KEY) is the second leg. One sentence embedded on both
 *   hosts: cosine 0.99752 (KYT_DEBUG.compareEmbeddingHosts), so vectors from
 *   either stay comparable. Before the right value was in the secret,
 *   Scaleway answered 403 "insufficient permissions"; which mistake it was
 *   (the key's id in place of its secret part, or the secret saved in another
 *   Supabase project) was not established.
 */

import { isNonRetryableError } from "./retry-policy.ts";

/** OpenAI-compatible embeddings endpoint (billed to the Hugging Face account). */
export const EMBEDDING_URL = "https://router.huggingface.co/deepinfra/v1/openai/embeddings";

/** Model id as DeepInfra expects it (the Hugging Face Hub id). */
export const EMBEDDING_MODEL = "Qwen/Qwen3-Embedding-8B";

/** Matryoshka truncation target: 1024d enables HNSW indexing (pgvector caps at 2000d). */
export const TARGET_DIMS = 1024;

export interface EmbeddingProvider {
    name: string;
    url: string;
    /** Model id as this provider expects it. */
    model: string;
    /** This provider's own key; without one the caller's Hugging Face key is sent. */
    apiKey?: string;
}

/** Tried in order. Every entry must serve Qwen3-Embedding-8B, so that vectors stay interchangeable. */
export const EMBEDDING_PROVIDERS: EmbeddingProvider[] = [
    { name: "deepinfra", url: EMBEDDING_URL, model: EMBEDDING_MODEL },
];

/** Scaleway's own API (not through the Hugging Face router): same model, own key and bill. */
export const SCALEWAY_EMBEDDING_URL = "https://api.scaleway.ai/v1/embeddings";
export const SCALEWAY_EMBEDDING_MODEL = "qwen3-embedding-8b";

/**
 * The providers to try, in order. Scaleway is the second leg only when its
 * key is configured (function secret SCALEWAY_API_KEY), so a missing key
 * never adds a request that is bound to fail.
 */
export function embeddingProviders(scalewayKey?: string | null, scalewayProjectId?: string | null): EmbeddingProvider[] {
    const key = typeof scalewayKey === "string" ? scalewayKey.trim() : "";
    if (!key) return EMBEDDING_PROVIDERS;
    return [
        ...EMBEDDING_PROVIDERS,
        { name: "scaleway", url: scalewayEmbeddingUrl(scalewayProjectId), model: SCALEWAY_EMBEDDING_MODEL, apiKey: key },
    ];
}

/**
 * Scaleway's address. A key whose permission covers one named project is
 * refused (403 "insufficient permissions", 2026-12-01) on the plain address,
 * which means the account's default project; such a key needs the project's
 * id in the path (function secret SCALEWAY_PROJECT_ID). Anything that is not
 * a project id is ignored, so the secret cannot redirect the request.
 */
export function scalewayEmbeddingUrl(projectId?: string | null): string {
    const id = typeof projectId === "string" ? projectId.trim().toLowerCase() : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) return SCALEWAY_EMBEDDING_URL;
    return `https://api.scaleway.ai/${id}/v1/embeddings`;
}

/**
 * Only the named provider, for checking that a host answers and that its
 * vectors match the other's. Throws when that host is not configured.
 */
export function onlyProvider(providers: EmbeddingProvider[], name: unknown): EmbeddingProvider[] {
    if (name == null || name === "") return providers;
    const chosen = providers.filter((p) => p.name === name);
    if (chosen.length === 0) throw new Error(`Embedding host "${String(name).slice(0, 40)}" is not configured`);
    return chosen;
}

/** Give up on one provider after this long and move to the next. */
export const PROVIDER_TIMEOUT_MS = 10000;

export function buildEmbeddingRequest(input: string | string[]): {
    url: string;
    body: { input: string | string[]; model: string };
} {
    return { url: EMBEDDING_URL, body: { input, model: EMBEDDING_MODEL } };
}

/**
 * Matryoshka truncation + L2 normalization.
 * Qwen3-Embedding-8B natively supports MRL: the first N dimensions of the
 * full 4096-dim vector form a valid lower-dimensional embedding.
 * Re-normalizing after truncation is required for cosine similarity.
 */
export function truncateAndNormalize(embedding: number[], dims: number): number[] {
    const truncated = embedding.slice(0, dims);
    const norm = Math.sqrt(truncated.reduce((sum, val) => sum + val * val, 0));
    if (norm === 0) return truncated;
    return truncated.map((val) => val / norm);
}

/**
 * Turn an OpenAI-style embeddings reply into stored vectors, in input order.
 * Throws when the reply has no data or a vector is shorter than TARGET_DIMS,
 * so a provider change can never write vectors of the wrong size.
 */
export function parseEmbeddingResponse(data: any): number[][] {
    if (!data || !Array.isArray(data.data)) {
        throw new Error("HF Embedding API returned an unexpected response (no data array)");
    }
    const sorted = [...data.data].sort((a: any, b: any) => (a.index ?? 0) - (b.index ?? 0));
    return sorted.map((item: any) => {
        const embedding = item?.embedding;
        if (!Array.isArray(embedding) || embedding.length < TARGET_DIMS) {
            const got = Array.isArray(embedding) ? embedding.length : typeof embedding;
            throw new Error(
                `HF Embedding API returned an unexpected response (vector of ${got}, need at least ${TARGET_DIMS} dims)`
            );
        }
        return truncateAndNormalize(embedding, TARGET_DIMS);
    });
}

/**
 * Embed `input` with the first provider that returns usable vectors.
 * `send` posts one request and returns the parsed JSON reply, or throws
 * "... API Error: NNN - ..." on a non-2xx status.
 *
 * When every provider fails the error lists all failures, a retryable one
 * first, and carries `retryable`: one provider's permanent refusal must not
 * stop retries another could answer.
 */
export async function embedWithFallback(
    input: string | string[],
    send: (provider: EmbeddingProvider, body: { input: string | string[]; model: string }) => Promise<unknown>,
    providers: EmbeddingProvider[] = EMBEDDING_PROVIDERS,
): Promise<number[][]> {
    const failures: string[] = [];
    for (const provider of providers) {
        try {
            const data = await send(provider, { input, model: provider.model });
            const vectors = parseEmbeddingResponse(data);
            if (failures.length > 0) {
                console.warn(`Embedding served by fallback provider ${provider.name} after: ${failures.join(" | ")}`);
            }
            return vectors;
        } catch (e) {
            failures.push(`[${provider.name}] ${(e as Error)?.message ?? String(e)}`);
        }
    }
    const retryable = failures.filter((m) => !isNonRetryableError(m));
    const permanent = failures.filter((m) => isNonRetryableError(m));
    const error = new Error([...retryable, ...permanent].join(" | ")) as Error & { retryable?: boolean };
    // Said outright, not left to the message: a timeout carries no status, so
    // the retry policy found the other provider's 400 and gave up (2026-11-30).
    error.retryable = retryable.length > 0;
    throw error;
}
