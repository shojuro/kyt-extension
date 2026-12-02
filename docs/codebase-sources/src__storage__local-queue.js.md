# src/storage/local-queue.js

**Lines:** 132 | **Language:** JavaScript | **Subsystem:** queue
**Tags:** chrome-storage, crypto, javascript

## Purpose
KYT Local Queue Storage Manages the persistent retry queue in chrome.storage.local. All data is encrypted at rest using the derived session key. /

## Dependencies
- `../utils/crypto.js` (local): encrypt, decrypt

## Exports (Public API)
- **LocalQueueStorage** (class) — line 13

## Classes
### LocalQueueStorage [lines 13-131]
119 lines

## Functions

### enqueue(message, cryptoKey) [lines 19-53]
Add encrypted message to local storage queue
**Size:** 35 lines
**Assessment:** ✅ Clean.

### dequeueAll(cryptoKey) [lines 60-86]
Retrieve and decrypt all pending messages
**Size:** 27 lines
**Assessment:** ✅ Clean.

### remove(ids) [lines 92-104]
Remove successfully synced items by ID
**Size:** 13 lines
**Assessment:** ✅ Clean.

### newQueue(rawQueue.filter(item) [lines 98-103]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### getQueueSize() [lines 110-113]
Get queue size for monitoring
**Size:** 4 lines
**Assessment:** ✅ Clean.

### clear() [lines 118-121]
Clear entire queue (for user-initiated reset or logout)
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getRawQueue() [lines 127-130]
Helper: Get raw encrypted queue from storage
**Size:** 4 lines
**Assessment:** ✅ Clean.
