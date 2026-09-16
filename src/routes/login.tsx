import { createFileRoute } from "@tanstack/react-router";
import { SignInForm } from "~/features/auth/ui/sign-in-form";
import { useTranslation } from "~/shared/i18n";
import { AppShell } from "~/shared/ui/app-shell";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
	const { t } = useTranslation();

	return (
		<AppShell>
			<div className="mx-auto flex max-w-sm flex-col gap-6 pt-10">
				<div className="flex flex-col gap-1">
					<h1 className="text-2xl font-bold">{t("auth.signInTitle")}</h1>
					<p className="text-sm text-content-muted">
						{t("auth.signInSubtitle")}
					</p>
				</div>
				<SignInForm />
			</div>
		</AppShell>
	);
}
