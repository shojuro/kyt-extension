# src/utils/crypto.js

**Lines:** 219 | **Language:** JavaScript | **Subsystem:** utils
**Tags:** crypto, javascript, openai

## Purpose
KYT Crypto Utilities Provides AES-GCM encryption/decryption and PBKDF2 key derivation. Used for securing the local retry queue. /

## Exports (Public API)
- **deriveKey** (function) — line 21
- **encrypt** (function) — line 56
- **decrypt** (function) — line 86
- **generateSalt** (function) — line 137
- **deriveKeyFromPassword** (function) — line 147
- **encryptConfig** (function) — line 181
- **decryptConfig** (function) — line 207

## Functions

### deriveKey(secret) [lines 21-47]
Derive an encryption key from a secret (e.g., OpenAI API Key)
**Size:** 27 lines
**Assessment:** ✅ Clean.

### encrypt(data, key) [lines 56-76]
Encrypt data using AES-GCM
**Size:** 21 lines
**Assessment:** ✅ Clean.

### decrypt(ciphertext, iv, key) [lines 86-105]
Decrypt data using AES-GCM
**Size:** 20 lines
**Assessment:** ✅ Clean.

### arrayBufferToBase64(buffer) [lines 108-116]
Helper: ArrayBuffer to Base64
**Size:** 9 lines
**Assessment:** ✅ Clean.

### base64ToArrayBuffer(base64) [lines 119-127]
Helper: Base64 to ArrayBuffer
**Size:** 9 lines
**Assessment:** ✅ Clean.

### generateSalt() [lines 137-139]
============================================
**Size:** 3 lines
**Assessment:** ✅ Clean.

### deriveKeyFromPassword(password, salt) [lines 147-173]
Derive a key from password with custom salt
**Size:** 27 lines
**Assessment:** ✅ Clean.

### encryptConfig(config, password) [lines 181-197]
Encrypt API configuration with password (includes random salt)
**Size:** 17 lines
**Assessment:** ✅ Clean.

### decryptConfig(salt, iv, ciphertext, password) [lines 207-218]
Decrypt API configuration with password
**Size:** 12 lines
**Assessment:** ✅ Clean.
