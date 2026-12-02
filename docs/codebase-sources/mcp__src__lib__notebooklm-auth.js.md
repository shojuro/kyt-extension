# mcp/src/lib/notebooklm-auth.js

**Lines:** 499 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** crypto, deduplication, fetch-api, javascript

## Purpose
NotebookLM authentication manager. Security model: - User authenticates via Playwright browser (owned by K.Y.T., no third-party dependency) - Only minimum required cookies are extracted (Google auth cookies) - Cookies are encrypted at rest with AES-256-GCM + PBKDF2 (user-provided passphrase) - Decry

## Dependencies
- `fs` (external): readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync
- `path` (external): join
- `os` (external): homedir
- `node:crypto` (external): randomBytes, scryptSync, createCipheriv, createDecipheriv

## Exports (Public API)
- **getEffectivePassphrase** (function) — line 140
- **migrateToAutoKey** (function) — line 161
- **login** (function) — line 294
- **importCookies** (function) — line 396
- **getAuth** (function) — line 439
- **clearAuthCache** (function) — line 468
- **isAuthConfigured** (function) — line 475
- **deleteAuth** (function) — line 482
- **__testing__** (const) — line 490

## Functions

### encryptData(data, passphrase) [lines 56-69]
Encrypt JSON data with a passphrase using AES-256-GCM.
**Size:** 14 lines
**Assessment:** ✅ Clean.

### decryptData(base64Data, passphrase) [lines 77-95]
Decrypt data encrypted by encryptData().
**Size:** 19 lines
**Assessment:** ✅ Clean.

### ensureKytDir() [lines 99-103]
--- Cookie persistence ---
**Size:** 5 lines
**Assessment:** ✅ Clean.

### ensureAutoKey() [lines 114-131]
--- Auto-key management ---
**Size:** 18 lines
**Assessment:** ✅ Clean.

### getEffectivePassphrase(explicitPassphrase) [lines 140-152]
Resolve the effective passphrase for cookie encryption/decryption.
**Size:** 13 lines
**Assessment:** ✅ Clean.

### migrateToAutoKey(oldPassphrase) [lines 161-180]
Migrate from passphrase-encrypted cookies to auto-key encryption.
**Size:** 20 lines
**Assessment:** ✅ Clean.

### saveCookies(cookies, passphrase) [lines 191-199]
--- Cookie persistence ---
**Size:** 9 lines
**Assessment:** ✅ Clean.

### loadCookies(passphrase) [lines 208-218]
Load and decrypt cookies from disk.
**Size:** 11 lines
**Assessment:** ✅ Clean.

### buildCookieHeader(cookies) [lines 228-240]
Build a Cookie header string from cookie array.
**Size:** 13 lines
**Assessment:** ✅ Clean.

### fetchTokens(cookieHeader) [lines 246-274]
Fetch NotebookLM homepage and extract CSRF + session tokens.
**Size:** 29 lines
**Assessment:** ✅ Clean.

### login({ passphrase, playwrightCall, timeoutMs = 120_000 }) [lines 294-383]
Login to NotebookLM via Playwright browser.
**Size:** 90 lines
**Assessment:** 🟡 Moderate length (90 lines).

### importCookies(cookieString, passphrase) [lines 396-427]
Import cookies from a manually-provided cookie string.
**Size:** 32 lines
**Assessment:** ✅ Clean.

### getAuth(passphrase, forceRefresh = false) [lines 439-463]
Get authenticated session (cookies + tokens).
**Size:** 25 lines
**Assessment:** ✅ Clean.

### clearAuthCache() [lines 468-470]
Clear cached auth (call on 401/403 before retry).
**Size:** 3 lines
**Assessment:** ✅ Clean.

### isAuthConfigured() [lines 475-477]
Check if encrypted auth file exists on disk.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### deleteAuth() [lines 482-487]
Delete stored auth data.
**Size:** 6 lines
**Assessment:** ✅ Clean.
