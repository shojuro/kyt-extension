# background.js

**Lines:** 1754 | **Language:** JavaScript | **Subsystem:** core
**Tags:** anthropic, auth-tokens, chrome-alarms, chrome-runtime, chrome-storage, circuit-breaker, crypto, deduplication, embeddings, fetch-api, hyde, javascript, openai, supabase, weak-references, xhr

## Purpose
KYT Memory Extension - Background Service Worker (Day 1-2) Initialized: true Purpose: Receive captured messages from content script and store in chrome.storage Day 2: Added sync and search capabilities for unified memory MODULARIZED (2026-02-25): Core logic extracted into: src/auth-config.js       —

## Dependencies
- `./src/browser-sync.js` (local): syncToSupabase, backfillNullEmbeddings, backfillNullChatTurnEmbeddings
- `./src/browser-search.js` (local): prewarmEmbeddingModel
- `./src/background/queue-processor.js` (local): queueProcessor
- `./src/api-client.js` (local): callEdgeFunction
- `./src/history-import/index.js` (local): HistoryImporter
- `./src/auth/auth-service.js` (local): refreshSession, refreshSessionWithLock, proactiveRefreshCheck, isAuthenticated, AUTH_SESSION_KEY, AUTH_EXPIRED_KEY
- `./src/supabase-config.js` (local): SUPABASE_URL, SUPABASE_ANON_KEY
- `./src/notebooklm-sync.js` (local): syncToNotebookLM, enableSync as enableNLMSync, disableSync as disableNLMSync, getSyncStatus as getNLMStatus, isSyncEnabled as isNLMEnabled
- `./src/assistant-quality-detector.js` (local): detectDeflection
- `./src/embedding-circuit-breaker.js` (local): getEmbeddingCircuitState, CIRCUIT_BREAKER_STORAGE_KEY
- `./src/recent-topic-cache.js` (local): updateRecentTopics
- `./src/cookie-exporter.js` (local): exportNotebookLMCookies, getCookieExportStatus, resetCookieExporter
- `./src/conversation-poller.js` (local): handlePollAlarm, getPollerStatus, pollPlatformNow
- `./src/nlm-rpc-proxy.js` (local): startRpcProxy, stopRpcProxy, isRpcProxyRunning, getRpcProxyStatus, handleRpcPollAlarm
- `./src/auth-config.js` (local): getApiConfig, clearConfigCache
- `./src/sync-controller.js` (local): scheduleDebouncedSync, executeDebouncedSync, cancelTimersAndFlush
- `./src/message-handlers.js` (local): registerPortHandler, registerMessageHandler
- `./src/memory-mode.js` (local): getMemoryMode, updateBadge
- `./src/tier-sync.js` (local): syncUserTier
- `./src/utils/storage-mutex.js` (local): withStorageMutex
- `./src/project-manager.js` (local): getActiveProject

## Functions

### isCircuitBreakerOpen() [lines 85-94]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### recordApiSuccess() [lines 96-100]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### recordApiFailure() [lines 102-113]
**Size:** 12 lines
**Assessment:** ✅ Clean.

### retryWithBackoff(fn, options = {}) [lines 115-155]
**Size:** 41 lines
**Assessment:** ✅ Clean.

### logApiMetrics() [lines 157-168]
**Size:** 12 lines
**Assessment:** ✅ Clean.

### getContextForInjection(userMessage, config) [lines 172-190]
===== BOUND getContextForInjection =====
**Size:** 19 lines
**Assessment:** ✅ Clean.

### hashContent(content) [lines 201-208]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### findDuplicate(messages, contentHash, maxScan = 200) [lines 210-216]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### generateMessageId() [lines 218-220]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### saveMessage(messageData) [lines 226-230]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### next(_saveQueue.then(() [lines 227-228]
**Size:** 2 lines
**Assessment:** ✅ Clean.

### _saveMessageCore(messageData) [lines 232-232]
**Size:** 1 lines
**Assessment:** ✅ Clean.

### cleaned(texts.filter(t) [lines 262-265]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### checkStorageQuota() [lines 417-433]
**Size:** 17 lines
**Assessment:** ✅ Clean.

### evictOldMessages() [lines 435-504]
**Size:** 70 lines
**Assessment:** 🟡 Moderate length (70 lines).

### sorted([...messages].sort((a, b) [lines 446-450]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### oldestIndex(currentMessages.findIndex(msg) [lines 466-473]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### getStorageStats() [lines 506-526]
**Size:** 21 lines
**Assessment:** ✅ Clean.

### processPendingLocalQueues() [lines 529-583]
===== PENDING LOCAL QUEUES =====
**Size:** 55 lines
**Assessment:** 🟡 Moderate length (55 lines).

### maybeApplyUpdate() [lines 618-626]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### provisionBridgeToken() [lines 629-644]
===== AUTO-PROVISION: Bridge token from build config =====
**Size:** 16 lines
**Assessment:** ✅ Clean.

### reInjectContentScripts() [lines 805-896]
===== RE-INJECT CONTENT SCRIPTS =====
**Size:** 92 lines
**Assessment:** 🟡 Moderate length (92 lines).
**Assessment:** 🟡 6 try/catch blocks. Consider consolidating error handling.

### evictPromise(_saveQueue.then(() [lines 1135-1136]
**Size:** 2 lines
**Assessment:** ✅ Clean.

### getConfig() [lines 1408-1417]
===== HELPER FUNCTIONS FOR KYT_DEBUG =====
**Size:** 10 lines
**Assessment:** ✅ Clean.

### getAuthHeaders(config) [lines 1419-1425]
**Size:** 7 lines
**Assessment:** ✅ Clean.

## Notes & TODOs
- **NOTE** (line 1752): queue processing alarm 'processQueue' is created above
