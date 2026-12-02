# supabase/functions/_shared/huggingface-client.ts

**Lines:** 187 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** anthropic, circuit-breaker, embeddings, fetch-api, typescript

## Dependencies
- `./utils.ts` (local): retryWrapper, CostMonitor

## Exports (Public API)
- **HuggingFaceClient** (class) — line 5

## Classes
### HuggingFaceClient [lines 5-181]
177 lines

## Functions

### norm(Math.sqrt(truncated.reduce((sum, val) [lines 26-31]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### constructor(apiKey: string, context: ClientContext = {}) [lines 31-34]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### totalChars(texts.reduce((sum, t) [lines 116-126]
Log cost (approx $0.0001 per text in batch)
**Size:** 11 lines
**Assessment:** ✅ Clean.

### sortedData(data.data.sort((a: any, b: any) [lines 129-133]
Scaleway returns embeddings sorted by index, but ensure order
**Size:** 5 lines
**Assessment:** ✅ Clean.
