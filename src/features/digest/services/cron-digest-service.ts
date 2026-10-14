import type { Executor } from "~/db/client";
import { getEnv } from "~/env";
import {
	type Ctx,
	findHouseholdsWithMember,
	findNotificationPreferences,
	isQuietHours,
	requireMembership,
} from "~/features/household/server";
import type { MorningDigest } from "../types";
import {
	type GenerateDigestOptions,
	generateMorningDigest,
} from "./digest-service";

export type HouseholdDigestResult = {
	householdId: string;
	name: string;
	status: "success" | "skipped" | "error";
	headline?: string;
	readyCount?: number;
	expiringCount?: number;
	error?: string;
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

export type ProcessDigestsOptions = {
	authHeader?: string | null;
	cronSecret?: string;
	exec?: Executor;
	now?: Date;
	today?: string;
	generator?: (
		ctx: Ctx,
		options?: GenerateDigestOptions,
	) => Promise<MorningDigest>;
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
	) => Promise<
		| {
				digestEnabled: boolean;
				quietHoursEnabled: boolean;
				quietHoursStart: string;
				quietHoursEnd: string;
				timezone?: string;
		  }
		| null
		| undefined
	>;
};
export function validateCronSecret(
	authHeader: string | null | undefined,
	secret: string,
): boolean {
	if (!authHeader) return false;
	const expected = `Bearer ${secret}`;
	return authHeader === expected;
}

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
	const generate = options.generator ?? generateMorningDigest;

	const allHouseholds = await findHouseholds(options.exec);
	const results: HouseholdDigestResult[] = [];

	for (const household of allHouseholds) {
		try {
			const ctx = await checkMembership(
				household.memberId,
				household.id,
				options.exec,
			);

			// No try/catch: a failed lookup must not fall back to "send", or a
			// household that switched the digest off would get one anyway. It is
			// recorded as this household's error by the catch below.
			const getPrefs = options.preferencesFinder ?? findNotificationPreferences;
			const prefs = await getPrefs(ctx, options.exec);

			if (prefs && !prefs.digestEnabled) {
				results.push({
					householdId: household.id,
					name: household.name,
					status: "skipped",
					headline: "Morning digest disabled in notification preferences",
				});
				continue;
			}

			if (prefs && isQuietHours(prefs, options.now ?? new Date())) {
				results.push({
					householdId: household.id,
					name: household.name,
					status: "skipped",
					headline: "Quiet hours active",
				});
				continue;
			}

			const today =
				options.today ??
				(options.now ? options.now.toISOString().slice(0, 10) : undefined);
			const digest = await generate(ctx, { today });

			results.push({
				householdId: household.id,
				name: household.name,
				status: "success",
				headline: digest.headline,
				readyCount: digest.counts.readyRecipesCount,
				expiringCount:
					digest.counts.expiringSoonCount + digest.counts.expiredItemsCount,
			});
		} catch (err) {
			results.push({
				householdId: household.id,
				name: household.name,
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
