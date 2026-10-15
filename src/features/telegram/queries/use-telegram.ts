import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	createTelegramLinkFn,
	getTelegramStatusFn,
	unlinkTelegramFn,
} from "../server/telegram-fns";

export const telegramKeys = {
	status: ["telegram-status"] as const,
};

/**
 * Refetched on focus, unlike the app default: linking finishes in the Telegram
 * app, and coming back to this tab is the moment the status changes.
 */
export function useTelegramStatus() {
	return useQuery({
		queryKey: telegramKeys.status,
		queryFn: () => getTelegramStatusFn(),
		refetchOnWindowFocus: true,
	});
}

export function useCreateTelegramLink() {
	return useMutation({ mutationFn: () => createTelegramLinkFn() });
}

export function useUnlinkTelegram() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => unlinkTelegramFn(),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: telegramKeys.status }),
	});
}
