import type { QueryClient } from "@tanstack/react-query";
import {
	type PersistedClient,
	type Persister,
	persistQueryClient,
} from "@tanstack/react-query-persist-client";
import { del, get, set } from "idb-keyval";

export function createIdbPersister(
	idbKey = "SMART_PANTRY_QUERY_CACHE",
): Persister {
	return {
		persistClient: async (client: PersistedClient) => {
			await set(idbKey, client);
		},
		restoreClient: async () => {
			return await get<PersistedClient>(idbKey);
		},
		removeClient: async () => {
			await del(idbKey);
		},
	};
}

export function initQueryPersister(queryClient: QueryClient) {
	if (typeof window === "undefined") return;

	persistQueryClient({
		queryClient,
		persister: createIdbPersister(),
		maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days retention for offline commute
		buster: "v1",
	});
}
