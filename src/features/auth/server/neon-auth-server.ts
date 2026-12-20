import {
	createAuthServer,
	extractNeonAuthCookies,
	type RequestContext,
	validateBasePath,
} from "@neon/auth/server";
import {
	deleteCookie,
	getCookies,
	getRequestHeader,
	getRequestUrl,
	setCookie,
} from "@tanstack/react-start/server";
import { getEnv } from "~/env";

export const AUTH_BASE_PATH = "/api/auth";
validateBasePath(AUTH_BASE_PATH);

/**
 * Resolves the public origin of the current request. Used both as the `Origin`
 * header for Neon Auth (which enforces trusted origins) and as the base URL
 * for OAuth callback redirects.
 */
export function getSiteOrigin(): string {
	const configured = getEnv().SITE_URL;
	if (configured) return configured.replace(/\/$/, "");

	const origin = getRequestHeader("origin");
	if (origin && origin !== "null") return origin;

	const host = getRequestHeader("x-forwarded-host") ?? getRequestHeader("host");
	if (host) {
		const proto =
			getRequestHeader("x-forwarded-proto") ??
			(host.startsWith("localhost") || host.startsWith("127.0.0.1")
				? "http"
				: "https");
		return `${proto}://${host}`;
	}

	return getRequestUrl().origin;
}

function createTanStackRequestContext(): RequestContext {
	return {
		getCookies: () => {
			const header = Object.entries(getCookies())
				.map(([name, value]) => `${name}=${value ?? ""}`)
				.join("; ");
			return extractNeonAuthCookies(header);
		},
		setCookie: (name, value, options) => {
			const attrs = {
				maxAge: options.maxAge,
				expires: options.expires,
				path: options.path ?? "/",
				domain: options.domain,
				secure: options.secure,
				httpOnly: options.httpOnly,
				sameSite: options.sameSite,
			};
			if (value === "" || options.maxAge === 0) {
				deleteCookie(name, attrs);
				return;
			}
			setCookie(name, value, attrs);
		},
		getHeader: (name) => getRequestHeader(name) ?? null,
		getOrigin: () => getSiteOrigin(),
		getFramework: () => "tanstack-start",
	};
}

/**
 * Returns the shared config for both `createAuthServer` and
 * `processAuthMiddleware` / `handleAuthProxyRequest`.
 */
export function getNeonAuthProxyConfig() {
	const env = getEnv();
	return {
		baseUrl: env.NEON_AUTH_BASE_URL,
		cookieSecret: env.NEON_AUTH_COOKIE_SECRET,
		sameSite: "lax" as const,
		basePath: AUTH_BASE_PATH,
	};
}

type NeonAuthServerInstance = ReturnType<typeof createAuthServer>;
let cachedServer: NeonAuthServerInstance | undefined;

/**
 * Neon Auth (Managed Better Auth) server client.
 * All authentication runs server-side through httpOnly cookies — no auth URL
 * or secret is ever sent to the browser bundle.
 */
export function getNeonAuthServer(): NeonAuthServerInstance {
	if (!cachedServer) {
		const config = getNeonAuthProxyConfig();
		cachedServer = createAuthServer({
			baseUrl: config.baseUrl,
			context: createTanStackRequestContext,
			cookieSecret: config.cookieSecret,
			sameSite: config.sameSite,
		});
	}
	return cachedServer;
}
