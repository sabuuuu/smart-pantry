import { useQuery } from "@tanstack/react-query";
import { getExpiringPantryFn } from "../server/pantry-fns";
import type { PantryItemDetail } from "../types";

export const expiringPantryKeys = {
	all: ["pantry", "expiring"] as const,
	list: (householdId: string, maxDays = 7) =>
		[...expiringPantryKeys.all, householdId, maxDays] as const,
};

export function useExpiringPantry(householdId: string, maxDays = 7) {
	return useQuery<PantryItemDetail[]>({
		queryKey: expiringPantryKeys.list(householdId, maxDays),
		queryFn: () =>
			getExpiringPantryFn({
				data: {
					householdId,
					maxDays,
				},
			}),
		enabled: Boolean(householdId),
		staleTime: 30_000,
	});
}
