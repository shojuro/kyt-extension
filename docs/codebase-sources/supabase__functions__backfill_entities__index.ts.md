# supabase/functions/backfill_entities/index.ts

**Lines:** 338 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, embeddings, entry-point, openai, rate-limiting, supabase, typescript

## Purpose
Edge Function: backfill_entities Re-processes existing chat_turns with the updated entity extractor (CONCEPT/ANALOGY/THEME support). Mirrors the backfill_embeddings pattern. Queries chat_turns where entities_extracted = false, runs entity extraction + saveEntitiesWithMentions per row, then marks ent

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/entity-extractor.ts` (local): extractEntities, saveEntitiesWithMentions, savePreferences
- `../_shared/huggingface-client.ts` (local): HuggingFaceClient
- `../_shared/headers.ts` (local): securityHeaders
