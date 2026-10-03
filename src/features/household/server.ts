/**
 * The household feature's **server-side** public surface.
 *
 * Kept separate from `index.ts` because these are plain functions, not server
 * functions: the bundler cannot strip them, so importing them from a route or a
 * component would drag the Supabase server client — and with it
 * `@tanstack/react-start/server` — into the client bundle.
 *
 * Other features' server and db layers import the guard from here.
 */
export { findHouseholdById } from "./db/household-queries";
export { requireHousehold } from "./server/require-household";
export { requireMembership } from "./services/tenancy";
export { type Ctx, isAdmin } from "./types";
