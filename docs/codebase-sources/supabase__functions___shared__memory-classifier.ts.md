# supabase/functions/_shared/memory-classifier.ts

**Lines:** 347 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** anthropic, openai, typescript

## Purpose
Memory Classifier Module Purpose: Server-side classification of conversation memories for gravity scoring Framework: Holmes-Rahe Life Change Scale (impact) + Aron's 36 Questions (intimacy) + Russell's Circumplex Model of Affect (valence/arousal) LLM: Claude Haiku 4.5 (migrated from GPT-4o-mini) SECU

## Dependencies
- `./anthropic-client.ts` (local): AnthropicClient, type ClientContext

## Exports (Public API)
- **classifyMemory** (function) — line 34
- **classifyMemoryBatch** (function) — line 224
- **validateClassification** (function) — line 256

## Functions

### flaggedKeywords(emotion_keywords.filter(k) [lines 109-112]
Monitor LLM output quality — log non-standard terms without rejecting
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getClassifierSystemPrompt() [lines 128-199]
System prompt with classification guidelines
**Size:** 72 lines
**Assessment:** 🟡 Moderate length (72 lines).

### buildClassifierPrompt(data: ClassifierPromptData) [lines 204-217]
Build user prompt with conversation context
**Size:** 14 lines
**Assessment:** ✅ Clean.

### validateClassification(result: ClassificationResult) [lines 256-288]
Validation helper: Check if classification result is reasonable
**Size:** 33 lines
**Assessment:** ✅ Clean.
