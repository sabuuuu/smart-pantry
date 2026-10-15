import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { LogIn, UserPlus } from "lucide-react";
import { useState } from "react";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Field } from "~/shared/ui/field";
import { meetsPasswordRules } from "../password-rules";
import { signInWithPassword, signUpWithPassword } from "../server/sign-in";
import { PasswordField } from "./password-field";

export type AuthMode = "logIn" | "signUp";

/**
 * Email + password, both ways. A successful call has already set the session
 * cookie, so there is nothing to wait for: invalidate (the root re-reads the
 * session) and go home, which routes to the household or onboarding.
 */
export function PasswordForm({ mode }: { mode: AuthMode }) {
	const { t } = useTranslation();
	const notify = useNotify();
	const router = useRouter();
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const enter = async (toastKey: "toast.signedIn" | "toast.accountCreated") => {
		notify.success(toastKey);
		await router.invalidate();
		await router.navigate({ to: "/" });
	};

	const logIn = useMutation({
		mutationFn: () => signInWithPassword({ data: { email, password } }),
		onSuccess: () => enter("toast.signedIn"),
		onError: (error) => notify.error(error),
	});

	const signUp = useMutation({
		mutationFn: () =>
			signUpWithPassword({ data: { firstName, lastName, email, password } }),
		onSuccess: () => enter("toast.accountCreated"),
		onError: (error) => notify.error(error),
	});

	const isSignUp = mode === "signUp";
	const pending = logIn.isPending || signUp.isPending;

	return (
		<form
			className="flex flex-col gap-4"
			onSubmit={(event) => {
				event.preventDefault();
				if (isSignUp) signUp.mutate();
				else logIn.mutate();
			}}
		>
			{isSignUp ? (
				<div className="grid grid-cols-2 gap-3">
					<Field
						label={t("auth.firstNameLabel")}
						placeholder={t("auth.firstNamePlaceholder")}
						name="firstName"
						autoComplete="given-name"
						required
						maxLength={50}
						value={firstName}
						onChange={(event) => setFirstName(event.target.value)}
					/>
					<Field
						label={t("auth.lastNameLabel")}
						placeholder={t("auth.lastNamePlaceholder")}
						name="lastName"
						autoComplete="family-name"
						required
						maxLength={50}
						value={lastName}
						onChange={(event) => setLastName(event.target.value)}
					/>
				</div>
			) : null}
			<Field
				label={t("auth.emailLabel")}
				placeholder={t("auth.emailPlaceholder")}
				type="email"
				name="email"
				autoComplete="email"
				required
				value={email}
				onChange={(event) => setEmail(event.target.value)}
			/>
			<PasswordField
				label={t("auth.passwordLabel")}
				placeholder={
					isSignUp
						? t("auth.newPasswordPlaceholder")
						: t("auth.passwordPlaceholder")
				}
				name="password"
				autoComplete={isSignUp ? "new-password" : "current-password"}
				required
				maxLength={72}
				showRules={isSignUp}
				value={password}
				onChange={(event) => setPassword(event.target.value)}
			/>
			<Button
				type="submit"
				size="xl"
				loading={pending}
				// The checklist above says why; the server would reject it anyway.
				disabled={isSignUp && !meetsPasswordRules(password)}
			>
				{isSignUp ? (
					<UserPlus aria-hidden="true" />
				) : (
					<LogIn aria-hidden="true" />
				)}
				{isSignUp ? t("auth.createAccount") : t("auth.logIn")}
			</Button>
		</form>
	);
}
