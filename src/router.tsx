import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { LocaleProvider } from "~/shared/i18n";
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
				refetchOnWindowFocus: false,
			},
		},
	});

	return createTanStackRouter({
		routeTree,
		context: { queryClient } satisfies RouterContext,
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0,
		defaultNotFoundComponent: NotFound,
		Wrap: ({ children }) => (
			<QueryClientProvider client={queryClient}>
				<LocaleProvider>{children}</LocaleProvider>
			</QueryClientProvider>
		),
	});
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
