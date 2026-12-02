# platforms/chatgpt/dom-observer.js

**Lines:** 904 | **Language:** JavaScript | **Subsystem:** chatgpt-capture
**Tags:** deduplication, dom-observer, javascript, openai, xhr

## Purpose
DOM MutationObserver for capturing mobile-synced ChatGPT messages This module captures messages that originate from mobile voice conversations and sync to the desktop web interface. Mobile messages appear directly in the DOM without triggering fetch/XHR events, so DOM observation is the only reliabl

## Functions

### init() [lines 98-122]
Initialize the DOM observer
**Size:** 25 lines
**Assessment:** ✅ Clean.

### startObserver() [lines 127-173]
Start the MutationObserver
**Size:** 47 lines
**Assessment:** ✅ Clean.

### hydrateCache() [lines 178-205]
Hydrate cache with existing messages (prevent re-sending history)
**Size:** 28 lines
**Assessment:** ✅ Clean.

### findConversationContainer() [lines 210-223]
Find conversation container using tiered selector fallback
**Size:** 14 lines
**Assessment:** ✅ Clean.

### handleMutations(mutations) [lines 228-247]
Handle mutation events (throttled and debounced)
**Size:** 20 lines
**Assessment:** ✅ Clean.

### processMutations() [lines 252-327]
Process accumulated mutations
**Size:** 76 lines
**Assessment:** 🟡 Moderate length (76 lines).

### checkRecentMessages() [lines 333-386]
Scan the last few messages to ensure we didn't miss anything
**Size:** 54 lines
**Assessment:** 🟡 Moderate length (54 lines).

### findClosestMessageNode(element) [lines 391-404]
Find the closest message node ancestor
**Size:** 14 lines
**Assessment:** ✅ Clean.

### isMessageNode(node) [lines 409-429]
Check if node is a message node
**Size:** 21 lines
**Assessment:** ✅ Clean.

### processMessageNode(node) [lines 434-480]
Process a single message node
**Size:** 47 lines
**Assessment:** ✅ Clean.

### handleUserMessageBuffering(message) [lines 485-502]
Handle buffering of user messages to merge chunks
**Size:** 18 lines
**Assessment:** ✅ Clean.

### flushUserBuffer() [lines 507-527]
Flush the user message buffer to background
**Size:** 21 lines
**Assessment:** ✅ Clean.

### extractMessage(node) [lines 532-577]
Extract message data from DOM node
**Size:** 46 lines
**Assessment:** ✅ Clean.

### isPlaceholder(text) [lines 587-591]
Determine message role (user vs assistant)
**Size:** 5 lines
**Assessment:** ✅ Clean.

### extractConversationId(node) [lines 596-615]
Extract conversation ID from URL or DOM
**Size:** 20 lines
**Assessment:** ✅ Clean.

### sanitizeText(text) [lines 620-631]
Sanitize text content
**Size:** 12 lines
**Assessment:** ✅ Clean.

### generateMessageId(content, role) [lines 636-645]
Generate deterministic message ID from content + role (FNV-1a hash)
**Size:** 10 lines
**Assessment:** ✅ Clean.

### sendToBackground(message) [lines 650-656]
Send message to background script
**Size:** 7 lines
**Assessment:** ✅ Clean.

### stopObserver() [lines 661-667]
Stop the observer
**Size:** 7 lines
**Assessment:** ✅ Clean.

### scheduleRestart() [lines 672-693]
Schedule observer restart with exponential backoff
**Size:** 22 lines
**Assessment:** ✅ Clean.

### notifyBackgroundObserverStatus(status) [lines 698-702]
Notify background of observer status
**Size:** 5 lines
**Assessment:** ✅ Clean.

### log(...args) [lines 707-711]
Logging utilities
**Size:** 5 lines
**Assessment:** ✅ Clean.

### logError(...args) [lines 713-715]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### enableDebug() [lines 720-723]
Enable debug mode
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getHealth() [lines 728-734]
Get observer health status
**Size:** 7 lines
**Assessment:** ✅ Clean.

### handleCommand(command) [lines 750-775]
**Size:** 26 lines
**Assessment:** ✅ Clean.

### scanExistingMessages() [lines 780-822]
Scan existing messages in the DOM (Recovery Mode)
**Size:** 43 lines
**Assessment:** ✅ Clean.

### logStructure(container) [lines 827-839]
Log DOM structure for debugging
**Size:** 13 lines
**Assessment:** ✅ Clean.

### determineRole(node) [lines 846-880]
... (rest of file)
**Size:** 35 lines
**Assessment:** ✅ Clean.

## Notes & TODOs
- **NOTE** (line 536): We now allow assistant messages for DOM capture (needed for mobile voice sync)
