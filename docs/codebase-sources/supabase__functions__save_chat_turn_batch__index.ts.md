# supabase/functions/save_chat_turn_batch/index.ts

**Lines:** 515 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, auth-tokens, deduplication, embeddings, entry-point, openai, rate-limiting, supabase, typescript

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2.39.3` (external): createClient
- `../_shared/huggingface-client.ts` (local): HuggingFaceClient
- `../_shared/entity-extractor.ts` (local): extractEntities, saveEntitiesWithMentions, savePreferences
- `../_shared/memory-classifier.ts` (local): classifyMemory
- `../_shared/context-generator.ts` (local): generateChunkContext
- `../_shared/rate-limit.ts` (local): checkRateLimit, rateLimitResponse
- `../_shared/headers.ts` (local): securityHeaders
- `../_shared/tier-check.ts` (local): getUserTier, getTierLimits, RESURFACE_LIMITS

## Functions

### normalizePlatform(p: string | undefined) [lines 17-20]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### unowned(distinctProjectIds.filter(id) [lines 89-95]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### detectIsQuestion(turn: any) [lines 110-118]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### detectDeflection(turn: any) [lines 122-127]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### sanitizeTimestamp(ts: any) [lines 137-143]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### checkResurfaceLimit(userId: string) [lines 151-170]
**Size:** 20 lines
**Assessment:** ✅ Clean.

### isResurfacedTurn(turn: any) [lines 172-175]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### hasResurfaced(turns.some((t: any) [lines 179-188]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### duplicateCount(results.filter(r) [lines 490-506]
**Size:** 17 lines
**Assessment:** ✅ Clean.

### insertedCount(results.filter(r) [lines 491-506]
**Size:** 16 lines
**Assessment:** ✅ Clean.

### errorCount(results.filter(r) [lines 492-506]
**Size:** 15 lines
**Assessment:** ✅ Clean.
