import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotify } from "~/shared/hooks/use-notify";
import { getWasteStatsFn, markPantryItemWastedFn } from "../server/waste-fns";
import { expiringPantryKeys } from "./use-expiring-pantry";
import { pantryKeys } from "./use-pantry";

export const wasteStatsKeys = {
	all: ["waste-stats"] as const,
	household: (householdId: string, days: 7 | 30 | 90) =>
		[...wasteStatsKeys.all, householdId, days] as const,
};

export function useWasteStats(householdId: string, days: 7 | 30 | 90 = 30) {
	return useQuery({
		queryKey: wasteStatsKeys.household(householdId, days),
		queryFn: () => getWasteStatsFn({ data: { householdId, days } }),
		enabled: Boolean(householdId),
	});
}

export function useMarkPantryItemWasted() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: { householdId: string; itemId: string }) =>
			markPantryItemWastedFn({ data: input }),
		onSuccess: () => {
			notify.success("pantry.markedWasted");
			queryClient.invalidateQueries({
				queryKey: pantryKeys.all,
			});
			queryClient.invalidateQueries({
				queryKey: expiringPantryKeys.all,
			});
			queryClient.invalidateQueries({
				queryKey: wasteStatsKeys.all,
			});
		},
		onError: (error) => notify.error(error),
	});
}
