import type { Executor } from "~/db/client";
import type { Ctx } from "~/features/household/server";
import { DEFAULT_LOCALE, isLocale, type Locale } from "~/shared/i18n";
import type { MorningDigest } from "../types";
import type { GenerateDigestOptions } from "./digest-service";

export type DeliveryDeps = {
	generate: (
		ctx: Ctx,
		options?: GenerateDigestOptions,
	) => Promise<MorningDigest>;
	findLinkedMembers: (
		ctx: Ctx,
		exec?: Executor,
	) => Promise<
		Array<{ userId: string; chatId: string | null; locale: string }>
	>;
	send: (chatId: string, text: string) => Promise<void>;
	recordSent: (
		ctx: Ctx,
		localDate: string,
		exec?: Executor,
	) => Promise<unknown>;
};

export type DeliveryResult = {
	status: "success" | "skipped" | "error";
	headline?: string;
	readyCount?: number;
	expiringCount?: number;
	sentCount?: number;
	error?: string;
};

/**
 * Sends one household's digest to every member who linked Telegram, each in
 * their own language. One digest is generated per locale, not per member.
 *
 * Recorded as sent once **anyone** received it: re-sending to the members who
 * did would be worse than one member missing a day. If nobody received it,
 * nothing is recorded and the next scheduled run tries again.
 */
export async function deliverHouseholdDigest(
	ctx: Ctx,
	localDate: string,
	deps: DeliveryDeps,
	exec?: Executor,
): Promise<DeliveryResult> {
	const members = (await deps.findLinkedMembers(ctx, exec)).flatMap((m) =>
		m.chatId ? [{ ...m, chatId: m.chatId }] : [],
	);
	if (members.length === 0) {
		return { status: "skipped", headline: "No member has linked Telegram" };
	}

	const byLocale = new Map<Locale, MorningDigest>();
	const failures: string[] = [];
	let sentCount = 0;

	for (const member of members) {
		const locale = isLocale(member.locale) ? member.locale : DEFAULT_LOCALE;
		let digest = byLocale.get(locale);
		if (!digest) {
			digest = await deps.generate(ctx, { locale, today: localDate });
			byLocale.set(locale, digest);
		}
		try {
			await deps.send(member.chatId, digest.text);
			sentCount++;
		} catch (error) {
			const reason = error instanceof Error ? error.message : String(error);
			failures.push(`${member.userId}: ${reason}`);
		}
	}

	if (sentCount > 0) await deps.recordSent(ctx, localDate, exec);

	const [first] = byLocale.values();
	return {
		status: sentCount > 0 ? "success" : "error",
		headline: first?.headline,
		readyCount: first?.counts.readyRecipesCount,
		expiringCount: first
			? first.counts.expiringSoonCount + first.counts.expiredItemsCount
			: undefined,
		sentCount,
		error: failures.length > 0 ? failures.join("; ") : undefined,
	};
}
