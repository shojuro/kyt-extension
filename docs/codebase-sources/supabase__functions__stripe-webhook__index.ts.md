# supabase/functions/stripe-webhook/index.ts

**Lines:** 391 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** auth-tokens, crypto, entry-point, rls, supabase, typescript

## Purpose
Supabase Edge Function: stripe-webhook Purpose: Handle Stripe webhook events for subscription management Features: - Webhook signature verification using Web Crypto API - Idempotent event processing via stripe_events table - Automatic tier sync between Stripe and users table IMPORTANT: This endpoint

## Dependencies
- `https://esm.sh/stripe@14?target=denonext` (external): Stripe
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient

## Functions

### getTierFromPriceId(priceId: string) [lines 43-45]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### handleCheckoutCompleted(session: Stripe.Checkout.Session) [lines 51-107]
============================================================================
**Size:** 57 lines
**Assessment:** 🟡 Moderate length (57 lines).

### handleSubscriptionCreated(subscription: Stripe.Subscription) [lines 109-145]
**Size:** 37 lines
**Assessment:** ✅ Clean.

### handleSubscriptionUpdated(subscription: Stripe.Subscription) [lines 147-184]
**Size:** 38 lines
**Assessment:** ✅ Clean.

### handleSubscriptionDeleted(subscription: Stripe.Subscription) [lines 186-231]
**Size:** 46 lines
**Assessment:** ✅ Clean.

### handleInvoicePaid(invoice: Stripe.Invoice) [lines 233-236]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### handlePaymentFailed(invoice: Stripe.Invoice) [lines 238-261]
**Size:** 24 lines
**Assessment:** ✅ Clean.

## Notes & TODOs
- **TODO** (line 39): Replace with real Pro price ID
- **TODO** (line 40): Replace with real Dev price ID
- **NOTE** (line 259): User keeps tier for now - Stripe will retry payment
