import { useMutation } from "@tanstack/react-query";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { LogOut, Package, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { signOut } from "~/features/auth/server/sign-in";
import { HouseholdSwitcher } from "~/features/household/ui/household-switcher";
import { InvitePanel } from "~/features/household/ui/invite-panel";
import { InShopSearch, PantryList } from "~/features/pantry";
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
		onSuccess: async () => {
			await router.invalidate();
			router.navigate({ to: "/login" });
		},
	});

	const current = session.households.find((h) => h.id === householdId);
	const [view, setView] = useState<"pantry" | "shop">("pantry");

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
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex items-center gap-3">
						<h1 className="text-display font-bold text-content-strong">
							{current?.name}
						</h1>
						{current ? (
							<Badge tone="brand">{t(ROLE_KEYS[current.role])}</Badge>
						) : null}
					</div>

					{/* View Switcher Tabs */}
					<div className="flex items-center gap-1 p-1 bg-surface-sunken squircle squircle-m18">
						<Button
							variant={view === "pantry" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5"
							onClick={() => setView("pantry")}
						>
							<Package className="size-3.5" />
							<span>{t("pantry.title")}</span>
						</Button>
						<Button
							variant={view === "shop" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5"
							onClick={() => setView("shop")}
						>
							<ShoppingBag className="size-3.5" />
							<span>{t("pantry.shopMode")}</span>
						</Button>
					</div>
				</div>

				{view === "pantry" ? (
					<PantryList householdId={householdId} />
				) : (
					<InShopSearch householdId={householdId} />
				)}

				<InvitePanel householdId={householdId} />
			</div>
		</AppShell>
	);
}
