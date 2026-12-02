# src/edge-sync.js

**Lines:** 104 | **Language:** JavaScript | **Subsystem:** sync
**Tags:** chrome-storage, embeddings, javascript, openai, rate-limiting, supabase

## Purpose
Sync messages via save_chat_turn_batch edge function. For authenticated users, this replaces the client-side HuggingFace embedding generation + direct REST inserts in browser-sync.js.  The edge function handles embeddings, classification, and entity extraction server-side. /

## Dependencies
- `./api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **syncViaEdgeFunction** (function) — line 21

## Functions

### syncViaEdgeFunction(messages, options = {}) [lines 21-103]
Sync messages to Supabase via the save_chat_turn_batch edge function.
**Size:** 83 lines
**Assessment:** 🟡 Moderate length (83 lines).

### turns(batch.map((msg) [lines 46-55]
Convert to edge function format
**Size:** 10 lines
**Assessment:** ✅ Clean.
