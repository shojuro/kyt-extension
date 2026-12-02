# src/recent-topic-cache.js

**Lines:** 154 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-storage, deduplication, embeddings, javascript

## Purpose
Recent Topic Cache Maintains a rolling cache of the last N topic entities extracted from saved messages, per platform. Used by the retrieval pipeline to boost recent topics for vague/implicit queries where the embedding alone is insufficient. Storage: chrome.storage.local key 'kyt_recent_topics' For

## Exports (Public API)
- **extractTopicWords** (function) — line 55
- **updateRecentTopics** (function) — line 75
- **getRecentTopics** (function) — line 119

## Functions

### extractTopicWords(content, role) [lines 55-66]
Extract likely topic words from a message.
**Size:** 12 lines
**Assessment:** ✅ Clean.

### updateRecentTopics(content, role, platform) [lines 75-110]
Update the recent topic cache after a message is saved.
**Size:** 36 lines
**Assessment:** ✅ Clean.

### existing(cache[platform].find(t) [lines 91-96]
Update existing or add new
**Size:** 6 lines
**Assessment:** ✅ Clean.

### getRecentTopics(platform = null) [lines 119-153]
Read recent topics for entity boosting.
**Size:** 35 lines
**Assessment:** ✅ Clean.
