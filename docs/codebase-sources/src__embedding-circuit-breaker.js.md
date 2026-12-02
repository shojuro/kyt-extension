# src/embedding-circuit-breaker.js

**Lines:** 150 | **Language:** JavaScript | **Subsystem:** embeddings
**Tags:** chrome-storage, circuit-breaker, embeddings, javascript

## Purpose
Shared Circuit Breaker Module Generic factory for circuit breakers persisted in chrome.storage.local. Survives service worker restarts. Used by both embedding and Jina reranker paths. /

## Exports (Public API)
- **createCircuitBreaker** (function) — line 17
- **CIRCUIT_BREAKER_STORAGE_KEY** (const) — line 132
- **COOLDOWN_STEPS** (const) — line 133
- **getEmbeddingCircuitState** (const) — line 138
- **updateEmbeddingCircuitState** (const) — line 139
- **isEmbeddingCircuitOpen** (const) — line 140
- **recordEmbeddingSuccess** (const) — line 141
- **recordEmbeddingFailure** (const) — line 142
- **JINA_CB_STORAGE_KEY** (const) — line 146
- **jinaCB** (const) — line 149

## Functions

### createCircuitBreaker(storageKey, cooldownSteps) [lines 17-128]
Shared Circuit Breaker Module
**Size:** 112 lines
**Assessment:** 🟡 Long (112 lines). Consider extracting sub-routines.

### defaultState() [lines 18-26]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### getState() [lines 28-31]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### updateState(updates) [lines 33-38]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### isOpen() [lines 40-59]
**Size:** 20 lines
**Assessment:** ✅ Clean.

### recordSuccess() [lines 61-70]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### recordFailure(statusCode, message) [lines 72-125]
**Size:** 54 lines
**Assessment:** 🟡 Moderate length (54 lines).
