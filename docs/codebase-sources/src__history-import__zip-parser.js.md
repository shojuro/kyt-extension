# src/history-import/zip-parser.js

**Lines:** 534 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** anthropic, javascript, openai

## Purpose
@typedef {import('./types.js').Platform} Platform @typedef {import('./types.js').Message} Message /

## Dependencies
- `../lib/jszip-wrapper.js` (local): JSZip

## Exports (Public API)
- **parseZipExport** (function) — line 14

## Functions

### parseZipExport(file, platform) [lines 14-24]
@typedef {import('./types.js').Platform} Platform
**Size:** 11 lines
**Assessment:** ✅ Clean.

### parseChatGPTZip(zip) [lines 31-82]
Parse ChatGPT ZIP
**Size:** 52 lines
**Assessment:** 🟡 Moderate length (52 lines).

### parseClaudeZip(zip) [lines 89-164]
Parse Claude ZIP
**Size:** 76 lines
**Assessment:** 🟡 Moderate length (76 lines).
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### parseGeminiZip(zip) [lines 178-306]
Parse Google Takeout Gemini ZIP.
**Size:** 129 lines
**Assessment:** 🟡 Long (129 lines). Consider extracting sub-routines.

### parseGeminiConversationData(data, convId, convTitle, messages) [lines 321-384]
Parse a single Gemini conversation's data into messages.
**Size:** 64 lines
**Assessment:** 🟡 Moderate length (64 lines).

### parseGeminiActivityHtml(html, messages) [lines 400-516]
Parse Google Takeout "My Activity" HTML format for Gemini Apps.
**Size:** 117 lines
**Assessment:** 🟡 Long (117 lines). Consider extracting sub-routines.

### decodeHtmlEntities(str) [lines 523-533]
Decode common HTML entities.
**Size:** 11 lines
**Assessment:** ✅ Clean.
