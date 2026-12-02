# supabase/functions/_shared/hyde-generator.ts

**Lines:** 180 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** anthropic, embeddings, hyde, openai, typescript

## Purpose
HyDE (Hypothetical Document Embeddings) Generator Generates hypothetical conversation documents that would answer a query. Uses conversation format to match the stored chat_turns data. LLM: Claude Haiku 4.5 (migrated from OpenAI GPT-4o-mini) Key insight: The hypothetical document is semantically clo

## Dependencies
- `./anthropic-client.ts` (local): AnthropicClient, type ClientContext
- `./utils.ts` (local): Logger

## Exports (Public API)
- **generateHypotheticalDocument** (function) — line 41
- **generateHyDEWithFallback** (function) — line 135
- **shouldSkipHyDE** (function) — line 158

## Functions

### hasAnyTerm(queryTerms.some((t: string) [lines 95-103]
**Size:** 9 lines
**Assessment:** ✅ Clean.
