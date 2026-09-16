import { createServerFn } from "@tanstack/react-start";
import { getRequestUrl } from "@tanstack/react-start/server";
import { signInSchema } from "../schema";
import { getSupabaseServerClient } from "./supabase-server";

function callbackUrl(): string {
	return new URL("/auth/callback", getRequestUrl()).toString();
}

export const requestMagicLink = createServerFn({ method: "POST" })
	.validator((data: unknown) => signInSchema.parse(data))
	.handler(async ({ data }) => {
		const { error } = await getSupabaseServerClient().auth.signInWithOtp({
			email: data.email,
			options: { emailRedirectTo: callbackUrl() },
		});
		if (error) throw new Error(`Magic link request failed: ${error.message}`);

		// Deliberately unconditional: telling the caller whether the address is
		// registered turns the sign-in form into an account enumerator.
		return { sent: true } as const;
	});

export const startGoogleOAuth = createServerFn({ method: "POST" }).handler(
	async () => {
		const { data, error } =
			await getSupabaseServerClient().auth.signInWithOAuth({
				provider: "google",
				options: { redirectTo: callbackUrl() },
			});
		if (error || !data.url) {
			throw new Error(`OAuth start failed: ${error?.message ?? "no url"}`);
		}
		return { url: data.url };
	},
);

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
	await getSupabaseServerClient().auth.signOut();
	return { signedOut: true } as const;
});
