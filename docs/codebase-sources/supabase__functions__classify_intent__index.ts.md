# supabase/functions/classify_intent/index.ts

**Lines:** 150 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, crypto, entry-point, rate-limiting, supabase, typescript

## Purpose
supabase/functions/classify_intent/index.ts Intent Classification Layer 2 — LLM Judge for PASSIVE cases Called only when the client-side heuristic classifier (Layer 1) returns PASSIVE — meaning the message has moderate density but no strong retrieval signals. Haiku 4.5 decides: fire the retrieval pi

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/anthropic-client.ts` (local): AnthropicClient, type ClientContext
- `../_shared/utils.ts` (local): Logger
- `../_shared/rate-limit.ts` (local): checkRateLimit, rateLimitResponse
- `../_shared/headers.ts` (local): securityHeaders
- `../_shared/tier-check.ts` (local): getUserTier, getTierLimits
