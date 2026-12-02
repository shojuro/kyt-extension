# supabase/functions/import_conversation_batch/index.ts

**Lines:** 1111 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, embeddings, entry-point, hyde, openai, rate-limiting, supabase, typescript

## Purpose
Import Conversation Batch - Edge Function Processes historical conversation imports with: - 90-day window filtering - Conversation chunking (5-turn windows, 2-turn overlap) - Batched AI processing (HyDE + embeddings) - Auto-resume capability - Day 4 @see CLAUDE.md - Anti-Theater Rules (this is REAL 

## Dependencies
- `https://esm.sh/@supabase/supabase-js@2.39.3` (external): createClient
- `../_shared/conversation-chunker.ts` (local): messagesToTurnChunks, type RawMessage, type TurnChunk
- `../_shared/hyde-generator.ts` (local): generateHypotheticalDocument
- `../_shared/huggingface-client.ts` (local): HuggingFaceClient
- `../_shared/memory-classifier.ts` (local): classifyMemory
- `../_shared/rate-limit.ts` (local): checkRateLimit, rateLimitResponse
- `../_shared/headers.ts` (local): securityHeaders
- `../_shared/tier-check.ts` (local): getUserTier, getTierLimits

## Functions

### sleep(ms: number) [lines 52-54]
Rate limit uses tier-aware importsPerDay from tier-check.ts (applied per-min for simplicity)
**Size:** 3 lines
**Assessment:** ✅ Clean.

### filterTo90Days(messages: RawMessage[]) [lines 70-76]
Filter messages to 90-day window
**Size:** 7 lines
**Assessment:** ✅ Clean.

### detectIsQuestion(content: string) [lines 90-97]
Detect if a chunk is a user question (for single-speaker user chunks).
**Size:** 8 lines
**Assessment:** ✅ Clean.

### detectDeflection(content: string) [lines 103-107]
Detect if a chunk is an assistant deflection (for single-speaker assistant chunks).
**Size:** 5 lines
**Assessment:** ✅ Clean.

### loadProgress(supabase: any, progressId: string) [lines 133-146]
Load existing progress for resume
**Size:** 14 lines
**Assessment:** ✅ Clean.

### hydePromises(batch.map(async (chunk) [lines 251-261]
Process batch in parallel
**Size:** 11 lines
**Assessment:** ✅ Clean.

### classifyPromises(batch.map(async (chunk) [lines 346-363]
**Size:** 18 lines
**Assessment:** ✅ Clean.

### handleSSEStream(req: Request, body: any) [lines 392-666]
=============================================================================
**Size:** 275 lines
**Assessment:** 🔴 Very long (275 lines). Should be broken into smaller functions.

### start(controller) [lines 398-655]
**Size:** 258 lines
**Assessment:** 🔴 Very long (258 lines). Should be broken into smaller functions.

### sendEvent(data: Record<string, unknown>) [lines 399-402]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### recentMessages(rawMessages.filter(m) [lines 428-435]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### textsToEmbed(hydeResults.map(({ chunk, hydeDoc }) [lines 493-493]
**Size:** 1 lines
**Assessment:** ✅ Clean.

### records(batch.map((chunk: ProcessedChunk) [lines 526-558]
**Size:** 33 lines
**Assessment:** ✅ Clean.

### embeddingsGenerated(embeddings.filter(e) [lines 909-910]
**Size:** 2 lines
**Assessment:** ✅ Clean.

### records(batch.map((chunk: ProcessedChunk) [lines 937-965]
**Size:** 29 lines
**Assessment:** ✅ Clean.
