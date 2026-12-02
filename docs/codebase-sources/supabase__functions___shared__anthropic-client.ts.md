# supabase/functions/_shared/anthropic-client.ts

**Lines:** 253 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** anthropic, fetch-api, hyde, rate-limiting, typescript

## Purpose
Anthropic Client for K.Y.T. LLM Operations Unified client for Claude Haiku 4.5 chat completions. Used across all server-side LLM call sites: intent classification, HyDE generation, context generation, memory classification, entity extraction. Supports both text and JSON completions (via prefill tric

## Dependencies
- `./utils.ts` (local): retryWrapper, CostMonitor, Logger

## Exports (Public API)
- **AnthropicClient** (class) — line 27

## Classes
### AnthropicClient [lines 27-27]
1 lines

## Functions

### constructor(apiKey: string, context: ClientContext = {}) [lines 33-36]
**Size:** 4 lines
**Assessment:** ✅ Clean.
