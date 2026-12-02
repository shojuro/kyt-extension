# src/message-handlers.js

**Lines:** 1537 | **Language:** JavaScript | **Subsystem:** core
**Tags:** auth-tokens, chrome-alarms, chrome-runtime, chrome-storage, embeddings, fetch-api, hyde, javascript, openai, rate-limiting, supabase

## Purpose
Message Handlers Module Extracted from background.js — chrome.runtime.onConnect (port) and chrome.runtime.onMessage (legacy) handlers. IMPORTANT (MV3): All imports must be static. No dynamic import(). /

## Dependencies
- `./browser-sync.js` (local): syncToSupabase
- `./browser-search.js` (local): searchMessages, findSimilarMessages
- `./edge-sync.js` (local): syncViaEdgeFunction
- `./auth-config.js` (local): getApiConfig, getRoutingMode
- `./history-import/index.js` (local): HistoryImporter
- `./intent-classifier.js` (local): classifyIntent
- `./haiku-tiebreaker.js` (local): classifyWithHaiku, isHaikuEnabled
- `./memory-mode.js` (local): getMemoryMode, setMemoryMode
- `./turn-limiter.js` (local): checkTurnLimit, incrementTurnCount, getTurnUsage
- `./tier-sync.js` (local): startPostCheckoutPoll
- `./profile-manager.js` (local): getActiveProfileId
- `./project-manager.js` (local): getActiveProject, setActiveProject, clearActiveProject
- `./notebooklm-sync.js` (local): getSyncStatus as getNLMSyncStatus, enableSync as enableNLMSync, disableSync as disableNLMSync, checkGoogleSignIn as checkNLMSignIn
- `./supabase-config.js` (local): SUPABASE_URL, SUPABASE_ANON_KEY
- `../kyt-memory-injection-builder.js` (local): buildMemoryInjection, buildNaturalLanguageInjection
- `./auth/auth-service.js` (local): AUTH_SESSION_KEY
- `./utils/storage-mutex.js` (local): withStorageMutex

## Exports (Public API)
- **updateInjectionStats** (function) — line 253
- **registerPortHandler** (function) — line 491
- **registerMessageHandler** (function) — line 536

## Functions

### escalateToLayer2(message, classification) [lines 42-103]
===== LAYER 2 INTENT CLASSIFICATION (LLM Judge) =====
**Size:** 62 lines
**Assessment:** 🟡 Moderate length (62 lines).

### extractTextFromRpcResponse(responseText, methodId, artifactType) [lines 116-161]
===== NLM ARTIFACT CONTENT EXTRACTION =====
**Size:** 46 lines
**Assessment:** ✅ Clean.

### extractTextFromArtifactData(data, artifactType) [lines 169-212]
Extract human-readable text from artifact RPC result data.
**Size:** 44 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 185-193]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### getAuthConfig() [lines 220-248]
===== GDPR DATA HELPERS =====
**Size:** 29 lines
**Assessment:** ✅ Clean.

### updateInjectionStats(update) [lines 253-287]
**Size:** 35 lines
**Assessment:** ✅ Clean.

### handleGetContextAsync(message, getContextForInjection) [lines 298-481]
Standalone async handler for GET_CONTEXT messages.
**Size:** 184 lines
**Assessment:** 🟡 Long (184 lines). Consider extracting sub-routines.

### diagSave() [lines 301-303]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### items(rawResults.map(r) [lines 328-336]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### registerPortHandler(getContextForInjection) [lines 491-522]
Register the port-based handler for GET_CONTEXT requests.
**Size:** 32 lines
**Assessment:** ✅ Clean.

### safePostMessage(data) [lines 503-513]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### registerMessageHandler(deps) [lines 536-1536]
Register the chrome.runtime.onMessage listener.
**Size:** 1001 lines
**Assessment:** 🔴 Very long (1001 lines). Should be broken into smaller functions.
**Assessment:** 🟡 Deep nesting (indent 22). Consider early returns or extraction.
**Assessment:** 🟡 29 try/catch blocks. Consider consolidating error handling.
**Assessment:** 🟡 9 .then() chains. Consider async/await refactor.

### backfillAlarms(allAlarms.filter(a) [lines 968-979]
**Size:** 12 lines
**Assessment:** ✅ Clean.

### turnIds(turns.map(t) [lines 1230-1236]
**Size:** 7 lines
**Assessment:** ✅ Clean.

## Notes & TODOs
- **NOTE** (line 1002): profiles.memory_mode CHECK constraint uses different values
