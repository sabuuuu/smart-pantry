import {
	DEFAULT_AUTH_SKIP_ROUTES,
	processAuthMiddleware,
} from "@neon/auth/server";
import { createFileRoute } from "@tanstack/react-router";
import { getNeonAuthProxyConfig } from "~/features/auth/server/neon-auth-server";

/**
 * Receives the redirect back from Neon Auth after Google OAuth completes.
 *
 * Neon Auth appends `?neon_auth_session_verifier=...`. `processAuthMiddleware`
 * redeems that verifier into session cookies and returns them for the 302
 * redirect response.
 */
export const Route = createFileRoute("/auth/callback")({
	server: {
		handlers: {
			GET: async ({ request }: { request: Request }) => {
				const url = new URL(request.url);
				const errorParam = url.searchParams.get("error");
				if (errorParam) {
					const desc = url.searchParams.get("error_description") ?? "";
					console.error(`Auth callback rejected: ${errorParam} — ${desc}`);
					return redirectResponse(
						`/login?reason=${encodeURIComponent(errorParam)}`,
					);
				}

				const config = getNeonAuthProxyConfig();
				const result = await processAuthMiddleware({
					request,
					pathname: url.pathname,
					skipRoutes: [...DEFAULT_AUTH_SKIP_ROUTES],
					loginUrl: "/login",
					baseUrl: config.baseUrl,
					cookieSecret: config.cookieSecret,
					sameSite: config.sameSite,
					basePath: config.basePath,
				});

				if (result.action === "redirect_oauth") {
					const targetError = result.redirectUrl.searchParams.get("error");
					const location = targetError
						? `/login?reason=${encodeURIComponent(targetError)}`
						: "/";
					return redirectResponse(location, result.cookies);
				}

				if (result.action === "allow") {
					return redirectResponse("/", result.cookies);
				}

				return redirectResponse(
					"/login?reason=exchange_failed",
					result.cookies,
				);
			},
		},
	},
});

function redirectResponse(location: string, cookies?: string[]): Response {
	const headers = new Headers({ Location: location });
	if (cookies) {
		for (const cookie of cookies) {
			headers.append("Set-Cookie", cookie);
		}
	}
	return new Response(null, { status: 302, headers });
}
