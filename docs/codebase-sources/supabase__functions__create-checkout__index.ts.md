# supabase/functions/create-checkout/index.ts

**Lines:** 154 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** auth-tokens, entry-point, rls, supabase, typescript

## Purpose
Supabase Edge Function: create-checkout Purpose: Create Stripe Checkout session for subscription purchases Features: - Creates/retrieves Stripe customer ID - Supports beta coupons (100% off forever) - Returns Checkout URL for redirect IMPORTANT: This endpoint requires JWT auth (verify_jwt=true in co

## Dependencies
- `https://esm.sh/stripe@14?target=denonext` (external): Stripe
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/headers.ts` (local): securityHeaders

## Notes & TODOs
- **NOTE** (line 118): Can't use both discounts and allow_promotion_codes
