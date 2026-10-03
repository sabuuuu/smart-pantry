import { useQuery } from "@tanstack/react-query";
import type { Locale } from "~/shared/i18n";
import { getMorningDigestFn } from "../server/digest-fns";
import type { MorningDigest } from "../types";

export const digestKeys = {
	all: ["digest"] as const,
	morning: (householdId: string, locale?: Locale) =>
		[...digestKeys.all, "morning", householdId, locale ?? "default"] as const,
};

export function useMorningDigest(householdId: string, locale?: Locale) {
	return useQuery<MorningDigest>({
		queryKey: digestKeys.morning(householdId, locale),
		queryFn: () =>
			getMorningDigestFn({
				data: {
					householdId,
					locale,
				},
			}),
		enabled: Boolean(householdId),
		staleTime: 60_000,
	});
}
