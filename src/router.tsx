import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { initQueryPersister } from "~/shared/lib/persist-client";
import { NotFound } from "~/shared/ui/not-found";
import { routeTree } from "./routeTree.gen";

export type RouterContext = { queryClient: QueryClient };

export function getRouter() {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				// The pantry changes at human speed; refetching on every focus
				// burns mobile data for nothing.
				staleTime: 60_000,
				gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days cache for offline commute
				refetchOnWindowFocus: false,
				networkMode: "offlineFirst",
			},
			mutations: {
				networkMode: "offlineFirst",
			},
		},
	});

	initQueryPersister(queryClient);

	return createTanStackRouter({
		routeTree,
		context: { queryClient } satisfies RouterContext,
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0,
		defaultNotFoundComponent: NotFound,
		// The locale provider lives in __root, where the session is resolved.
		Wrap: ({ children }) => (
			<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
		),
	});
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
