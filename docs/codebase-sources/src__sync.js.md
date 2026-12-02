# src/sync.js

**Lines:** 200 | **Language:** JavaScript | **Subsystem:** sync
**Tags:** chrome-storage, embeddings, javascript, openai, supabase

## Purpose
KYT Day 2: Sync Service Syncs messages from Chrome storage to Supabase with OpenAI embeddings - Reads messages from chrome.storage.local - Generates embeddings via OpenAI API - Batch inserts to Supabase (handles duplicates) - Tracks sync status /

## Dependencies
- `@supabase/supabase-js` (external): createClient
- `openai` (external): OpenAI

## Exports (Public API)
- **syncMessages** (function) — line 80
- **getSyncStatus** (function) — line 142
- **getMessagesToSync** (function) — line 176

## Functions

### generateEmbedding(text) [lines 28-41]
Generate embedding for a single text
**Size:** 14 lines
**Assessment:** ✅ Clean.

### generateEmbeddingsBatch(texts) [lines 49-73]
Generate embeddings for multiple texts in batch
**Size:** 25 lines
**Assessment:** ✅ Clean.

### syncMessages(messages) [lines 80-136]
Sync messages from Chrome storage to Supabase
**Size:** 57 lines
**Assessment:** 🟡 Moderate length (57 lines).

### texts(messages.map(m) [lines 96-109]
**Size:** 14 lines
**Assessment:** ✅ Clean.

### messagesWithEmbeddings(messages.map((msg, idx) [lines 100-109]
Step 2: Prepare data for insertion
**Size:** 10 lines
**Assessment:** ✅ Clean.

### getSyncStatus() [lines 142-169]
Get sync status from Supabase
**Size:** 28 lines
**Assessment:** ✅ Clean.

### getMessagesToSync(localMessages) [lines 176-199]
Check which messages need syncing (not yet in Supabase)
**Size:** 24 lines
**Assessment:** ✅ Clean.

### existingIds(new Set(existingMessages.map(m) [lines 185-190]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### newMessages(localMessages.filter(m) [lines 188-190]
Filter out messages that already exist
**Size:** 3 lines
**Assessment:** ✅ Clean.
