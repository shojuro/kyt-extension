# src/browser-sync.js

**Lines:** 1227 | **Language:** JavaScript | **Subsystem:** sync
**Tags:** anthropic, auth-tokens, chrome-alarms, chrome-storage, circuit-breaker, deduplication, embeddings, fetch-api, hyde, javascript, openai, rate-limiting, rls, supabase

## Purpose
KYT Day 2: Browser-Compatible Sync Module Syncs messages from Chrome storage to Supabase with OpenAI embeddings Uses fetch() and chrome.storage APIs (works in extension context) Phase 5: Dual-write strategy - Syncs to 'messages' table (existing, message-level) - Syncs to 'chat_turns' table (new, con

## Dependencies
- `./conversation-chunker.js` (local): messagesToTurnChunks
- `./hyde-preprocessor.js` (local): generateHypotheticalQuestions
- `./utils/fetch.js` (local): fetchWithTimeout
- `./utils/normalize-platform.js` (local): normalizePlatform
- `./api-client.js` (local): callEdgeFunction
- `./profile-manager.js` (local): getActiveProfileId
- `./auth/auth-service.js` (local): refreshSession
- `./context-retrieval.js` (local): stripInjectionPrefix

## Exports (Public API)
- **syncMessages** (function) — line 457
- **syncToSupabase** (function) — line 863
- **backfillNullEmbeddings** (function) — line 887
- **backfillNullChatTurnEmbeddings** (function) — line 1057
- **setApiConfig** (function) — line 1223

## Functions

### getConfig() [lines 44-82]
Get API configuration from chrome.storage
**Size:** 39 lines
**Assessment:** ✅ Clean.

### getAuthHeaders(config) [lines 88-94]
Build auth headers for Supabase REST calls.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### refreshConfigToken(config) [lines 100-111]
Refresh the JWT in config by calling auth-service refreshSession().
**Size:** 12 lines
**Assessment:** ✅ Clean.

### fetchWithAuthRetry(url, config, fetchOptions) [lines 120-137]
Fetch with automatic 401 retry. On 401, refreshes JWT and retries once.
**Size:** 18 lines
**Assessment:** ✅ Clean.

### estimateTokens(text) [lines 144-146]
Estimate tokens for text (rough approximation: 1 token ≈ 4 chars)
**Size:** 3 lines
**Assessment:** ✅ Clean.

### batchByTokens(texts, maxTokensPerBatch = 8000) [lines 154-196]
Batch texts by token limit (not count) to avoid OpenAI API errors
**Size:** 43 lines
**Assessment:** ✅ Clean.

### generateEmbeddings(texts, _apiKey) [lines 207-246]
Generate embeddings via server-side edge function (HF key stays server-side).
**Size:** 40 lines
**Assessment:** ✅ Clean.

### queryExistingIdsSingle(messageIds, config) [lines 256-276]
Query existing message IDs from Supabase (single request for small sets)
**Size:** 21 lines
**Assessment:** ✅ Clean.

### quotedIds(messageIds.map(id) [lines 261-261]
**Size:** 1 lines
**Assessment:** ✅ Clean.

### queryExistingIdsChunked(messageIds, config, chunkSize = 50) [lines 287-322]
Query existing message IDs from Supabase in chunks
**Size:** 36 lines
**Assessment:** ✅ Clean.

### quotedIds(chunk.map(id) [lines 292-292]
**Size:** 1 lines
**Assessment:** ✅ Clean.

### getConversationContextForChunking(batchMessages) [lines 355-369]
@returns {Promise<Object[]>} Messages to sync
**Size:** 15 lines
**Assessment:** ✅ Clean.

### getMessagesToSync() [lines 371-450]
**Size:** 80 lines
**Assessment:** 🟡 Moderate length (80 lines).

### candidateMessages(allMessages.filter(msg) [lines 395-400]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### skippedByTimestamp(allMessages.filter(msg) [lines 403-408]
Diagnostic: log assistant messages filtered out by timestamp (potential sync gap victims)
**Size:** 6 lines
**Assessment:** ✅ Clean.

### messageIds(candidateMessages.map(m) [lines 429-440]
**Size:** 12 lines
**Assessment:** ✅ Clean.

### syncMessages(messagesToSync) [lines 457-824]
Sync specific messages to Supabase
**Size:** 368 lines
**Assessment:** 🔴 Very long (368 lines). Should be broken into smaller functions.
**Assessment:** 🟡 5 try/catch blocks. Consider consolidating error handling.

### texts(messagesToSync.map(m) [lines 483-492]
Generate embeddings (graceful degradation: null if unavailable)
**Size:** 10 lines
**Assessment:** ✅ Clean.

### platformCounts(messagesToSync.reduce((acc, m) [lines 495-499]
Log platform distribution for diagnostics
**Size:** 5 lines
**Assessment:** ✅ Clean.

### roleCounts(messagesToSync.reduce((acc, m) [lines 503-507]
DIAGNOSTIC: Log role distribution and each message's role
**Size:** 5 lines
**Assessment:** ✅ Clean.

### deflectionFiltered(messagesToSync.filter(msg) [lines 524-530]
P3 fix: Filter out high-confidence deflections before sync
**Size:** 7 lines
**Assessment:** ✅ Clean.

### filteredTexts(deflectionFiltered.map(m) [lines 535-542]
Regenerate embeddings for filtered set
**Size:** 8 lines
**Assessment:** ✅ Clean.

### messagesWithEmbeddings(deflectionFiltered.map((msg, idx) [lines 549-562]
Prepare data for Supabase (defense-in-depth: strip injection at sync boundary)
**Size:** 14 lines
**Assessment:** ✅ Clean.

### batchRoles(batch.map(m) [lines 582-583]
Log roles in this batch
**Size:** 2 lines
**Assessment:** ✅ Clean.

### cleanedForChunking(contextMessages.map(msg) [lines 634-637]
Defense-in-depth: strip injection from content before chunking
**Size:** 4 lines
**Assessment:** ✅ Clean.

### turnTexts(embeddableChunks.map(chunk) [lines 682-691]
Generate embeddings only for content-rich chunks (graceful degradation: null if unavailable)
**Size:** 10 lines
**Assessment:** ✅ Clean.

### chunksWithEmbeddings(chunksWithHyDE.map((chunk, idx) [lines 696-709]
**Size:** 14 lines
**Assessment:** ✅ Clean.

### fallbackChunks(chunksWithEmbeddings.map(c) [lines 728-731]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### hasNullTurnEmbeddings(turnEmbeddings.some(e) [lines 757-761]
Schedule backfill alarm if any chat_turns were synced with null embeddings
**Size:** 5 lines
**Assessment:** ✅ Clean.

### triggerEntityBackfill(config) [lines 834-855]
Trigger entity extraction backfill for turns without entities.
**Size:** 22 lines
**Assessment:** ✅ Clean.

### syncToSupabase() [lines 863-875]
Sync messages to Supabase with embeddings
**Size:** 13 lines
**Assessment:** ✅ Clean.

### backfillNullEmbeddings(options = {}) [lines 887-1040]
Backfill null embeddings in Supabase
**Size:** 154 lines
**Assessment:** 🟡 Long (154 lines). Consider extracting sub-routines.

### texts(messages.map(m) [lines 948-961]
Generate embeddings for this batch
**Size:** 14 lines
**Assessment:** ✅ Clean.

### currentIds(new Set(messages.map(m) [lines 1001-1006]
Patched rows should vanish from is.null filter, so offset stays at 0.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### overlap([...currentIds].filter(id) [lines 1002-1006]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### backfillNullChatTurnEmbeddings(options = {}) [lines 1057-1212]
Backfill null embeddings in chat_turns table.
**Size:** 156 lines
**Assessment:** 🟡 Long (156 lines). Consider extracting sub-routines.

### texts(rows.map(r) [lines 1122-1134]
Use contextual_content (richer, includes conversation context) if available,
**Size:** 13 lines
**Assessment:** ✅ Clean.

### currentIds(new Set(rows.map(r) [lines 1174-1179]
Patched rows should vanish from is.null filter, so offset stays at 0.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### overlap([...currentIds].filter(id) [lines 1175-1179]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### setApiConfig(config) [lines 1223-1226]
Set API configuration
**Size:** 4 lines
**Assessment:** ✅ Clean.
