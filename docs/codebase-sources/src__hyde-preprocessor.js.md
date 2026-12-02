# src/hyde-preprocessor.js

**Lines:** 346 | **Language:** JavaScript | **Subsystem:** core
**Tags:** anthropic, auth-tokens, embeddings, fetch-api, hyde, javascript, openai, rate-limiting, supabase

## Purpose
KYT HyDE (Hypothetical Document Embeddings) Preprocessor Generates hypothetical questions for conversation-turn chunks. Improves retrieval quality by indexing what users MIGHT ask about the content. LLM: GPT-4.1-mini via llm_completion edge function (cost optimization for dev). Production target: Cl

## Dependencies
- `./api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **generateHypotheticalQuestions** (function) — line 40
- **batchProcessHyDE** (function) — line 213
- **updateChatTurnsWithHyDE** (function) — line 290

## Functions

### generateHypotheticalQuestions(turnChunk, _unused, questionCount = 3) [lines 40-110]
Generate hypothetical questions for a conversation turn chunk
**Size:** 71 lines
**Assessment:** 🟡 Moderate length (71 lines).

### buildHyDEPrompt(turnChunk, questionCount) [lines 119-156]
Build HyDE prompt for question generation
**Size:** 38 lines
**Assessment:** ✅ Clean.

### parseQuestions(questionsText, expectedCount) [lines 170-197]
Parse questions from LLM response
**Size:** 28 lines
**Assessment:** ✅ Clean.

### batchProcessHyDE(turnChunks, _unused, options = {}) [lines 213-276]
Batch process turn chunks with HyDE preprocessing
**Size:** 64 lines
**Assessment:** 🟡 Moderate length (64 lines).

### updateChatTurnsWithHyDE(processedChunks, config) [lines 290-345]
Update chat_turns table with hypothetical questions
**Size:** 56 lines
**Assessment:** 🟡 Moderate length (56 lines).
