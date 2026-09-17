import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "~/db/client";
import { householdInvites } from "~/db/schema";
import {
	prepareTestDatabase,
	resetDatabase,
	TEST_DATABASE_URL,
} from "~/db/testing";
import { upsertProfile } from "~/features/auth/db/profile-queries";
import { ensureProfile } from "~/features/auth/services/profile-service";
import { findCollections } from "~/features/collections/db/collection-queries";
import { ConflictError, ForbiddenError } from "~/shared/lib/errors";
import { deleteInvite, findInvitesForHousehold } from "./db/invite-queries";
import { findMembers } from "./db/membership-queries";
import { createHousehold } from "./services/household-service";
import { acceptInvite, createInvite } from "./services/invite-service";
import { requireMembership } from "./services/tenancy";
import type { Ctx } from "./types";

/**
 * Opt-in: `TEST_DATABASE_URL=<throwaway postgres> pnpm test`.
 *
 * These cover the handful of rules that fail *silently* — a wrong answer looks
 * like a right one until someone notices weeks later. Everything else about this
 * app is verified by using it.
 */
describe.skipIf(!TEST_DATABASE_URL)("household rules", () => {
	let db: Db;
	let alice: Ctx;
	let bob: Ctx;
	let outsider: { id: string; email: string | null };

	beforeAll(async () => {
		db = await prepareTestDatabase();
	}, 60_000);

	afterAll(async () => {
		await resetDatabase(db);
		await db.$client.end();
	});

	beforeEach(async () => {
		await resetDatabase(db);
		const [aliceId, bobId, outsiderId] = [
			randomUUID(),
			randomUUID(),
			randomUUID(),
		];
		for (const id of [aliceId, bobId, outsiderId]) {
			await upsertProfile({ id, displayName: null, locale: "en" }, db);
		}
		alice = await createHousehold(
			aliceId,
			{ name: "Alice Home", locale: "en" },
			db,
		);
		bob = await createHousehold(bobId, { name: "Bob Home", locale: "en" }, db);
		outsider = { id: outsiderId, email: "outsider@example.com" };
	});

	it("creates household, owner membership and seed collections atomically", async () => {
		expect(alice.role).toBe("owner");
		expect(await findMembers(alice, db)).toHaveLength(1);
		expect(await findCollections(alice, db)).toHaveLength(4);
	});

	// The guard is the only thing between two households — there is no RLS (D4).
	it("issues a Ctx only to a real member", async () => {
		await expect(
			requireMembership(alice.userId, alice.householdId, db),
		).resolves.toMatchObject({ role: "owner" });

		await expect(
			requireMembership(alice.userId, bob.householdId, db),
		).rejects.toBeInstanceOf(ForbiddenError);
	});

	it("scopes queries to the Ctx household, ignoring another's ids", async () => {
		const bobInvite = await createInvite(bob, { role: "member" }, db);

		// Alice's own genuine Ctx, Bob's invite code: must be inert.
		expect(await deleteInvite(alice, bobInvite.code, db)).toHaveLength(0);
		expect(await findInvitesForHousehold(bob, db)).toHaveLength(1);
		expect(await findInvitesForHousehold(alice, db)).toHaveLength(0);
		expect(await findMembers(alice, db)).toHaveLength(1);
	});

	it("refuses to invite unless admin, and never mints an owner", async () => {
		await expect(
			createInvite({ ...alice, role: "member" }, { role: "member" }, db),
		).rejects.toBeInstanceOf(ForbiddenError);

		await expect(
			createInvite({ ...alice, role: "admin" }, { role: "owner" }, db),
		).rejects.toBeInstanceOf(ForbiddenError);
	});

	it("turns a valid code into a membership", async () => {
		const invite = await createInvite(alice, { role: "member" }, db);
		const ctx = await acceptInvite(outsider, invite.code, db);

		expect(ctx.householdId).toBe(alice.householdId);
		expect(await findMembers(alice, db)).toHaveLength(2);
	});

	it("refuses an expired invite", async () => {
		const invite = await createInvite(alice, { role: "member" }, db);
		await db
			.update(householdInvites)
			.set({ expiresAt: new Date(Date.now() - 1000) })
			.where(eq(householdInvites.code, invite.code));

		await expect(
			acceptInvite(outsider, invite.code, db),
		).rejects.toBeInstanceOf(ConflictError);
		expect(await findMembers(alice, db)).toHaveLength(1);
	});

	it("lets an invite be used exactly once, even concurrently", async () => {
		const invite = await createInvite(alice, { role: "member" }, db);
		const rival = { id: randomUUID(), email: "rival@example.com" };
		await upsertProfile({ id: rival.id, displayName: null, locale: "en" }, db);

		const results = await Promise.allSettled([
			acceptInvite(outsider, invite.code, db),
			acceptInvite(rival, invite.code, db),
		]);

		expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
		expect(await findMembers(alice, db)).toHaveLength(2);
	});

	it("refuses a restricted invite from the wrong address", async () => {
		const invite = await createInvite(
			alice,
			{ email: "someone-else@example.com", role: "member" },
			db,
		);

		await expect(
			acceptInvite(outsider, invite.code, db),
		).rejects.toBeInstanceOf(ConflictError);
		expect(await findMembers(alice, db)).toHaveLength(1);
	});

	// The UI language comes from here. If it silently ignored the stored value the
	// app would just stay English forever, with nothing to point at.
	it("carries the stored locale out of ensureProfile", async () => {
		const id = randomUUID();
		await upsertProfile({ id, displayName: null, locale: "fr" }, db);

		const profile = await ensureProfile(
			{ id, email: null, displayName: null },
			db,
		);
		expect(profile.locale).toBe("fr");
	});

	it("falls back to English for a locale it does not ship", async () => {
		const id = randomUUID();
		await upsertProfile({ id, displayName: null, locale: "klingon" }, db);

		const profile = await ensureProfile(
			{ id, email: null, displayName: null },
			db,
		);
		expect(profile.locale).toBe("en");
	});
});
