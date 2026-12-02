# mcp/src/hooks/prompt-inject.js

**Lines:** 376 | **Language:** JavaScript | **Subsystem:** mcp-hooks
**Tags:** anthropic, fetch-api, hyde, javascript, mmr, supabase

## Dependencies
- `fs` (external): readFileSync, writeFileSync, existsSync, mkdirSync
- `path` (external): join, dirname
- `os` (external): homedir
- `url` (external): fileURLToPath
- `child_process` (external): spawn
- `../lib/intent-classifier.js` (local): classifyIntent, scoreTemporalReference, scoreSynthesisIntent
- `../lib/platform-utils.js` (local): extractPlatformMention

## Functions

### getMemoryMode() [lines 27-34]
── Inline config reading (no heavy imports for speed) ──────
**Size:** 8 lines
**Assessment:** ✅ Clean.

### loadEnv() [lines 38-70]
── .env loader ─────────────────────────────────────────────
**Size:** 33 lines
**Assessment:** ✅ Clean.

### readCache() [lines 77-79]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### writeCache(data) [lines 81-87]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### computeSimilarity(a, b) [lines 93-102]
Simple word-overlap similarity (Jaccard-like, no external deps).
**Size:** 10 lines
**Assessment:** ✅ Clean.

### intersection([...wordsA].filter(w) [lines 100-109]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### scoreDebuggingIntent(text) [lines 109-116]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### queryLessonsNotebook(prompt, classification) [lines 120-161]
── Lessons notebook query ──────────────────────────────────
**Size:** 42 lines
**Assessment:** ✅ Clean.

### timeout(setTimeout(() [lines 147-149]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### main() [lines 165-373]
── Main ────────────────────────────────────────────────────
**Size:** 209 lines
**Assessment:** 🔴 Very long (209 lines). Should be broken into smaller functions.
**Assessment:** 🟡 5 try/catch blocks. Consider consolidating error handling.

### codeLength(codeBlocks.reduce((sum, block) [lines 210-214]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### timeout(setTimeout(() [lines 253-262]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### kytItems(results.map(r) [lines 315-322]
── Format context as compact JSON (token-optimized) ────
**Size:** 8 lines
**Assessment:** ✅ Clean.

### textItems(results.map((r, i) [lines 343-348]
**Size:** 6 lines
**Assessment:** ✅ Clean.
