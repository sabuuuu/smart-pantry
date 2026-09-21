import { createFileRoute, redirect } from "@tanstack/react-router";
import { exchangeCode } from "~/features/auth/server/exchange-code";

/**
 * Where both the magic link and the Google redirect land.
 *
 * Supabase reports failures as `?error=...&error_description=...` rather than a
 * non-2xx, so a callback that only looks for `code` drops them on the floor and
 * the user is bounced to a page that says nothing. Anything that is not a usable
 * code is carried to `/login` as a reason.
 */
export const Route = createFileRoute("/auth/callback")({
	validateSearch: (search: Record<string, unknown>) => ({
		code: typeof search.code === "string" ? search.code : undefined,
		error: typeof search.error === "string" ? search.error : undefined,
		error_code:
			typeof search.error_code === "string" ? search.error_code : undefined,
		error_description:
			typeof search.error_description === "string"
				? search.error_description
				: undefined,
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ deps }) => {
		if (deps.error) {
			console.error(
				`Auth callback rejected: ${deps.error_code ?? deps.error} — ${deps.error_description ?? "no description"}`,
			);
			throw redirect({
				to: "/login",
				search: { reason: deps.error_code ?? deps.error },
			});
		}

		if (!deps.code) {
			throw redirect({ to: "/login", search: { reason: "missing_code" } });
		}

		const result = await exchangeCode({ data: { code: deps.code } });
		if (!result.ok) {
			throw redirect({ to: "/login", search: { reason: "exchange_failed" } });
		}

		throw redirect({ to: "/" });
	},
});
