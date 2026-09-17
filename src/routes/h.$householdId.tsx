import { useMutation } from "@tanstack/react-query";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { signOut } from "~/features/auth/server/sign-in";
import { HouseholdSwitcher } from "~/features/household/ui/household-switcher";
import { InvitePanel } from "~/features/household/ui/invite-panel";
import { useTranslation } from "~/shared/i18n";
import { AppShell } from "~/shared/ui/app-shell";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { ThemeToggle } from "~/shared/ui/theme-toggle";

const ROLE_KEYS = {
	owner: "household.roleOwner",
	admin: "household.roleAdmin",
	member: "household.roleMember",
} as const;

export const Route = createFileRoute("/h/$householdId")({
	loader: ({ context, params }) => {
		const { session } = context;
		if (!session) throw redirect({ to: "/login" });

		// Membership is re-verified server-side by every mutation; this only keeps
		// the UI from rendering a household the user cannot act on.
		const member = session.households.some((h) => h.id === params.householdId);
		if (!member) throw redirect({ to: "/onboarding" });

		return { session };
	},
	component: HouseholdPage,
});

function HouseholdPage() {
	const { t } = useTranslation();
	const router = useRouter();
	const { householdId } = Route.useParams();
	const { session } = Route.useLoaderData();

	const leave = useMutation({
		mutationFn: () => signOut(),
		onSuccess: () => router.navigate({ to: "/login" }),
	});

	const current = session.households.find((h) => h.id === householdId);

	return (
		<AppShell
			header={
				<>
					<HouseholdSwitcher
						households={session.households}
						currentId={householdId}
					/>
					<ThemeToggle className="ml-auto" />
					<Button
						variant="ghost"
						size="icon-lg"
						aria-label={t("auth.signOut")}
						disabled={leave.isPending}
						onClick={() => leave.mutate()}
					>
						<LogOut aria-hidden="true" />
					</Button>
				</>
			}
		>
			<div className="flex flex-col gap-6">
				<div className="flex flex-wrap items-center gap-3">
					<h1 className="text-display font-bold text-content-strong">
						{current?.name}
					</h1>
					{current ? (
						<Badge tone="brand">{t(ROLE_KEYS[current.role])}</Badge>
					) : null}
				</div>
				<InvitePanel householdId={householdId} />
			</div>
		</AppShell>
	);
}
