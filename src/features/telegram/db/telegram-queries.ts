import { and, eq, gt, isNotNull } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { householdMembers, profiles } from "~/db/schema";
import type { Ctx } from "~/features/household/server";

export function findTelegramChatId(userId: string, exec: Executor = getDb()) {
	return exec.query.profiles.findFirst({
		columns: { telegramChatId: true },
		where: eq(profiles.id, userId),
	});
}

export function updateTelegramLinkCode(
	userId: string,
	code: string,
	expiresAt: Date,
	exec: Executor = getDb(),
) {
	return exec
		.update(profiles)
		.set({
			telegramLinkCode: code,
			telegramLinkCodeExpiresAt: expiresAt,
			updatedAt: new Date(),
		})
		.where(eq(profiles.id, userId));
}

/**
 * Single use by construction: one UPDATE matches an unexpired code and clears
 * it in the same statement, so two deliveries of the same /start cannot both
 * succeed.
 */
export async function claimTelegramLinkCode(
	code: string,
	chatId: string,
	now: Date,
	exec: Executor = getDb(),
) {
	const [claimed] = await exec
		.update(profiles)
		.set({
			telegramChatId: chatId,
			telegramLinkCode: null,
			telegramLinkCodeExpiresAt: null,
			updatedAt: now,
		})
		.where(
			and(
				eq(profiles.telegramLinkCode, code),
				gt(profiles.telegramLinkCodeExpiresAt, now),
			),
		)
		.returning({ locale: profiles.locale });
	return claimed;
}

export function clearTelegramChat(userId: string, exec: Executor = getDb()) {
	return exec
		.update(profiles)
		.set({ telegramChatId: null, updatedAt: new Date() })
		.where(eq(profiles.id, userId));
}

/** Members of the household who linked a chat: the digest's recipients. */
export function findLinkedMembers(ctx: Ctx, exec: Executor = getDb()) {
	return exec
		.select({
			userId: profiles.id,
			chatId: profiles.telegramChatId,
			locale: profiles.locale,
		})
		.from(householdMembers)
		.innerJoin(profiles, eq(profiles.id, householdMembers.userId))
		.where(
			and(
				eq(householdMembers.householdId, ctx.householdId),
				isNotNull(profiles.telegramChatId),
			),
		);
}
