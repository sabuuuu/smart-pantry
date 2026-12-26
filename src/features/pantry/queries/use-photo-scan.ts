import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
	bulkAddScannedItemsFn,
	parsePantryTextFn,
	scanPantryPhotoFn,
} from "../server/photo-scan-fns";
import type { ScannedPantryCandidate } from "../services/photo-scan-service";
import { expiringPantryKeys } from "./use-expiring-pantry";
import { pantryKeys } from "./use-pantry";

export function useScanPantryPhoto() {
	return useMutation({
		mutationFn: (input: {
			householdId: string;
			mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
			base64: string;
			locale: "en" | "fr";
		}) => scanPantryPhotoFn({ data: input }),
	});
}

export function useParsePantryText() {
	return useMutation({
		mutationFn: (input: {
			householdId: string;
			text: string;
			locale: "en" | "fr";
		}) => parsePantryTextFn({ data: input }),
	});
}

export function useBulkAddScannedItems() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: {
			householdId: string;
			items: Array<
				Omit<ScannedPantryCandidate, "tempId" | "matchedProductName">
			>;
		}) => bulkAddScannedItemsFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
			queryClient.invalidateQueries({ queryKey: expiringPantryKeys.all });
		},
	});
}
