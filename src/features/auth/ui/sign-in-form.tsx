import { useMutation } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { useState } from "react";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Field } from "~/shared/ui/field";
import { requestMagicLink, startGoogleOAuth } from "../server/sign-in";

export function SignInForm({ reason }: { reason?: string }) {
	const { t } = useTranslation();
	const notify = useNotify();
	const [email, setEmail] = useState("");

	const magicLink = useMutation({
		mutationFn: (value: string) => requestMagicLink({ data: { email: value } }),
		onSuccess: () => notify.success("toast.magicLinkSent"),
		onError: (error) => notify.error(error),
	});

	const google = useMutation({
		mutationFn: () => startGoogleOAuth(),
		onSuccess: ({ url }) => {
			window.location.assign(url);
		},
		onError: (error) => notify.error(error),
	});

	if (magicLink.isSuccess) {
		return (
			<output className="squircle block bg-brand-muted px-4 py-3 text-sm text-brand">
				{t("auth.magicLinkSent")}
			</output>
		);
	}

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
						{reason === "otp_expired"
							? t("auth.linkExpired")
							: t("auth.linkGeneric")}
					</p>
				</div>
			) : null}
			<form
				className="flex flex-col gap-4"
				onSubmit={(event) => {
					event.preventDefault();
					magicLink.mutate(email);
				}}
			>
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
				<Button type="submit" size="xl" loading={magicLink.isPending}>
					<Mail aria-hidden="true" />
					{magicLink.isPending ? t("auth.sending") : t("auth.sendMagicLink")}
				</Button>
			</form>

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
