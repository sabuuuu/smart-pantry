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

	const [, restored] = persistQueryClient({
		queryClient,
		persister: createIdbPersister(),
		maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days retention for offline commute
		// Bump whenever a cached payload's SHAPE changes, not when its values do.
		// A cache written before a field existed restores rows without it, and the
		// component that reads the field crashes the route it lives on.
		// v2: pantry rows gained `collections`.
		buster: "v2",
	});

	// Mutations paused offline are dehydrated to IndexedDB, but hydrate() alone
	// never runs them again — without this the write made on the commute is
	// restored into the cache and then silently forgotten.
	void restored.then(() => queryClient.resumePausedMutations());
}
