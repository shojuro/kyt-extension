# src/history-import/tab-fetch.js

**Lines:** 101 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** anthropic, fetch-api, javascript, openai

## Purpose
Tab-proxied fetch for history import. Background service workers in MV3 have their own (empty) cookie jar — they can't use `credentials: 'include'` to piggyback on the user's claude.ai / chatgpt.com session.  This module finds an open tab on the target domain and executes the fetch there (MAIN world

## Exports (Public API)
- **fetchFromTab** (function) — line 23

## Functions

### fetchFromTab(domain, url, options = {}) [lines 23-100]
page's session cookies are available.
**Size:** 78 lines
**Assessment:** 🟡 Moderate length (78 lines).

### timeoutPromise(new Promise((_, reject) [lines 76-77]
Race against timeout
**Size:** 2 lines
**Assessment:** ✅ Clean.
