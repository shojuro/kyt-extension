# mcp/src/tools/query-memory.js

**Lines:** 120 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** anthropic, hyde, javascript, openai, supabase

## Dependencies
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/config.js` (local): getMemoryMode, getActiveProjectId
- `../lib/intent-classifier.js` (local): scoreTemporalReference
- `../lib/platform-utils.js` (local): extractPlatformMention

## Exports (Public API)
- **QUERY_MEMORY_SCHEMA** (const) — line 6
- **queryMemory** (function) — line 16

## Functions

### queryMemory({ query, topK = 5, useHyde = true, platform = 'all', fast = false, project }) [lines 16-119]
**Size:** 104 lines
**Assessment:** 🟡 Long (104 lines). Consider extracting sub-routines.

### hasTargetPlatformItems(results.some(r) [lines 62-65]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### existingIds(new Set(results.map(r) [lines 77-82]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### newItems(recencyItems.filter(r) [lines 78-82]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### formatted(filtered.map((r, i) [lines 101-111]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### entities(r.entities?.length ? `\n   Entities: ${r.entities.map(e) [lines 109-109]
**Size:** 1 lines
**Assessment:** ✅ Clean.
