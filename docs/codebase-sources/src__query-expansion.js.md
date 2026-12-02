# src/query-expansion.js

**Lines:** 270 | **Language:** JavaScript | **Subsystem:** core
**Tags:** javascript

## Purpose
KYT Query Expansion Module Generates format variants for dates, currency, numbers, and names to improve BM25 retrieval recall. /

## Exports (Public API)
- **QueryExpander** (class) — line 7

## Classes
### QueryExpander [lines 7-269]
263 lines

## Functions

### constructor() [lines 8-10]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### expand(query) [lines 17-51]
Main entry point - expand query into variants
**Size:** 35 lines
**Assessment:** ✅ Clean.

### expandDates(query) [lines 56-113]
Expand date formats (ISO, US, European, Month Names)
**Size:** 58 lines
**Assessment:** 🟡 Moderate length (58 lines).

### expandCurrency(query) [lines 118-155]
Expand currency formats ($1,200 vs $1200 vs 1200.00)
**Size:** 38 lines
**Assessment:** ✅ Clean.

### expandNumbers(query) [lines 160-192]
Expand number formats (units, commas)
**Size:** 33 lines
**Assessment:** ✅ Clean.

### expandNames(query) [lines 197-232]
Expand names (Titles)
**Size:** 36 lines
**Assessment:** ✅ Clean.

### monthToNumber(month) [lines 235-251]
Helpers
**Size:** 17 lines
**Assessment:** ✅ Clean.

### numberToMonth(num) [lines 253-257]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### normalizeMonthName(month) [lines 259-268]
**Size:** 10 lines
**Assessment:** ✅ Clean.
