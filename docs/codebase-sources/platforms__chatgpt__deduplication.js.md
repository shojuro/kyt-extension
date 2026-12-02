# platforms/chatgpt/deduplication.js

**Lines:** 325 | **Language:** JavaScript | **Subsystem:** chatgpt-capture
**Tags:** deduplication, javascript

## Purpose
Message Deduplication Layer Prevents duplicate message captures from multiple sources (WebSocket, fetch, DOM observer). Uses content hashing and confidence-based priority to ensure each message is captured only once. Confidence Levels: - WebSocket: 95% (protocol-level, voice transcripts) - Fetch: 95

## Classes
### MessageDeduplicator [lines 17-318]
302 lines

## Functions

### constructor(options = {}) [lines 18-51]
**Size:** 34 lines
**Assessment:** ✅ Clean.

### shouldCapture(content, captureMethod) [lines 60-127]
Check if message should be captured
**Size:** 68 lines
**Assessment:** 🟡 Moderate length (68 lines).

### getConfidence(method) [lines 135-142]
Get confidence score for capture method
**Size:** 8 lines
**Assessment:** ✅ Clean.

### normalizeContent(content) [lines 151-171]
Normalize content for consistent hashing
**Size:** 21 lines
**Assessment:** ✅ Clean.

### hashContent(content) [lines 180-196]
Hash content for deduplication key using FNV-1a algorithm
**Size:** 17 lines
**Assessment:** ✅ Clean.

### cleanup() [lines 202-250]
Clean up old entries outside deduplication window
**Size:** 49 lines
**Assessment:** ✅ Clean.

### getStats() [lines 257-275]
Get deduplication statistics
**Size:** 19 lines
**Assessment:** ✅ Clean.

### recentErrors(this.errorLog.filter(e) [lines 259-274]
**Size:** 16 lines
**Assessment:** ✅ Clean.

### _recordError(error) [lines 281-294]
Record an error for health monitoring
**Size:** 14 lines
**Assessment:** ✅ Clean.

### resetStats() [lines 299-306]
Reset statistics
**Size:** 8 lines
**Assessment:** ✅ Clean.

### destroy() [lines 311-317]
Destroy deduplicator (cleanup interval)
**Size:** 7 lines
**Assessment:** ✅ Clean.
