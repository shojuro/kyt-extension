# mcp/src/lib/notebook-discovery.js

**Lines:** 256 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** deduplication, javascript

## Purpose
Cross-notebook discovery engine. Pure functions for discovering relevant notebooks from 300+ notebooks using title matching + K.Y.T. entity graph. No API calls — receives data as parameters. /

## Exports (Public API)
- **extractKeywords** (function) — line 35
- **scoreByTitle** (function) — line 61
- **scoreByEntityGraph** (function) — line 122
- **mergeAndRank** (function) — line 162
- **getCachedNotebooks** (function) — line 236
- **clearNotebookCache** (function) — line 252

## Functions

### extractKeywords(question) [lines 35-49]
── Keyword Extraction ─────────────────────────────────────────────────
**Size:** 15 lines
**Assessment:** ✅ Clean.

### scoreByTitle(notebooks, keywords) [lines 61-109]
── Title Scoring ──────────────────────────────────────────────────────
**Size:** 49 lines
**Assessment:** ✅ Clean.

### scoreByEntityGraph(entities, relatedProjectIds, projectToNotebook) [lines 122-147]
── Entity Graph Scoring ───────────────────────────────────────────────
**Size:** 26 lines
**Assessment:** ✅ Clean.

### entityNames(entities.map(e) [lines 138-145]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### mergeAndRank(titleScored, entityScored) [lines 162-221]
Merge title scores and entity scores into a single ranked list.
**Size:** 60 lines
**Assessment:** 🟡 Moderate length (60 lines).

### getCachedNotebooks(listFn, refresh = false) [lines 236-247]
Get notebooks with caching to avoid repeated API calls.
**Size:** 12 lines
**Assessment:** ✅ Clean.

### clearNotebookCache() [lines 252-255]
Clear the notebook cache (for testing).
**Size:** 4 lines
**Assessment:** ✅ Clean.
