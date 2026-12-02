# supabase/functions/llm_completion/index.ts

**Lines:** 264 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, crypto, entry-point, fetch-api, hyde, openai, rate-limiting, supabase, typescript

## Purpose
supabase/functions/llm_completion/index.ts Generic LLM Completion Edge Function — Multi-Provider Single edge function for all client-side LLM calls. Keeps ALL API keys server-side. Clients send system + user prompts and receive generated text or parsed JSON. Providers: - "anthropic" (default): Claud

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/anthropic-client.ts` (local): AnthropicClient, type ClientContext
- `../_shared/utils.ts` (local): Logger, CostMonitor
- `../_shared/rate-limit.ts` (local): checkRateLimit, rateLimitResponse
- `../_shared/headers.ts` (local): securityHeaders
- `../_shared/tier-check.ts` (local): getUserTier, getTierLimits
