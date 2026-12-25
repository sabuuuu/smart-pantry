import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotify } from "~/shared/hooks/use-notify";
import type { RemoveMemberInput, UpdateMemberRoleInput } from "../schema";
import {
	getMembersFn,
	removeMemberFn,
	updateMemberRoleFn,
} from "../server/member-fns";

export const memberKeys = {
	household: (householdId: string) =>
		["household-members", householdId] as const,
};

export function useHouseholdMembers(householdId: string) {
	return useQuery({
		queryKey: memberKeys.household(householdId),
		queryFn: () => getMembersFn({ data: { householdId } }),
		enabled: Boolean(householdId),
	});
}

export function useUpdateMemberRole() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: UpdateMemberRoleInput) =>
			updateMemberRoleFn({ data: input }),
		onSuccess: (_data, variables) => {
			notify.success("household.memberRoleUpdated");
			queryClient.invalidateQueries({
				queryKey: memberKeys.household(variables.householdId),
			});
		},
		onError: (error) => notify.error(error),
	});
}

export function useRemoveMember() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: RemoveMemberInput) => removeMemberFn({ data: input }),
		onSuccess: (_data, variables) => {
			notify.success("household.memberRemoved");
			queryClient.invalidateQueries({
				queryKey: memberKeys.household(variables.householdId),
			});
		},
		onError: (error) => notify.error(error),
	});
}
