import { useMutation } from "@tanstack/react-query";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { signOut } from "~/features/auth/server/sign-in";
import { getSessionOrNull } from "~/features/household";
import { HouseholdSwitcher } from "~/features/household/ui/household-switcher";
import { InvitePanel } from "~/features/household/ui/invite-panel";
import { useTranslation } from "~/shared/i18n";
import { AppShell } from "~/shared/ui/app-shell";
import { Button } from "~/shared/ui/button";

const ROLE_KEYS = {
	owner: "household.roleOwner",
	admin: "household.roleAdmin",
	member: "household.roleMember",
} as const;

export const Route = createFileRoute("/h/$householdId")({
	loader: async ({ params }) => {
		const session = await getSessionOrNull();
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
					<Button
						variant="ghost"
						size="icon-lg"
						className="ml-auto"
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
				<div className="flex flex-col gap-1">
					<h1 className="text-2xl font-bold">{current?.name}</h1>
					{current ? (
						<p className="text-sm text-content-muted">
							{t(ROLE_KEYS[current.role])}
						</p>
					) : null}
				</div>
				<InvitePanel householdId={householdId} />
			</div>
		</AppShell>
	);
}
