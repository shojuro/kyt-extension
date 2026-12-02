# src/utils/fetch.js

**Lines:** 29 | **Language:** JavaScript | **Subsystem:** utils
**Tags:** fetch-api, javascript

## Purpose
Fetch with timeout using AbortController. Prevents hung requests from blocking the Chrome message channel or sync pipeline. @param {string} url - URL to fetch @param {Object} options - Standard fetch options @param {number} [timeoutMs=10000] - Timeout in milliseconds @returns {Promise<Response>} Fet

## Exports (Public API)
- **fetchWithTimeout** (function) — line 10

## Functions

### fetchWithTimeout(url, options, timeoutMs = 10000) [lines 10-28]
Fetch with timeout using AbortController.
**Size:** 19 lines
**Assessment:** ✅ Clean.

### timeoutId(setTimeout(() [lines 12-27]
**Size:** 16 lines
**Assessment:** ✅ Clean.
