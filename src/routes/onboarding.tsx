import { createFileRoute, redirect } from "@tanstack/react-router";
import {
	CreateHouseholdPanel,
	JoinHouseholdPanel,
} from "~/features/household/ui/onboarding-panels";
import { useTranslation } from "~/shared/i18n";
import { AppShell } from "~/shared/ui/app-shell";

export const Route = createFileRoute("/onboarding")({
	loader: ({ context }) => {
		if (!context.session) throw redirect({ to: "/login" });

		const target = context.session.households[0];
		if (target) {
			throw redirect({
				to: "/h/$householdId",
				params: { householdId: target.id },
			});
		}

		return { session: context.session };
	},
	component: OnboardingPage,
});

function OnboardingPage() {
	const { t } = useTranslation();

	return (
		<AppShell>
			<div className="flex flex-col gap-6">
				<h1 className="text-2xl font-bold">{t("household.emptyTitle")}</h1>
				<div className="grid gap-6 md:grid-cols-2">
					<CreateHouseholdPanel />
					<JoinHouseholdPanel />
				</div>
			</div>
		</AppShell>
	);
}
