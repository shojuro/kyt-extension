# src/history-import/claude-fetcher.js

**Lines:** 219 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** anthropic, javascript, rate-limiting

## Purpose
@typedef {import('./types.js').Message} Message /

## Dependencies
- `./rate-limiter.js` (local): RateLimiter
- `./error-handlers.js` (local): handleError
- `./tab-fetch.js` (local): fetchFromTab

## Exports (Public API)
- **ClaudeFetcher** (class) — line 30

## Classes
### ClaudeFetcher [lines 30-218]
189 lines

## Functions

### constructor(rateLimiter) [lines 34-37]
@param {RateLimiter} rateLimiter
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getOrganizationId() [lines 43-68]
Get organization ID
**Size:** 26 lines
**Assessment:** ✅ Clean.

### fetchAllConversations(maxAgeDays, resumeFromId, onProgress, onBatch, onTotal) [lines 79-150]
Fetch all conversations
**Size:** 72 lines
**Assessment:** 🟡 Moderate length (72 lines).
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### index(conversations.findIndex(c) [lines 110-114]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### fetchConversationDetail(orgId, convId, title) [lines 159-185]
Fetch conversation detail
**Size:** 27 lines
**Assessment:** ✅ Clean.

### parseConversation(data, title) [lines 193-217]
Parse conversation
**Size:** 25 lines
**Assessment:** ✅ Clean.
