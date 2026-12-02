# supabase/functions/claim_user_data/index.ts

**Lines:** 160 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** auth-tokens, entry-point, rls, supabase, typescript

## Purpose
Supabase Edge Function: claim_user_data Migrates data from an old anonymous userId to the authenticated user's ID. Requires a valid JWT — the new userId is extracted from the token. Body: { oldUserId: string } The new userId comes from the JWT (not the body). Updates user_id across: messages, chat_t

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/headers.ts` (local): securityHeaders
