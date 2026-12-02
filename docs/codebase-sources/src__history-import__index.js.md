# src/history-import/index.js

**Lines:** 471 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** anthropic, deduplication, embeddings, entry-point, fetch-api, hyde, javascript, openai, rate-limiting, supabase

## Purpose
@typedef {import('./types.js').Platform} Platform @typedef {import('./types.js').ImportProgress} ImportProgress @typedef {import('./types.js').ImportResult} ImportResult @typedef {import('./types.js').Message} Message /

## Dependencies
- `./chatgpt-fetcher.js` (local): ChatGPTFetcher
- `./claude-fetcher.js` (local): ClaudeFetcher
- `./gemini-fetcher.js` (local): GeminiFetcher
- `./zip-parser.js` (local): parseZipExport
- `./rate-limiter.js` (local): RateLimiter
- `./progress-tracker.js` (local): ProgressTracker
- `./deduplication.js` (local): deduplicateMessages
- `./validation.js` (local): validateExportFile, sanitizeContent

## Exports (Public API)
- **HistoryImporter** (class) — line 26

## Classes
### HistoryImporter [lines 26-470]
445 lines

## Functions

### constructor(supabaseUrl, supabaseKey, userId) [lines 32-39]
@param {string} supabaseUrl
**Size:** 8 lines
**Assessment:** ✅ Clean.

### checkImportStatus(platform) [lines 46-116]
Check import status
**Size:** 71 lines
**Assessment:** 🟡 Moderate length (71 lines).
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.

### startImport(platform, onProgress, onFallbackRequired) [lines 125-262]
Start import
**Size:** 138 lines
**Assessment:** 🟡 Long (138 lines). Consider extracting sub-routines.
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### handleBatch(batchMessages) [lines 157-198]
Streaming handler
**Size:** 42 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### recentMessages(batchMessages.filter(m) [lines 163-167]
Filter by date
**Size:** 5 lines
**Assessment:** ✅ Clean.

### cancelImport() [lines 264-268]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### importConversationBatch(messages, platform, resumeToken = null) [lines 279-324]
Import conversation batch via Edge Function
**Size:** 46 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### timeoutId(setTimeout(() [lines 284-323]
**Size:** 40 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### importWithAutoResume(messages, platform, onProgress = null) [lines 335-407]
Import with automatic resume on partial completion
**Size:** 73 lines
**Assessment:** 🟡 Moderate length (73 lines).
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.

### processBatch(messages, retryCount = 0) [lines 413-469]
@param {Message[]} messages
**Size:** 57 lines
**Assessment:** 🟡 Moderate length (57 lines).
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.

### timeoutId(setTimeout(() [lines 419-468]
**Size:** 50 lines
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.
