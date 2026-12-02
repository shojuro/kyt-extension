# mcp/src/tools/search-youtube.js

**Lines:** 269 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, deduplication, javascript, rls

## Purpose
MCP tool: search_youtube Discover YouTube videos via NotebookLM's native research feature. Uses Google's own infrastructure — no third-party APIs, no keys, no quota. Flow: Constructs a YouTube-optimized research query → runs NotebookLM fast/deep research → filters results for YouTube URLs → returns 

## Dependencies
- `../lib/notebooklm-client.js` (local): startResearch, pollResearch, importResearch, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/notebooklm-sanitizer.js` (local): sanitize
- `../lib/notebooklm-config.js` (local): getYoutubeChannels

## Exports (Public API)
- **searchYoutubeHandler** (function) — line 104

## Functions

### buildQuery({ keywords, channelName, dateHint, durationHint }) [lines 23-54]
Build a YouTube-optimized research query from user params.
**Size:** 32 lines
**Assessment:** ✅ Clean.

### extractYoutubeResults(summary) [lines 59-102]
Extract YouTube URLs and associated text from research summary.
**Size:** 44 lines
**Assessment:** ✅ Clean.

### found(channels.find(c) [lines 142-146]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### webSources(finalResult.sources.filter(s) [lines 197-205]
**Size:** 9 lines
**Assessment:** ✅ Clean.
