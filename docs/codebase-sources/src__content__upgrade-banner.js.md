# src/content/upgrade-banner.js

**Lines:** 131 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-runtime, javascript

## Purpose
K.Y.T. Upgrade Banner — Content Script (ISOLATED world) Shows a non-intrusive bottom banner when the user hits their daily turn limit. Rendered in Shadow DOM for style isolation from host page. Listens for KYT_TURN_LIMIT_REACHED messages from the background service worker. Dismiss hides the banner f

## Functions

### isDismissed() [lines 17-19]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### setDismissed() [lines 21-23]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### createBanner(used, limit, tier) [lines 25-120]
**Size:** 96 lines
**Assessment:** 🟡 Moderate length (96 lines).
