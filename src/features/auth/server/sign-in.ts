import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";
import { getEnv } from "~/env";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { ConflictError } from "~/shared/lib/errors";
import { signInSchema, signUpSchema } from "../schema";
import { getSupabaseServerClient } from "./supabase-server";

/**
 * The origin Supabase should send the user back to after Google sign-in.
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

/**
 * Supabase reports failures as an `AuthError` with a `code`. Map the ones a
 * person can act on to a message key; anything else is logged and reads as
 * the generic error.
 */
function authFailure(
	action: string,
	error: { status?: number; code?: string; message: string },
): Error {
	const detail = `${action} failed: ${error.status} ${error.code} — ${error.message}`;
	switch (error.code) {
		case "invalid_credentials":
			return new ConflictError("error.invalidCredentials", detail);
		case "user_already_exists":
		case "email_exists":
			return new ConflictError("error.emailTaken", detail);
		case "weak_password":
			return new ConflictError("error.weakPassword", detail);
		case "email_not_confirmed":
			return new ConflictError("error.emailNotConfirmed", detail);
		case "over_request_rate_limit":
		case "over_email_send_rate_limit":
			return new ConflictError("error.rateLimited", detail);
		default:
			return new Error(detail);
	}
}

/**
 * Creates the account and signs it in, in one call. That only works with
 * "Confirm email" turned off in the Supabase dashboard (D25); with it on,
 * Supabase returns a user but no session and sends an email instead — which is
 * exactly what this replaced — so that is reported rather than looking like a
 * sign-up that did nothing.
 */
export const signUpWithPassword = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => signUpSchema.parse(data))
	.handler(async ({ data }) => {
		const { data: result, error } = await getSupabaseServerClient().auth.signUp(
			{
				email: data.email,
				password: data.password,
				options: {
					// `full_name` is what `getCurrentUser` already reads for the
					// display name, so Google and password accounts look the same.
					data: {
						full_name: `${data.firstName} ${data.lastName}`,
						first_name: data.firstName,
						last_name: data.lastName,
					},
				},
			},
		);
		if (error) throw authFailure("Sign-up", error);
		if (!result.session) {
			throw new ConflictError(
				"error.emailNotConfirmed",
				"Sign-up returned no session: 'Confirm email' is still on in Supabase",
			);
		}
		return { signedIn: true } as const;
	});

export const signInWithPassword = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => signInSchema.parse(data))
	.handler(async ({ data }) => {
		const { error } = await getSupabaseServerClient().auth.signInWithPassword({
			email: data.email,
			password: data.password,
		});
		// One message for a wrong password and an unknown email alike: telling
		// them apart would make the form an account enumerator.
		if (error) throw authFailure("Sign-in", error);
		return { signedIn: true } as const;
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
