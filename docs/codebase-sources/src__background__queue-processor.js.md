# src/background/queue-processor.js

**Lines:** 236 | **Language:** JavaScript | **Subsystem:** queue
**Tags:** chrome-storage, crypto, embeddings, javascript, openai, supabase

## Purpose
KYT Queue Processor Runs in the Background Service Worker. Processes the persistent retry queue from chrome.storage.local. Syncs messages to Supabase and handles retries. /

## Dependencies
- `../storage/local-queue.js` (local): LocalQueueStorage
- `../utils/crypto.js` (local): deriveKey
- `../browser-sync.js` (local): syncToSupabase, syncMessages

## Exports (Public API)
- **QueueProcessor** (class) — line 13
- **queueProcessor** (const) — line 235

## Classes
### QueueProcessor [lines 13-228]
216 lines

## Functions

### constructor() [lines 14-20]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### initialize() [lines 26-39]
Initialize processor with encryption key
**Size:** 14 lines
**Assessment:** ✅ Clean.

### processQueue() [lines 48-138]
Process all pending items in chrome.storage.local
**Size:** 91 lines
**Assessment:** 🟡 Moderate length (91 lines).

### syncSingle(queuedMessage) [lines 144-191]
Sync single message to Supabase
**Size:** 48 lines
**Assessment:** ✅ Clean.

### handleSyncFailure(message) [lines 196-216]
Handle sync failure with exponential backoff
**Size:** 21 lines
**Assessment:** ✅ Clean.

### getRetryDelay(retryCount) [lines 221-227]
Calculate retry delay
**Size:** 7 lines
**Assessment:** ✅ Clean.

### syncDirectly(messages) [lines 231-233]
Helper to be implemented in browser-sync.js
**Size:** 3 lines
**Assessment:** ✅ Clean.
