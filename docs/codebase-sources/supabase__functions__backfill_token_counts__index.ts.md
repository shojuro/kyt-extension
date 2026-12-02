# supabase/functions/backfill_token_counts/index.ts

**Lines:** 129 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, entry-point, rate-limiting, supabase, typescript

## Purpose
Edge Function: backfill_token_counts Counts tokens for existing chat_turns using the Anthropic token counting API. Follows the backfill_entities pattern: batch processing with delay between batches. The token counting API is FREE with separate rate limits (100-8000 RPM by tier). Configuration: - BAT

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/anthropic-client.ts` (local): AnthropicClient
- `../_shared/headers.ts` (local): securityHeaders
