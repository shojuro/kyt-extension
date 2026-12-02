# src/search.js

**Lines:** 226 | **Language:** JavaScript | **Subsystem:** search
**Tags:** embeddings, javascript, openai, supabase

## Purpose
KYT Day 2: Search Service Performs vector similarity search on stored messages - Generates query embedding via OpenAI - Queries Supabase with vector similarity - Returns ranked results by relevance /

## Dependencies
- `@supabase/supabase-js` (external): createClient
- `openai` (external): OpenAI

## Exports (Public API)
- **searchMessages** (function) — line 52
- **findSimilarMessages** (function) — line 107
- **getConversationContext** (function) — line 150
- **advancedSearch** (function) — line 179

## Functions

### generateQueryEmbedding(query) [lines 27-40]
Generate embedding for search query
**Size:** 14 lines
**Assessment:** ✅ Clean.

### searchMessages(query, options = {}) [lines 52-98]
Search messages by semantic similarity
**Size:** 47 lines
**Assessment:** ✅ Clean.

### findSimilarMessages(messageId, limit = 5) [lines 107-141]
Search for messages semantically similar to a given message
**Size:** 35 lines
**Assessment:** ✅ Clean.

### similarMessages(data.filter(m) [lines 131-133]
Filter out the reference message itself
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getConversationContext(conversationId, limit = 20) [lines 150-167]
Get conversation context for a message
**Size:** 18 lines
**Assessment:** ✅ Clean.

### advancedSearch(searchParams) [lines 179-225]
Advanced search with multiple filters and options
**Size:** 47 lines
**Assessment:** ✅ Clean.
