# src/history-import/rate-limiter.js

**Lines:** 57 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** anthropic, javascript, openai, rate-limiting

## Purpose
Token bucket rate limiter - prevents hitting platform rate limits

## Exports (Public API)
- **RateLimiter** (class) — line 9

## Classes
### RateLimiter [lines 9-56]
48 lines

## Functions

### constructor(config) [lines 13-18]
@param {RateLimiterConfig} config
**Size:** 6 lines
**Assessment:** ✅ Clean.

### refill() [lines 20-25]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### acquire() [lines 27-42]
**Size:** 16 lines
**Assessment:** ✅ Clean.
