# supabase/functions/save_chat_turn/index.ts

**Lines:** 350 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, auth-tokens, crypto, embeddings, entry-point, fetch-api, openai, rate-limiting, rls, supabase, typescript

## Purpose
Supabase Edge Function: save_chat_turn **STATUS: DEPLOYED AND ACTIVE** ✅ This is the production version deployed to Supabase. Purpose: Save conversation turns with automatic memory classification Features: Vector embeddings + gravity score classification (impact + intimacy) + entity extraction Autho

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/memory-classifier.ts` (local): classifyMemory, type ClassificationResult
- `../_shared/entity-extractor.ts` (local): extractEntities, saveEntitiesWithMentions, savePreferences
- `../_shared/huggingface-client.ts` (local): HuggingFaceClient
- `../_shared/anthropic-client.ts` (local): type ClientContext
- `../_shared/rate-limit.ts` (local): checkRateLimit, rateLimitResponse
- `../_shared/headers.ts` (local): securityHeaders
- `../_shared/tier-check.ts` (local): getUserTier, getTierLimits

## Functions

### normalizePlatform(p: string | undefined) [lines 34-37]
**Size:** 4 lines
**Assessment:** ✅ Clean.
