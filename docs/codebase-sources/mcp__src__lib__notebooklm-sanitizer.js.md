# mcp/src/lib/notebooklm-sanitizer.js

**Lines:** 113 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** javascript

## Purpose
Sanitize NotebookLM responses before saving to K.Y.T. Defense against prompt injection via polluted sources. Strips known injection patterns, system directive tags, and excessive whitespace that could hide content. /

## Exports (Public API)
- **sanitize** (function) — line 50
- **wrapWithProvenance** (function) — line 85
- **detectInjection** (function) — line 95

## Functions

### sanitize(text) [lines 50-76]
Sanitize text content from NotebookLM before saving to K.Y.T.
**Size:** 27 lines
**Assessment:** ✅ Clean.

### wrapWithProvenance(content, notebookTitle) [lines 85-87]
Wrap sanitized research content with provenance tags for retrieval.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### detectInjection(text) [lines 95-112]
Check if text contains potential injection patterns (for logging/alerting).
**Size:** 18 lines
**Assessment:** ✅ Clean.
