import { createFileRoute, redirect } from "@tanstack/react-router";
import { exchangeCode } from "~/features/auth/server/exchange-code";

/** Where both the magic link and the Google redirect land. */
export const Route = createFileRoute("/auth/callback")({
	validateSearch: (search: Record<string, unknown>) => ({
		code: typeof search.code === "string" ? search.code : undefined,
	}),
	loaderDeps: ({ search }) => ({ code: search.code }),
	loader: async ({ deps }) => {
		const result = await exchangeCode({ data: { code: deps.code ?? null } });
		throw redirect({ href: result.ok ? "/" : "/login" });
	},
});
