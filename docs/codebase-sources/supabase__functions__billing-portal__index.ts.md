# supabase/functions/billing-portal/index.ts

**Lines:** 103 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** auth-tokens, entry-point, supabase, typescript

## Purpose
Supabase Edge Function: billing-portal Purpose: Create Stripe Billing Portal session for subscription management Features: - Retrieves Stripe customer ID from database - Creates billing portal session - Returns portal URL for redirect IMPORTANT: This endpoint requires JWT auth (verify_jwt=true in co

## Dependencies
- `https://esm.sh/stripe@14?target=denonext` (external): Stripe
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/headers.ts` (local): securityHeaders
