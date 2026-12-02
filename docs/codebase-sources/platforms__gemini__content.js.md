# platforms/gemini/content.js

**Lines:** 310 | **Language:** JavaScript | **Subsystem:** gemini-capture
**Tags:** chrome-runtime, javascript, openai

## Purpose
KYT Memory Extension — Gemini Content Script (ISOLATED World) Purpose: Inject page-context script and relay messages to background. Platform: Gemini (gemini.google.com) Architecture: inject.js (MAIN world, page context) → KYT_MESSAGE_CAPTURED CustomEvent → this script (ISOLATED world) → chrome.runti

## Functions

### isCurrentGeneration() [lines 31-33]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### isRuntimeAlive() [lines 35-45]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### scrapeConversationWindow(maxMessages = 5) [lines 135-153]
═══════════════════════════════════════════════════════════════════════
**Size:** 19 lines
**Assessment:** 🟡 Deep nesting (indent 23). Consider early returns or extraction.

### dispatchContextResponse(requestId, result) [lines 283-287]
**Size:** 5 lines
**Assessment:** ✅ Clean.
