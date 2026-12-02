# supabase/functions/search_memories/index.ts

**Lines:** 185 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, auth-tokens, crypto, embeddings, entry-point, hyde, mmr, rate-limiting, rls, rrf, supabase, typescript

## Purpose
supabase/functions/search_memories/index.ts Memory Search API with Hybrid HyDE support Parameters: - query (required): Search query string - userId (required): User ID for RLS - useHyde (optional): Enable HyDE generation (default: true) - hydeWeight (optional): Weight for HyDE results in RRF merge (

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/get_relevant_memories.ts` (local): getRelevantMemories, getRecentByPlatform, SearchOptions
- `../_shared/utils.ts` (local): Logger
- `../_shared/rate-limit.ts` (local): checkRateLimit, rateLimitResponse
- `../_shared/headers.ts` (local): securityHeaders
- `../_shared/tier-check.ts` (local): getUserTier, getTierLimits
