# platforms/chatgpt/content.js

**Lines:** 442 | **Language:** JavaScript | **Subsystem:** chatgpt-capture
**Tags:** chrome-runtime, chrome-storage, deduplication, javascript, openai, supabase

## Purpose
KYT Memory Extension - ChatGPT Content Script Purpose: Inject page context script and relay messages to background Platform: ChatGPT Note: deduplication.js is loaded first (see manifest.json) and provides window.KYT_Deduplicator /

## Functions

### scrapeConversationWindow(maxMessages = 5) [lines 262-280]
=== CONVERSATION WINDOW SCRAPER ===
**Size:** 19 lines
**Assessment:** ✅ Clean.

### timeoutId(setTimeout(() [lines 314-328]
**Size:** 15 lines
**Assessment:** ✅ Clean.

## Notes & TODOs
- **NOTE** (line 59): Content scripts can import modules if listed in web_accessible_resources or if using a bundler.
