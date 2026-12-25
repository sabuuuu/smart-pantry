import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotify } from "~/shared/hooks/use-notify";
import {
	getProductSharesFn,
	shareProductFn,
	unshareProductFn,
} from "../server/product-share-fns";

export const productShareKeys = {
	product: (householdId: string, productId: string) =>
		["product-shares", householdId, productId] as const,
};

export function useProductShares(householdId: string, productId: string) {
	return useQuery({
		queryKey: productShareKeys.product(householdId, productId),
		queryFn: () => getProductSharesFn({ data: { householdId, productId } }),
		enabled: Boolean(householdId && productId),
	});
}

export function useToggleProductShare() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: {
			householdId: string;
			productId: string;
			targetHouseholdId: string;
			shared: boolean;
		}) =>
			input.shared
				? shareProductFn({
						data: {
							householdId: input.householdId,
							productId: input.productId,
							targetHouseholdId: input.targetHouseholdId,
						},
					})
				: unshareProductFn({
						data: {
							householdId: input.householdId,
							productId: input.productId,
							targetHouseholdId: input.targetHouseholdId,
						},
					}),
		onSuccess: (_data, variables) => {
			notify.success(
				variables.shared ? "pantry.productShared" : "pantry.productUnshared",
			);
			queryClient.invalidateQueries({
				queryKey: productShareKeys.product(
					variables.householdId,
					variables.productId,
				),
			});
			queryClient.invalidateQueries({ queryKey: ["products"] });
		},
		onError: (error) => notify.error(error),
	});
}
