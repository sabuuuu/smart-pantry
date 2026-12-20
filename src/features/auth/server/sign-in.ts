import {
	NEON_AUTH_SESSION_COOKIE_NAME,
	NEON_AUTH_SESSION_DATA_COOKIE_NAME,
} from "@neon/auth/server";
import { createServerFn } from "@tanstack/react-start";
import { deleteCookie } from "@tanstack/react-start/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { ConflictError } from "~/shared/lib/errors";
import { signInSchema, signUpSchema } from "../schema";
import { getNeonAuthServer, getSiteOrigin } from "./neon-auth-server";

function callbackUrl(): string {
	return new URL("/auth/callback", getSiteOrigin()).toString();
}

/**
 * Maps Better Auth / Neon Auth error codes to user-facing message keys.
 * Unknown errors throw a plain Error so `appErrorMiddleware` logs the detail
 * and returns the generic message.
 */
function authFailure(
	action: string,
	error: {
		status?: number;
		statusText?: string;
		code?: string;
		message?: string;
	},
): Error {
	const detail = `${action} failed: ${error.status} ${error.code} — ${error.message ?? error.statusText ?? "unknown error"}`;
	switch (error.code) {
		case "INVALID_EMAIL_OR_PASSWORD":
		case "INVALID_CREDENTIALS":
		case "USER_NOT_FOUND":
		case "INVALID_PASSWORD":
		case "invalid_credentials":
			return new ConflictError("error.invalidCredentials", detail);
		case "USER_ALREADY_EXISTS":
		case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
		case "EMAIL_ALREADY_EXISTS":
		case "user_already_exists":
		case "email_exists":
			return new ConflictError("error.emailTaken", detail);
		case "PASSWORD_TOO_SHORT":
		case "PASSWORD_TOO_LONG":
		case "weak_password":
			return new ConflictError("error.weakPassword", detail);
		case "EMAIL_NOT_VERIFIED":
		case "email_not_confirmed":
			return new ConflictError("error.emailNotConfirmed", detail);
		case "TOO_MANY_REQUESTS":
		case "rate_limit_exceeded":
		case "over_request_rate_limit":
			return new ConflictError("error.rateLimited", detail);
		default:
			return new Error(detail);
	}
}

/**
 * Creates the account and signs it in, in one call. Requires email
 * verification disabled on the Neon Auth branch (D25).
 */
export const signUpWithPassword = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => signUpSchema.parse(data))
	.handler(async ({ data }) => {
		const { data: result, error } = await getNeonAuthServer().signUp.email({
			email: data.email,
			password: data.password,
			name: `${data.firstName} ${data.lastName}`,
		});
		if (error) throw authFailure("Sign-up", error);
		if (!result?.token) {
			throw new ConflictError(
				"error.emailNotConfirmed",
				"Sign-up returned no session token: email verification may be enabled on Neon Auth",
			);
		}
		return { signedIn: true } as const;
	});

export const signInWithPassword = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => signInSchema.parse(data))
	.handler(async ({ data }) => {
		const { error } = await getNeonAuthServer().signIn.email({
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
		const { data, error } = await getNeonAuthServer().signIn.social({
			provider: "google",
			callbackURL: callbackUrl(),
		});
		if (error || !data?.url) {
			throw new Error(
				`OAuth start failed: ${error?.message ?? "no redirect url"}`,
			);
		}
		return { url: data.url };
	});

export const signOut = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.handler(async () => {
		await getNeonAuthServer().signOut();
		// Ensure both the upstream session token and local cached payload are cleared.
		deleteCookie(NEON_AUTH_SESSION_COOKIE_NAME, { path: "/" });
		deleteCookie(NEON_AUTH_SESSION_DATA_COOKIE_NAME, { path: "/" });
		return { signedOut: true } as const;
	});
