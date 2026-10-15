import { createServerFn } from "@tanstack/react-start";
import {
	ensureProfile,
	getCurrentUser,
	readLocaleCookie,
	requireUser,
} from "~/features/auth/server";
import type { Locale } from "~/shared/i18n";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	acceptInviteSchema,
	createHouseholdSchema,
	createInviteSchema,
} from "../schema";
import { createHousehold, listHouseholds } from "../services/household-service";
import { acceptInvite, createInvite } from "../services/invite-service";
import { requireHousehold } from "./require-household";

export type Session = {
	userId: string;
	email: string | null;
	displayName: string | null;
	locale: Locale;
	households: Awaited<ReturnType<typeof listHouseholds>>;
};

async function buildSession(): Promise<Session> {
	const user = await requireUser();
	const profile = await ensureProfile(user);
	return {
		userId: user.id,
		email: user.email,
		displayName: user.displayName,
		locale: profile.locale,
		households: await listHouseholds(user.id),
	};
}

/** The session shape every authenticated route needs: who, and which households. */
export const getSession = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.handler(buildSession);

/**
 * Same, but `null` instead of a throw when signed out — route loaders need to
 * decide where to send someone, not to blow up.
 */
export const getSessionOrNull = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.handler(async (): Promise<Session | null> => {
		const user = await getCurrentUser();
		if (!user) return null;
		return buildSession();
	});

export const createHouseholdFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => createHouseholdSchema.parse(data))
	.handler(async ({ data }) => {
		const user = await requireUser();
		const profile = await ensureProfile(user);
		const ctx = await createHousehold(user.id, {
			name: data.name,
			// Seed collection names in the language the user is looking at.
			locale: readLocaleCookie() ?? profile.locale,
		});
		return { householdId: ctx.householdId };
	});

export const acceptInviteFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => acceptInviteSchema.parse(data))
	.handler(async ({ data }) => {
		const user = await requireUser();
		await ensureProfile(user);
		const ctx = await acceptInvite(
			{ id: user.id, email: user.email },
			data.code,
		);
		return { householdId: ctx.householdId };
	});

export const createInviteFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => createInviteSchema.parse(data))
	.handler(async ({ data }) => {
		// Never trust the client's householdId — re-verify membership first.
		const ctx = await requireHousehold(data.householdId);
		const invite = await createInvite(ctx, {
			email: data.email ?? null,
			role: data.role,
		});
		return {
			code: invite.code,
			role: invite.role,
			expiresAt: invite.expiresAt.toISOString(),
		};
	});
