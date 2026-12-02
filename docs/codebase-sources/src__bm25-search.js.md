# src/bm25-search.js

**Lines:** 231 | **Language:** JavaScript | **Subsystem:** search
**Tags:** javascript

## Purpose
KYT Phase 3: BM25 Keyword Search Implements Best Matching 25 (BM25) ranking algorithm for keyword-based search Complements semantic search for short queries and exact keyword matches User's test markers ("@@@", "K.Y.T.") are short keywords where BM25 excels Phase 3 Strategy: - BM25 weight 0.7 for qu

## Exports (Public API)
- **searchBM25** (function) — line 110
- **countQueryWords** (function) — line 177
- **isShortQuery** (function) — line 189
- **getAdaptiveWeights** (function) — line 198
- **debugBM25** (function) — line 215

## Functions

### tokenize(text) [lines 20-28]
Complements semantic search for short queries and exact keyword matches
**Size:** 9 lines
**Assessment:** ✅ Clean.

### calculateTermFrequency(tokens) [lines 35-43]
Calculate term frequency (TF) for a document
**Size:** 9 lines
**Assessment:** ✅ Clean.

### calculateIDF(term, corpus) [lines 54-64]
Calculate inverse document frequency (IDF) for a term across corpus
**Size:** 11 lines
**Assessment:** ✅ Clean.

### df(corpus.filter(doc) [lines 58-70]
Count documents containing this term
**Size:** 13 lines
**Assessment:** ✅ Clean.

### calculateBM25Score(queryTerms, doc, corpusStats, k1 = 1.5, b = 0.75) [lines 77-97]
Calculate BM25 score for a single document
**Size:** 21 lines
**Assessment:** ✅ Clean.

### searchBM25(query, messages, options = {}) [lines 110-170]
Perform BM25 keyword search on messages
**Size:** 61 lines
**Assessment:** 🟡 Moderate length (61 lines).

### corpus(messages.map(msg) [lines 130-140]
Build corpus (tokenize and calculate TF for all documents)
**Size:** 11 lines
**Assessment:** ✅ Clean.

### avgDocLength(corpus.reduce((sum, doc) [lines 143-149]
Calculate corpus statistics
**Size:** 7 lines
**Assessment:** ✅ Clean.

### scoredResults(corpus.map(doc) [lines 154-161]
Score all documents
**Size:** 8 lines
**Assessment:** ✅ Clean.

### countQueryWords(query) [lines 177-179]
Count words in query (for adaptive weighting)
**Size:** 3 lines
**Assessment:** ✅ Clean.

### isShortQuery(query) [lines 189-191]
Determine if query is short (keyword-focused) or long (natural language)
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getAdaptiveWeights(query) [lines 198-207]
Get adaptive weights for hybrid search based on query length
**Size:** 10 lines
**Assessment:** ✅ Clean.

### debugBM25(query, messages, topK = 10) [lines 215-230]
Test/debug: Show BM25 scores for query
**Size:** 16 lines
**Assessment:** ✅ Clean.
