# src/content/queue-manager.js

**Lines:** 678 | **Language:** JavaScript | **Subsystem:** queue
**Tags:** chrome-runtime, chrome-storage, circuit-breaker, crypto, javascript, openai, supabase

## Purpose
KYT Message Queue Manager Runs in the Content Script. Manages the lifecycle of captured messages: 1. In-memory queue 2. Immediate sync attempt via Service Worker 3. Fallback to encrypted local storage on failure 4. Recovery mechanism when service worker wakes up Handles Chrome MV3 service worker ter

## Dependencies
- `../storage/local-queue.js` (local): LocalQueueStorage
- `../utils/crypto.js` (local): deriveKey
- `../utils/normalize-platform.js` (local): normalizePlatform

## Exports (Public API)
- **MessageQueueManager** (class) — line 33
- **queueManager** (const) — line 677

## Classes
### MessageQueueManager [lines 33-674]
642 lines

## Functions

### constructor() [lines 34-49]
**Size:** 16 lines
**Assessment:** ✅ Clean.

### showContextInvalidatedNotification() [lines 55-134]
Show a non-intrusive notification to the user when context is invalidated
**Size:** 80 lines
**Assessment:** 🟡 Moderate length (80 lines).

### isContextValid() [lines 140-144]
Check if extension context is still valid
**Size:** 5 lines
**Assessment:** ✅ Clean.

### recordStorageFailure() [lines 149-156]
Record a storage failure and potentially open the circuit
**Size:** 8 lines
**Assessment:** ✅ Clean.

### recordStorageSuccess() [lines 161-171]
Record a storage success and reset the circuit
**Size:** 11 lines
**Assessment:** ✅ Clean.

### isCircuitClosed() [lines 178-192]
Check if circuit breaker allows operations
**Size:** 15 lines
**Assessment:** ✅ Clean.

### initialize(generation) [lines 199-224]
Initialize the queue manager
**Size:** 26 lines
**Assessment:** ✅ Clean.

### startRecoveryInterval() [lines 230-280]
Start periodic check for context restoration and retry pending messages
**Size:** 51 lines
**Assessment:** 🟡 Moderate length (51 lines).

### getUnencryptedQueueSize() [lines 286-293]
Get size of unencrypted fallback queue
**Size:** 8 lines
**Assessment:** ✅ Clean.

### capture(messageData) [lines 299-338]
Add captured message to queue and attempt immediate sync
**Size:** 40 lines
**Assessment:** ✅ Clean.

### persistDirectly(message) [lines 346-381]
Persist message directly to local storage without attempting service worker sync
**Size:** 36 lines
**Assessment:** ✅ Clean.

### persistToWebStorage(message) [lines 389-420]
EMERGENCY fallback: Persist to window.localStorage
**Size:** 32 lines
**Assessment:** ✅ Clean.

### recoverFromWebStorage() [lines 427-467]
Recover messages from emergency localStorage and migrate to chrome.storage
**Size:** 41 lines
**Assessment:** ✅ Clean.

### persistUnencrypted(message) [lines 474-496]
Store message in unencrypted local storage (fallback for edge cases)
**Size:** 23 lines
**Assessment:** ✅ Clean.

### processQueue() [lines 501-535]
Process all messages in memory queue
**Size:** 35 lines
**Assessment:** ✅ Clean.

### retryPendingQueue() [lines 541-595]
Retry syncing all pending messages from local storage
**Size:** 55 lines
**Assessment:** 🟡 Moderate length (55 lines).
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### syncMessage(message) [lines 602-640]
Attempt to sync a single message to Supabase via Service Worker
**Size:** 39 lines
**Assessment:** ✅ Clean.

### persistToLocalStorage(message) [lines 646-673]
On sync failure, persist to encrypted chrome.storage.local
**Size:** 28 lines
**Assessment:** ✅ Clean.
