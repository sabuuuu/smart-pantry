import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createElement } from "react";
import toast from "react-hot-toast";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import type { UndoPantryItemWastedInput } from "../schema";
import {
	getWasteStatsFn,
	markPantryItemWastedFn,
	undoPantryItemWastedFn,
} from "../server/waste-fns";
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

function invalidateWasteRelated(
	queryClient: ReturnType<typeof useQueryClient>,
) {
	queryClient.invalidateQueries({ queryKey: pantryKeys.all });
	queryClient.invalidateQueries({ queryKey: expiringPantryKeys.all });
	queryClient.invalidateQueries({ queryKey: wasteStatsKeys.all });
}

export function useUndoPantryItemWasted() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: UndoPantryItemWastedInput) =>
			undoPantryItemWastedFn({ data: input }),
		onSuccess: () => {
			notify.success("pantry.wasteUndone");
			invalidateWasteRelated(queryClient);
		},
		onError: (error) => notify.error(error),
	});
}

export function useMarkPantryItemWasted() {
	const queryClient = useQueryClient();
	const notify = useNotify();
	const { t } = useTranslation();
	const undoMutation = useUndoPantryItemWasted();

	return useMutation({
		mutationFn: (input: { householdId: string; itemId: string }) =>
			markPantryItemWastedFn({ data: input }),
		onSuccess: (result, input) => {
			invalidateWasteRelated(queryClient);
			toast(
				(instance) =>
					createElement(
						"div",
						{ className: "flex items-center gap-3" },
						createElement(
							"span",
							{ className: "text-sm font-medium" },
							t("pantry.markedWasted"),
						),
						createElement(
							Button,
							{
								size: "sm",
								variant: "secondary",
								className: "h-8 shrink-0 px-2.5 text-xs font-semibold",
								onClick: () => {
									toast.dismiss(instance.id);
									undoMutation.mutate({
										householdId: input.householdId,
										itemId: result.itemId,
										previousStatus: result.previousStatus,
										eventId: result.eventId,
									});
								},
							},
							t("pantry.undo"),
						),
					),
				{ duration: 6000 },
			);
		},
		onError: (error) => notify.error(error),
	});
}
