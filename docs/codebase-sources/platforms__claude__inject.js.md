# platforms/claude/inject.js

**Lines:** 417 | **Language:** JavaScript | **Subsystem:** claude-capture
**Tags:** anthropic, deduplication, javascript, rls

## Purpose
KYT Memory Extension - Claude Inject Script This script runs in the PAGE CONTEXT (not content script context) allowing it to wrap fetch at the same level as other page scripts. Platform: Claude /

## Classes
### MessageDeduplicator [lines 21-120]
100 lines

## Functions

### constructor(options = {}) [lines 22-32]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### shouldCapture(content, captureMethod) [lines 34-62]
**Size:** 29 lines
**Assessment:** ✅ Clean.

### getConfidence(method) [lines 64-67]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### normalizeContent(content) [lines 69-71]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### hashContent(content) [lines 73-81]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### cleanup() [lines 83-97]
**Size:** 15 lines
**Assessment:** ✅ Clean.

### getStats() [lines 99-107]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### resetStats() [lines 109-111]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### destroy() [lines 113-119]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### processClaudeConversation(response) [lines 222-276]
Process full conversation from JSON response (mobile sync capture)
**Size:** 55 lines
**Assessment:** 🟡 Moderate length (55 lines).

### messages([...response.chat_messages].sort((a, b) [lines 231-233]
Sort by created_at timestamp
**Size:** 3 lines
**Assessment:** ✅ Clean.
