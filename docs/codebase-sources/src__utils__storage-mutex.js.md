# src/utils/storage-mutex.js

**Lines:** 37 | **Language:** JavaScript | **Subsystem:** storage
**Tags:** chrome-storage, javascript

## Purpose
Serialize read-modify-write operations on chrome.storage.local. Usage: await withStorageMutex('kyt_stats', async (current) => { current.count = (current.count || 0) + 1; return current; // returned value is written back }); Concurrent calls on the same key are queued, not interleaved. The mutex is i

## Exports (Public API)
- **withStorageMutex** (function) — line 17
- **_resetChains** (function) — line 34

## Functions

### withStorageMutex(key, mutator, defaultValue = {}) [lines 17-31]
**Size:** 15 lines
**Assessment:** ✅ Clean.

### next(prev.then(async () [lines 19-28]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### _resetChains() [lines 34-36]
Exposed for testing only
**Size:** 3 lines
**Assessment:** ✅ Clean.
