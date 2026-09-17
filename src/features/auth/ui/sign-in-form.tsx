import { useMutation } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { toMessageKey } from "~/shared/lib/errors";
import { Button } from "~/shared/ui/button";
import { Field } from "~/shared/ui/field";
import { requestMagicLink, startGoogleOAuth } from "../server/sign-in";

export function SignInForm() {
	const { t } = useTranslation();
	const [email, setEmail] = useState("");

	const magicLink = useMutation({
		mutationFn: (value: string) => requestMagicLink({ data: { email: value } }),
	});

	const google = useMutation({
		mutationFn: () => startGoogleOAuth(),
		onSuccess: ({ url }) => {
			window.location.assign(url);
		},
	});

	if (magicLink.isSuccess) {
		return (
			<output className="block rounded-md bg-brand-muted px-4 py-3 text-sm text-brand">
				{t("auth.magicLinkSent")}
			</output>
		);
	}

	return (
		<div className="flex flex-col gap-4">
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
					error={magicLink.error ? t(toMessageKey(magicLink.error)) : undefined}
				/>
				<Button type="submit" size="xl" disabled={magicLink.isPending}>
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
				disabled={google.isPending}
				onClick={() => google.mutate()}
			>
				{t("auth.continueWithGoogle")}
			</Button>
		</div>
	);
}
