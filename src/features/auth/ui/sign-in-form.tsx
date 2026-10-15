import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { startGoogleOAuth } from "../server/sign-in";
import { type AuthMode, PasswordForm } from "./password-form";

const MODES = [
	{ mode: "logIn", labelKey: "auth.tabLogIn" },
	{ mode: "signUp", labelKey: "auth.tabSignUp" },
] as const;

/**
 * Log in or create an account with email + password (D25), or continue with
 * Google. `reason` is set when a Google sign-in comes back from the callback
 * having failed.
 */
export function SignInForm({ reason }: { reason?: string }) {
	const { t } = useTranslation();
	const notify = useNotify();
	const [mode, setMode] = useState<AuthMode>("logIn");

	const google = useMutation({
		mutationFn: () => startGoogleOAuth(),
		onSuccess: ({ url }) => {
			window.location.assign(url);
		},
		onError: (error) => notify.error(error),
	});

	return (
		<div className="flex flex-col gap-4">
			{reason ? (
				<div
					role="alert"
					className="squircle border border-destructive/30 bg-destructive/10 px-4 py-3"
				>
					<p className="text-sm font-medium text-destructive">
						{t("auth.linkProblemTitle")}
					</p>
					<p className="mt-0.5 text-sm text-content-muted">
						{t("auth.linkGeneric")}
					</p>
				</div>
			) : null}

			<div
				role="tablist"
				className="grid grid-cols-2 gap-1 p-1 bg-surface-sunken squircle squircle-m18"
			>
				{MODES.map((option) => (
					<Button
						key={option.mode}
						type="button"
						role="tab"
						aria-selected={mode === option.mode}
						// Outline, not ghost: ghost has no colour of its own and the
						// unselected tab faded into the track.
						variant={mode === option.mode ? "default" : "outline"}
						size="sm"
						onClick={() => setMode(option.mode)}
					>
						{t(option.labelKey)}
					</Button>
				))}
			</div>

			<PasswordForm mode={mode} />

			<div className="flex items-center gap-3 text-xs text-content-subtle">
				<span className="h-px flex-1 bg-line" />
				{t("auth.or")}
				<span className="h-px flex-1 bg-line" />
			</div>

			<Button
				type="button"
				variant="outline"
				size="xl"
				loading={google.isPending}
				onClick={() => google.mutate()}
			>
				{t("auth.continueWithGoogle")}
			</Button>
		</div>
	);
}
