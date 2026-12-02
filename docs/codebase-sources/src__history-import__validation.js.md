# src/history-import/validation.js

**Lines:** 242 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** anthropic, javascript, openai

## Purpose
@typedef {import('./types.js').Platform} Platform /

## Dependencies
- `../lib/jszip-wrapper.js` (local): JSZip

## Exports (Public API)
- **validateExportFile** (function) — line 23
- **sanitizeContent** (function) — line 219

## Functions

### validateExportFile(file, platform) [lines 23-57]
Validate export file
**Size:** 35 lines
**Assessment:** ✅ Clean.

### validateChatGPTExport(zip, fileSize) [lines 65-87]
Validate ChatGPT export
**Size:** 23 lines
**Assessment:** ✅ Clean.

### validateClaudeExport(zip, fileSize) [lines 95-121]
Validate Claude export
**Size:** 27 lines
**Assessment:** ✅ Clean.

### validateGeminiExport(zip, fileSize) [lines 129-178]
Validate Gemini (Google Takeout) export
**Size:** 50 lines
**Assessment:** ✅ Clean.

### sanitizeContent(content) [lines 219-241]
Sanitize content for storage.
**Size:** 23 lines
**Assessment:** ✅ Clean.
