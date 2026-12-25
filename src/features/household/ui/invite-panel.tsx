import { useMutation } from "@tanstack/react-query";
import { UserMinus, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import type { MemberRole } from "~/db/schema";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Card } from "~/shared/ui/card";
import { EmptyState } from "~/shared/ui/empty-state";
import { createInviteFn } from "../index";
import {
	useHouseholdMembers,
	useRemoveMember,
	useUpdateMemberRole,
} from "../queries/use-members";

const ROLE_KEYS: Record<
	MemberRole,
	"household.roleOwner" | "household.roleAdmin" | "household.roleMember"
> = {
	owner: "household.roleOwner",
	admin: "household.roleAdmin",
	member: "household.roleMember",
};

export function InvitePanel({
	householdId,
	currentRole = "member",
	currentUserId,
}: {
	householdId: string;
	currentRole?: MemberRole;
	currentUserId?: string;
}) {
	const { t } = useTranslation();
	const notify = useNotify();
	const [inviteRole, setInviteRole] = useState<"member" | "admin">("member");

	const membersQuery = useHouseholdMembers(householdId);
	const updateRole = useUpdateMemberRole();
	const removeMember = useRemoveMember();

	const invite = useMutation({
		mutationFn: () =>
			createInviteFn({ data: { householdId, email: null, role: inviteRole } }),
		onSuccess: () => notify.success("toast.inviteCreated"),
		onError: (error) => notify.error(error),
	});

	const canInvite = currentRole === "owner" || currentRole === "admin";
	const members = membersQuery.data ?? [];

	return (
		<div className="flex flex-col gap-6">
			{canInvite ? (
				invite.data ? (
					<EmptyState
						icon={UserPlus}
						title={t("household.invite")}
						body={t("household.inviteCreated")}
						action={
							<div className="flex flex-col items-center gap-3">
								<code className="select-all squircle squircle-m18 border border-line/40 bg-surface-raised px-6 py-3 text-center font-display text-2xl font-bold tracking-[0.25em] text-content-strong shadow-soft">
									{invite.data.code}
								</code>
								<Badge tone="brand">{t(ROLE_KEYS[invite.data.role])}</Badge>
							</div>
						}
					/>
				) : (
					<EmptyState
						icon={UserPlus}
						title={t("household.invite")}
						body={t("household.inviteSubtitle")}
						action={
							<div className="flex flex-col items-center gap-3">
								<div className="flex items-center gap-1 bg-surface-sunken p-1 squircle squircle-m18">
									<Button
										type="button"
										size="sm"
										variant={inviteRole === "member" ? "default" : "ghost"}
										onClick={() => setInviteRole("member")}
										className="h-8 px-3 text-xs"
									>
										{t("household.roleMember")}
									</Button>
									<Button
										type="button"
										size="sm"
										variant={inviteRole === "admin" ? "default" : "ghost"}
										onClick={() => setInviteRole("admin")}
										className="h-8 px-3 text-xs"
									>
										{t("household.roleAdmin")}
									</Button>
								</div>
								<Button
									loading={invite.isPending}
									onClick={() => invite.mutate()}
									className="gap-2"
								>
									<UserPlus className="size-4" aria-hidden="true" />
									<span>{t("household.invite")}</span>
								</Button>
							</div>
						}
					/>
				)
			) : null}

			<Card className="flex flex-col gap-4 border border-line/60 bg-surface-raised p-4 sm:p-5 shadow-soft squircle squircle-m3">
				<div className="flex items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						<Users className="size-4.5 text-brand" aria-hidden="true" />
						<h3 className="text-base font-bold text-content-strong">
							{t("household.membersTitle")}
						</h3>
					</div>
					<span className="text-xs text-content-muted">
						{t("household.members", { count: members.length })}
					</span>
				</div>

				{membersQuery.isLoading ? (
					<div className="h-14 bg-surface-sunken squircle squircle-m18 animate-pulse" />
				) : (
					<ul className="flex flex-col gap-2">
						{members.map((member) => {
							const isSelf = member.userId === currentUserId;
							const canEditRole =
								currentRole === "owner" && !isSelf && member.role !== "owner";
							const canRemove =
								!isSelf &&
								member.role !== "owner" &&
								(currentRole === "owner" ||
									(currentRole === "admin" && member.role === "member"));

							return (
								<li
									key={member.userId}
									className="flex flex-wrap items-center justify-between gap-2 bg-surface-sunken px-3 py-2.5 squircle squircle-m18"
								>
									<div className="flex min-w-0 items-center gap-2">
										<span className="truncate text-sm font-semibold text-content-strong">
											{member.displayName ?? t("household.memberFallback")}
										</span>
										{isSelf ? (
											<span className="text-xs text-content-muted">
												({t("household.you")})
											</span>
										) : null}
									</div>

									<div className="flex items-center gap-2">
										{canEditRole ? (
											<select
												aria-label={t("household.roleSelectLabel")}
												value={member.role}
												disabled={updateRole.isPending}
												onChange={(e) => {
													const nextRole =
														e.target.value === "admin" ? "admin" : "member";
													updateRole.mutate({
														householdId,
														userId: member.userId,
														role: nextRole,
													});
												}}
												className="h-9 bg-surface px-2.5 text-xs font-medium text-content-strong border border-line squircle squircle-m18 outline-none focus:ring-2 focus:ring-ring"
											>
												<option value="member">
													{t("household.roleMember")}
												</option>
												<option value="admin">
													{t("household.roleAdmin")}
												</option>
											</select>
										) : (
											<Badge tone={member.role === "owner" ? "brand" : "have"}>
												{t(ROLE_KEYS[member.role])}
											</Badge>
										)}

										{canRemove ? (
											<Button
												type="button"
												variant="ghost"
												size="icon"
												aria-label={t("household.removeMember")}
												title={t("household.removeMember")}
												disabled={removeMember.isPending}
												onClick={() =>
													removeMember.mutate({
														householdId,
														userId: member.userId,
													})
												}
												className="size-9 text-content-muted hover:bg-status-out-soft hover:text-status-out"
											>
												<UserMinus className="size-4" aria-hidden="true" />
											</Button>
										) : null}
									</div>
								</li>
							);
						})}
					</ul>
				)}
			</Card>
		</div>
	);
}
