# supabase/functions/_shared/context-generator.ts

**Lines:** 174 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** anthropic, embeddings, rate-limiting, typescript

## Purpose
Context Generator Module - Contextual Retrieval for KYT Memory Purpose: Generate LLM context summaries for conversation chunks before embedding. Framework: Uses Claude Haiku 4.5 for context generation. Date: 2026-02-22 Implements Anthropic's Contextual Retrieval technique adapted for conversations: 

## Dependencies
- `./anthropic-client.ts` (local): AnthropicClient, type ClientContext

## Exports (Public API)
- **generateChunkContext** (function) — line 101
- **generateContextBatch** (function) — line 154

## Functions

### buildContextPrompt(input: ContextGeneratorInput) [lines 62-92]
Build the user prompt for context generation.
**Size:** 31 lines
**Assessment:** ✅ Clean.

### truncated(surroundingChunks.map((chunk, i) [lines 76-81]
**Size:** 6 lines
**Assessment:** ✅ Clean.
