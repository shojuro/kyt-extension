# src/gravity-scorer.js

**Lines:** 88 | **Language:** JavaScript | **Subsystem:** core
**Tags:** anthropic, javascript, openai

## Purpose
KYT Gravity Scorer Implements Priority 3: Gravity/Semantic Decay Purpose: Prioritize memories based on their emotional impact (Holmes-Rahe scale) and apply a logarithmic time decay to ensure important memories stick around. Formula: Score = Impact / (log(Time + 2))^Gravity LLM: GPT-4.1-mini via llm_

## Dependencies
- `./api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **calculateGravityScore** (function) — line 26
- **classifyImpact** (function) — line 47

## Functions

### calculateGravityScore(impact, hoursPassed, gravity = 1.8) [lines 26-40]
Calculate Gravity Score
**Size:** 15 lines
**Assessment:** ✅ Clean.

### classifyImpact(text) [lines 47-87]
Classify Impact using LLM (Holmes-Rahe Scale)
**Size:** 41 lines
**Assessment:** ✅ Clean.
