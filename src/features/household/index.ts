/**
 * The household feature's client-safe public surface: server *functions* (whose
 * handlers the bundler strips) and types. The tenancy guard lives in
 * `./server.ts` — see the note there.
 */
export {
	acceptInviteFn,
	createHouseholdFn,
	createInviteFn,
	getSession,
	getSessionOrNull,
	type Session,
} from "./server/household-fns";
export type { Ctx } from "./types";
