# src/utils/normalize-platform.js

**Lines:** 40 | **Language:** JavaScript | **Subsystem:** utils
**Tags:** anthropic, javascript, openai

## Purpose
Platform normalization utility. The `chat_turns` table has a CHECK constraint: platform IN ('chatgpt', 'claude', 'cli'). Various code paths produce non-canonical values ('unknown', 'dom_capture', undefined, etc.) that violate the constraint and cause insert failures. This module provides a single no

## Exports (Public API)
- **normalizePlatform** (function) — line 34

## Functions

### normalizePlatform(platform) [lines 34-39]
Normalize a platform value to one of the valid enum values: 'chatgpt' | 'claude' | 'cli' | 'claude-code'.
**Size:** 6 lines
**Assessment:** ✅ Clean.
