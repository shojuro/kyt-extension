# supabase/functions/generate_embeddings/index.ts

**Lines:** 85 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, crypto, embeddings, entry-point, rate-limiting, supabase, typescript

## Purpose
supabase/functions/generate_embeddings/index.ts Server-side embedding proxy — keeps HuggingFace API key server-side. Clients send texts, receive 1024d Matryoshka-truncated Qwen3 embeddings. Parameters: - texts (required): string[] — texts to embed (max 50) Returns: { embeddings: number[][] } — one 1

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `../_shared/huggingface-client.ts` (local): HuggingFaceClient
- `../_shared/utils.ts` (local): Logger
- `../_shared/rate-limit.ts` (local): checkRateLimit, rateLimitResponse
- `../_shared/headers.ts` (local): securityHeaders
