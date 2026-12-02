# supabase/functions/_shared/quality-penalties.ts

**Lines:** 719 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** anthropic, openai, typescript

## Purpose
Quality Penalties — Server-side retrieval quality filters Ported from src/context-retrieval.js + src/assistant-quality-detector.js to unify retrieval quality between Chrome extension and MCP consumers. Applied AFTER reranking, BEFORE confidence filter in the pipeline: ... rerank → quality penalties 

## Dependencies
- `./utils.ts` (local): Logger

## Exports (Public API)
- **applyQualityPenalties** (function) — line 647
- **__testing__** (const) — line 692

## Functions

### detectDeflection(content: string, role: string) [lines 242-294]
============================================================================
**Size:** 53 lines
**Assessment:** 🟡 Moderate length (53 lines).

### allInOpening(isLong && matches.every(m) [lines 274-291]
**Size:** 18 lines
**Assessment:** ✅ Clean.

### extractAssistantBlocks(content: string) [lines 300-311]
Extract assistant blocks from mixed-role content.
**Size:** 12 lines
**Assessment:** ✅ Clean.

### applyDeflectionPenalty(items: ScoredCandidate[], requestId?: string) [lines 318-348]
1. Deflection penalty (0.145x–0.73x)
**Size:** 31 lines
**Assessment:** ✅ Clean.

### applyMetaConversationPenalty(items: ScoredCandidate[], query: string, requestId?: string) [lines 354-369]
2. Meta-conversation penalty (0.3x)
**Size:** 16 lines
**Assessment:** ✅ Clean.

### queryIsAboutKYT(KYT_QUERY_PATTERNS.some(p) [lines 355-359]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### applyDiagnosticPenalty(items: ScoredCandidate[], query: string, requestId?: string) [lines 375-390]
3. Diagnostic penalty (0.5x)
**Size:** 16 lines
**Assessment:** ✅ Clean.

### queryIsAboutRetrieval(RETRIEVAL_QUERY_PATTERNS.some(p) [lines 376-380]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### applyStoredDataEchoPenalty(items: ScoredCandidate[], requestId?: string) [lines 396-426]
4. Echo penalty (0.5x–0.9x)
**Size:** 31 lines
**Assessment:** 🟡 Deep nesting (indent 26). Consider early returns or extraction.

### filterBareQuestions(items: ScoredCandidate[], requestId?: string) [lines 432-443]
5. Bare question filter (hard drop)
**Size:** 12 lines
**Assessment:** ✅ Clean.

### applyRecursionGuard(items: ScoredCandidate[], requestId?: string) [lines 449-461]
6. Recursion guard (hard drop)
**Size:** 13 lines
**Assessment:** ✅ Clean.

### hasHeader(INJECTION_HEADERS.some(h) [lines 452-458]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### hasArtifact(INJECTION_ARTIFACTS.some(a) [lines 453-458]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### hasNested(NESTED_MARKERS.some(m) [lines 454-458]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### applyRecencyMultiplier(items: ScoredCandidate[], requestId?: string) [lines 468-486]
7. Recency multiplier
**Size:** 19 lines
**Assessment:** ✅ Clean.

### filterMetaFlagged(items: ScoredCandidate[], requestId?: string) [lines 492-500]
8. Meta flag filter (hard drop)
**Size:** 9 lines
**Assessment:** ✅ Clean.

### filterClaudeCodeArtifacts(items: ScoredCandidate[], requestId?: string) [lines 507-516]
9. Claude Code artifact filter (hard drop)
**Size:** 10 lines
**Assessment:** ✅ Clean.

### filterRawJsonMetadata(items: ScoredCandidate[], requestId?: string) [lines 523-523]
10. Raw JSON metadata filter (hard drop)
**Size:** 1 lines
**Assessment:** ✅ Clean.

### applySubstancePenalty(items: ScoredCandidate[], requestId?: string) [lines 545-604]
11. Substance scorer (drop/penalty)
**Size:** 60 lines
**Assessment:** 🟡 Moderate length (60 lines).

### hasHighSubstance(HIGH_SUBSTANCE_PATTERNS.some(p) [lines 562-583]
**Size:** 22 lines
**Assessment:** ✅ Clean.

### hasLowSubstance(LOW_SUBSTANCE_PATTERNS.some(p) [lines 563-583]
**Size:** 21 lines
**Assessment:** ✅ Clean.

### applyResearchPenalty(items: ScoredCandidate[], requestId?: string) [lines 614-622]
============================================================================
**Size:** 9 lines
**Assessment:** ✅ Clean.
