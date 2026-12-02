# supabase/functions/_shared/conversation-chunker.ts

**Lines:** 297 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** auth-tokens, embeddings, hyde, openai, rls, supabase, typescript

## Purpose
Conversation Chunker - TypeScript Version Converts raw messages into conversation-turn chunks for context-aware search. Strategy: - Group messages by conversation_id - Pair user-assistant messages into "turns" - Chunk turns with sliding window (5 turns, 2 overlap) - Format as: "User: ...\nAssistant:

## Exports (Public API)
- **messagesToTurnChunks** (function) — line 218
- **getChunkingStats** (function) — line 264

## Functions

### groupByConversation(messages: RawMessage[]) [lines 64-81]
=============================================================================
**Size:** 18 lines
**Assessment:** ✅ Clean.

### pairIntoTurns(messages: RawMessage[]) [lines 89-119]
Pair user-assistant messages into turns
**Size:** 31 lines
**Assessment:** ✅ Clean.

### extractTopics(content: string) [lines 128-143]
Extract topics from turn content (simple keyword extraction)
**Size:** 16 lines
**Assessment:** ✅ Clean.

### getChunkingStats(chunks: TurnChunk[]) [lines 264-296]
Get summary statistics for chunking results
**Size:** 33 lines
**Assessment:** ✅ Clean.
