import { useMutation, useQueryClient } from "@tanstack/react-query";
import { pantryKeys } from "~/features/pantry/queries/use-pantry";
import type { AddFromBarcodeInput, LookupBarcodeInput } from "../schema";
import { addFromBarcodeFn, lookupBarcodeFn } from "../server/barcode-fns";
import type { BarcodeLookupResult, ProductSearchResult } from "../types";
import { productKeys } from "./use-product-search";

export function useLookupBarcode() {
	return useMutation<BarcodeLookupResult, Error, LookupBarcodeInput>({
		mutationFn: (input) => lookupBarcodeFn({ data: input }),
	});
}

export function useAddFromBarcode() {
	const queryClient = useQueryClient();

	return useMutation<ProductSearchResult, Error, AddFromBarcodeInput>({
		mutationFn: (input) => addFromBarcodeFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: pantryKeys.all,
			});
			queryClient.invalidateQueries({
				queryKey: productKeys.all,
			});
		},
	});
}
