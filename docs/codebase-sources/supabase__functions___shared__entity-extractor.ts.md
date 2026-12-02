# supabase/functions/_shared/entity-extractor.ts

**Lines:** 947 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** anthropic, deduplication, embeddings, openai, rate-limiting, rls, supabase, typescript

## Purpose
Entity Extractor Module - Relationship-Aware Version Purpose: Extract named entities with relationships from conversation content Framework: Uses Claude Haiku 4.5 for entity recognition (migrated from GPT-4o-mini) Date: 2025-11-25 Key Feature: Relationship-aware canonical naming for disambiguation E

## Dependencies
- `./anthropic-client.ts` (local): AnthropicClient, type ClientContext

## Exports (Public API)
- **extractEntities** (function) — line 525
- **saveEntitiesWithMentions** (function) — line 681
- **savePreferences** (function) — line 856

## Functions

### stripInjectionBlocks(content: string) [lines 419-455]
Strip K.Y.T. injection blocks from user content.
**Size:** 37 lines
**Assessment:** ✅ Clean.

### stripAssistantContent(content: string) [lines 457-476]
**Size:** 20 lines
**Assessment:** ✅ Clean.

### buildExtractionPrompt(data: EntityExtractionData) [lines 478-496]
**Size:** 19 lines
**Assessment:** ✅ Clean.

### normalizeEntityName(text: string) [lines 638-644]
Normalize entity name to standard form
**Size:** 7 lines
**Assessment:** ✅ Clean.

### validateEntityType(type: string) [lines 650-665]
Validate and normalize entity type
**Size:** 16 lines
**Assessment:** ✅ Clean.

### bestMatch(similarEntities.find((s: any) [lines 745-748]
Additional guard: relationship suffix must match to prevent cross-merging
**Size:** 4 lines
**Assessment:** ✅ Clean.

### classifyRelationshipType(entityA: ExtractedEntity, entityB: ExtractedEntity) [lines 914-946]
Classify the relationship type between two entities based on their metadata.
**Size:** 33 lines
**Assessment:** ✅ Clean.
