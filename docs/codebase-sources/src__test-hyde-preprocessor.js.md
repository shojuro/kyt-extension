# src/test-hyde-preprocessor.js

**Lines:** 218 | **Language:** JavaScript | **Subsystem:** core
**Tags:** embeddings, hyde, javascript, openai, rls, supabase, test

## Purpose
KYT HyDE Preprocessor Tests Tests hypothetical question generation for conversation chunks. Run: node src/test-hyde-preprocessor.js Phase 8: HyDE Preprocessing Testing /

## Dependencies
- `./hyde-preprocessor.js` (local): generateHypotheticalQuestions, batchProcessHyDE

## Functions

### runTests() [lines 50-211]
Run all tests
**Size:** 162 lines
**Assessment:** 🟡 Long (162 lines). Consider extracting sub-routines.

### hasKeyword(keywords.some(kw) [lines 147-153]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### firstWords(result.questions.map(q) [lines 161-164]
Check 2: Questions should be diverse (not all starting with same word)
**Size:** 4 lines
**Assessment:** ✅ Clean.

### validLengths(result.questions.filter(q) [lines 172-175]
Check 3: Questions should be reasonable length (5-30 words)
**Size:** 4 lines
**Assessment:** ✅ Clean.
