import { createFileRoute, redirect } from "@tanstack/react-router";
import { getSessionOrNull } from "~/features/household";
import {
	CreateHouseholdPanel,
	JoinHouseholdPanel,
} from "~/features/household/ui/onboarding-panels";
import { useTranslation } from "~/shared/i18n";
import { AppShell } from "~/shared/ui/app-shell";

export const Route = createFileRoute("/onboarding")({
	loader: async () => {
		const session = await getSessionOrNull();
		if (!session) throw redirect({ to: "/login" });
		return { session };
	},
	component: OnboardingPage,
});

function OnboardingPage() {
	const { t } = useTranslation();

	return (
		<AppShell>
			<div className="flex flex-col gap-6">
				<h1 className="text-2xl font-bold">{t("household.emptyTitle")}</h1>
				<CreateHouseholdPanel />
				<JoinHouseholdPanel />
			</div>
		</AppShell>
	);
}
