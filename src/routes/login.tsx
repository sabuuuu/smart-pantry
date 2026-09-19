import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SignInForm } from "~/features/auth/ui/sign-in-form";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Card } from "~/shared/ui/card";
import { ThemeToggle } from "~/shared/ui/theme-toggle";

export const Route = createFileRoute("/login")({
	loader: ({ context }) => {
		if (!context.session) return;

		const target = context.session.households[0];
		if (target) {
			throw redirect({
				to: "/h/$householdId",
				params: { householdId: target.id },
			});
		}

		throw redirect({ to: "/onboarding" });
	},
	component: LoginPage,
});

function LoginPage() {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-dvh flex-col bg-surface text-content">
			<header className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 sm:px-5 pt-[max(1rem,env(safe-area-inset-top))]">
				<Button variant="ghost" size="icon-lg" asChild>
					<Link to="/" aria-label={t("common.goHome")}>
						<ArrowLeft aria-hidden="true" />
					</Link>
				</Button>
				<ThemeToggle className="ml-auto" />
			</header>

			{/* Centred in max-w-5xl frame */}
			<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 sm:px-5 pb-[max(2rem,env(safe-area-inset-bottom))]">
				<div className="w-full max-w-md">
					<div className="flex flex-col gap-2 pb-6 text-center sm:text-left">
						<h1 className="text-display font-bold text-content-strong">
							{t("auth.signInTitle")}
						</h1>
						<p className="text-base text-content-muted">
							{t("auth.signInSubtitle")}
						</p>
					</div>

					<Card className="p-5 shadow-card sm:p-6">
						<SignInForm />
					</Card>
				</div>
			</main>
		</div>
	);
}
