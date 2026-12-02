# src/conversation-chunker.js

**Lines:** 293 | **Language:** JavaScript | **Subsystem:** core
**Tags:** auth-tokens, embeddings, hyde, javascript, openai, rls, supabase

## Purpose
KYT Phase 3: Conversation Chunker Converts raw messages into conversation-turn chunks for context-aware search Strategy: - Group messages by conversation_id - Pair user-assistant messages into "turns" - Chunk turns with sliding window (5-7 turns, 2-3 overlap) - Format as: "User: ...\nAssistant: ..."

## Dependencies
- `./utils/normalize-platform.js` (local): normalizePlatform

## Exports (Public API)
- **messagesToTurnChunks** (function) — line 208
- **getChunkingStats** (function) — line 261

## Functions

### groupByConversation(messages) [lines 23-40]
Group messages by conversation ID
**Size:** 18 lines
**Assessment:** ✅ Clean.

### pairIntoTurns(messages) [lines 51-81]
Pair user-assistant messages into turns
**Size:** 31 lines
**Assessment:** ✅ Clean.

### extractTopics(content) [lines 93-108]
Extract topics from turn content (simple keyword extraction)
**Size:** 16 lines
**Assessment:** ✅ Clean.

### chunkTurns(turns, windowSize = 5, overlap = 2) [lines 123-193]
Chunk conversation turns with sliding window
**Size:** 71 lines
**Assessment:** 🟡 Moderate length (71 lines).

### allQuestionsNoAnswers(window.every(turn) [lines 168-172]
Mark chunk as question if ALL user messages are questions AND
**Size:** 5 lines
**Assessment:** ✅ Clean.

### messagesToTurnChunks(messages, userId) [lines 208-254]
Main function: Convert raw messages to turn chunks
**Size:** 47 lines
**Assessment:** ✅ Clean.

### allContentTypes(msgs.map(m) [lines 241-246]
Propagate content_type from source messages if all agree
**Size:** 6 lines
**Assessment:** ✅ Clean.

### getChunkingStats(chunks) [lines 261-292]
Helper: Get summary statistics for chunking results
**Size:** 32 lines
**Assessment:** ✅ Clean.
