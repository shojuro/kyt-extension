# supabase/functions/backfill_preferences/index.ts

**Lines:** 180 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, entry-point, openai, rate-limiting, supabase, typescript

## Purpose
Edge Function: backfill_preferences Re-processes existing chat_turns to extract user preferences into the user_preferences table. Follows the backfill_entities pattern exactly. Queries chat_turns where preferences_extracted IS NULL or FALSE, runs extractEntities() (which now returns preferences too)

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/entity-extractor.ts` (local): extractEntities, savePreferences
- `../_shared/headers.ts` (local): securityHeaders
