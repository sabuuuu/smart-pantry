import { onlineManager } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

export function subscribeToOnlineStatus(callback: () => void) {
	const unsubscribeManager = onlineManager.subscribe(callback);

	if (typeof window === "undefined") {
		return unsubscribeManager;
	}

	window.addEventListener("online", callback);
	window.addEventListener("offline", callback);

	return () => {
		window.removeEventListener("online", callback);
		window.removeEventListener("offline", callback);
		unsubscribeManager();
	};
}

export function getOnlineStatusSnapshot(): boolean {
	if (
		typeof navigator === "undefined" ||
		typeof navigator.onLine !== "boolean"
	) {
		return onlineManager.isOnline();
	}
	return navigator.onLine && onlineManager.isOnline();
}

export function getServerOnlineSnapshot(): boolean {
	return true;
}

export function useOnlineStatus(): boolean {
	return useSyncExternalStore(
		subscribeToOnlineStatus,
		getOnlineStatusSnapshot,
		getServerOnlineSnapshot,
	);
}
