# supabase/functions/backfill_gravity/index.ts

**Lines:** 233 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, auth-tokens, embeddings, entry-point, openai, rate-limiting, rls, supabase, typescript

## Purpose
Edge Function: backfill_gravity Backfills impact_score, intimacy_level, and topics for chat_turns that were imported with skip_ai_processing=true (gravity scoring inputs). Uses classifyMemory() (Haiku 4.5) for impact_score + intimacy_level, and inline keyword extraction for topics. Configuration: - 

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/memory-classifier.ts` (local): classifyMemory
- `../_shared/headers.ts` (local): securityHeaders

## Functions

### extractTopics(content: string) [lines 44-56]
Extract topics from content using keyword matching.
**Size:** 13 lines
**Assessment:** ✅ Clean.
