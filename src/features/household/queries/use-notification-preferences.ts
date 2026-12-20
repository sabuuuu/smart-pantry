import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UpdateNotificationPreferencesInput } from "../schema";
import {
	getNotificationPreferencesFn,
	updateNotificationPreferencesFn,
} from "../server/notification-preferences-fns";
import type { EffectiveNotificationPreferences } from "../services/notification-preferences-service";

export const notificationPreferencesKeys = {
	all: ["notification-preferences"] as const,
	household: (householdId: string) =>
		[...notificationPreferencesKeys.all, householdId] as const,
};

export function useNotificationPreferences(householdId: string) {
	return useQuery<EffectiveNotificationPreferences>({
		queryKey: notificationPreferencesKeys.household(householdId),
		queryFn: () =>
			getNotificationPreferencesFn({
				data: { householdId },
			}),
		enabled: Boolean(householdId),
	});
}

export function useUpdateNotificationPreferences(householdId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (
			data: Omit<UpdateNotificationPreferencesInput, "householdId">,
		) =>
			updateNotificationPreferencesFn({
				data: {
					...data,
					householdId,
				},
			}),
		onSuccess: (updated) => {
			queryClient.setQueryData(
				notificationPreferencesKeys.household(householdId),
				updated,
			);
		},
	});
}
