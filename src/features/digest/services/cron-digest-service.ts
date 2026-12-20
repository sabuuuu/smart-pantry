import type { Executor } from "~/db/client";
import { getEnv } from "~/env";
import {
	type Ctx,
	DEFAULT_NOTIFICATION_PREFERENCES,
	findHouseholdsWithMember,
	findNotificationPreferences,
	getLocalDate,
	isDigestDue,
	recordDigestSent,
	requireMembership,
} from "~/features/household/server";
import {
	findLinkedMembers,
	sendTelegramMessage,
} from "~/features/telegram/server";
import {
	type DeliveryDeps,
	type DeliveryResult,
	deliverHouseholdDigest,
} from "./deliver-digest";
import { generateMorningDigest } from "./digest-service";

export type HouseholdDigestResult = DeliveryResult & {
	householdId: string;
	name: string;
};

export type ProcessDigestsResult =
	| {
			ok: false;
			status: 401 | 500;
			error: string;
	  }
	| {
			ok: true;
			status: 200;
			processed: number;
			successful: number;
			durationMs: number;
			households: HouseholdDigestResult[];
	  };

type DigestTiming = {
	digestEnabled: boolean;
	digestTime: string;
	timezone: string;
	lastDigestSentOn: string | null;
};

export type ProcessDigestsOptions = Partial<DeliveryDeps> & {
	authHeader?: string | null;
	cronSecret?: string;
	exec?: Executor;
	now?: Date;
	householdFinder?: (
		exec?: Executor,
	) => Promise<Array<{ id: string; name: string; memberId: string }>>;
	membershipChecker?: (
		userId: string,
		householdId: string,
		exec?: Executor,
	) => Promise<Ctx>;
	preferencesFinder?: (
		ctx: Ctx,
		exec?: Executor,
	) => Promise<DigestTiming | null | undefined>;
};

export function validateCronSecret(
	authHeader: string | null | undefined,
	secret: string,
): boolean {
	if (!authHeader) return false;
	const expected = `Bearer ${secret}`;
	return authHeader === expected;
}

/**
 * The scheduled digest job (currently runs daily at 08:00 UTC per D24, safe at
 * higher frequencies too). Each household is sent its digest on the first run
 * at or after its chosen time (`isDigestDue`), so a retried call does not send
 * twice.
 */
export async function processScheduledDigests(
	options: ProcessDigestsOptions = {},
): Promise<ProcessDigestsResult> {
	const startTime = Date.now();
	// A broken environment throws here rather than reading as "CRON_SECRET is
	// not configured" — that message would send you looking in the wrong place.
	const secret = options.cronSecret ?? getEnv().CRON_SECRET;

	if (!secret) {
		return {
			ok: false,
			status: 500,
			error: "CRON_SECRET is not configured on the server",
		};
	}

	if (!validateCronSecret(options.authHeader, secret)) {
		return {
			ok: false,
			status: 401,
			error: "Unauthorized",
		};
	}

	const findHouseholds = options.householdFinder ?? findHouseholdsWithMember;
	const checkMembership = options.membershipChecker ?? requireMembership;
	const getPrefs = options.preferencesFinder ?? findNotificationPreferences;
	const deps: DeliveryDeps = {
		generate: options.generate ?? generateMorningDigest,
		findLinkedMembers: options.findLinkedMembers ?? findLinkedMembers,
		send: options.send ?? sendTelegramMessage,
		recordSent: options.recordSent ?? recordDigestSent,
	};
	const now = options.now ?? new Date();

	const allHouseholds = await findHouseholds(options.exec);
	const results: HouseholdDigestResult[] = [];

	for (const household of allHouseholds) {
		const base = { householdId: household.id, name: household.name };
		try {
			const ctx = await checkMembership(
				household.memberId,
				household.id,
				options.exec,
			);

			// No try/catch: a failed lookup must not fall back to "send", or a
			// household that switched the digest off would get one anyway. It is
			// recorded as this household's error by the catch below.
			const prefs =
				(await getPrefs(ctx, options.exec)) ?? DEFAULT_NOTIFICATION_PREFERENCES;

			if (!isDigestDue(prefs, now)) {
				results.push({
					...base,
					status: "skipped",
					headline: prefs.digestEnabled ? "Not due" : "Digest disabled",
				});
				continue;
			}

			const localDate = getLocalDate(now, prefs.timezone);
			const delivery = await deliverHouseholdDigest(
				ctx,
				localDate,
				deps,
				options.exec,
			);
			results.push({ ...base, ...delivery });
		} catch (err) {
			results.push({
				...base,
				status: "error",
				error: err instanceof Error ? err.message : "Unknown error",
			});
		}
	}

	return {
		ok: true,
		status: 200,
		processed: results.length,
		successful: results.filter((r) => r.status === "success").length,
		durationMs: Date.now() - startTime,
		households: results,
	};
}
