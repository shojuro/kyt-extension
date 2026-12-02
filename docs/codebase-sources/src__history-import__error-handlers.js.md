# src/history-import/error-handlers.js

**Lines:** 137 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** javascript, rate-limiting

## Purpose
@typedef {Object} ErrorHandler @property {'prompt_reauth' | 'backoff' | 'retry' | 'save_progress_retry_later' | 'fail'} action @property {string} [message] @property {number} [delayMs] @property {number} [maxRetries] @property {number[]} [backoffMs] @property {boolean} [fallbackToZip] /

## Exports (Public API)
- **ERROR_HANDLERS** (const) — line 22
- **handleError** (function) — line 86

## Functions

### handleError(error, context) [lines 86-136]
Handle API errors
**Size:** 51 lines
**Assessment:** 🟡 Moderate length (51 lines).
