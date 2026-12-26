import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotify } from "~/shared/hooks/use-notify";
import {
	addMealPlanFn,
	fillWeekPlanFn,
	getMealPlansFn,
	removeMealPlanFn,
} from "../server/meal-plan-fns";

export const mealPlanKeys = {
	all: ["mealPlans"] as const,
	range: (householdId: string, startDate: string, endDate: string) =>
		[...mealPlanKeys.all, householdId, startDate, endDate] as const,
};

export function useMealPlans(
	householdId: string,
	startDate: string,
	endDate: string,
) {
	return useQuery({
		queryKey: mealPlanKeys.range(householdId, startDate, endDate),
		queryFn: () =>
			getMealPlansFn({ data: { householdId, startDate, endDate } }),
		enabled: Boolean(householdId && startDate && endDate),
		staleTime: 30_000,
	});
}

export function useAddMealPlan() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: {
			householdId: string;
			plannedDate: string;
			recipeId: string;
		}) => addMealPlanFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: mealPlanKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useRemoveMealPlan() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: { householdId: string; entryId: string }) =>
			removeMealPlanFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: mealPlanKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useFillWeekPlan() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: {
			householdId: string;
			weekDates: string[];
			locale: "en" | "fr";
		}) => fillWeekPlanFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: mealPlanKeys.all });
		},
	});
}
