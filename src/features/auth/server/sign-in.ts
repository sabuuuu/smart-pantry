import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";
import { getEnv } from "~/env";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { ConflictError } from "~/shared/lib/errors";
import { signInSchema } from "../schema";
import { getSupabaseServerClient } from "./supabase-server";

/**
 * The origin Supabase should send the user back to.
 */
function siteOrigin(): string {
	const configured = getEnv().SITE_URL;
	if (configured) return configured;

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

function callbackUrl(): string {
	return new URL("/auth/callback", siteOrigin()).toString();
}

export const requestMagicLink = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => signInSchema.parse(data))
	.handler(async ({ data }) => {
		const { error } = await getSupabaseServerClient().auth.signInWithOtp({
			email: data.email,
			options: { emailRedirectTo: callbackUrl() },
		});
		if (error) {
			const rateLimited =
				error.status === 429 || error.code === "over_email_send_rate_limit";
			throw new ConflictError(
				rateLimited ? "error.rateLimited" : "error.emailSendFailed",
				`Magic link request failed: ${error.status} ${error.code} — ${error.message}`,
			);
		}

		// Deliberately unconditional: telling the caller whether the address is
		// registered turns the sign-in form into an account enumerator.
		return { sent: true } as const;
	});

export const startGoogleOAuth = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.handler(async () => {
		const { data, error } =
			await getSupabaseServerClient().auth.signInWithOAuth({
				provider: "google",
				options: { redirectTo: callbackUrl() },
			});
		if (error || !data.url) {
			throw new Error(`OAuth start failed: ${error?.message ?? "no url"}`);
		}
		return { url: data.url };
	});

export const signOut = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.handler(async () => {
		await getSupabaseServerClient().auth.signOut();
		return { signedOut: true } as const;
	});
