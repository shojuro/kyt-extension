# supabase/functions/backfill_emotions/index.ts

**Lines:** 210 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, entry-point, rate-limiting, supabase, typescript

## Purpose
Edge Function: backfill_emotions Backfills valence, arousal, and emotion_keywords for chat_turns that were saved before the emotional dimensions feature. Also refreshes impact_score and intimacy_level with the updated classifier. Pattern follows backfill_gravity/index.ts. Configuration: - BATCH_SIZE

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/memory-classifier.ts` (local): classifyMemory
- `../_shared/headers.ts` (local): securityHeaders
