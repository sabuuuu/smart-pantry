import { useMutation } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { toMessageKey } from "~/shared/lib/errors";
import { Button } from "~/shared/ui/button";
import { EmptyState } from "~/shared/ui/empty-state";
import { createInviteFn } from "../index";

export function InvitePanel({ householdId }: { householdId: string }) {
	const { t } = useTranslation();

	const invite = useMutation({
		mutationFn: () =>
			createInviteFn({ data: { householdId, email: null, role: "member" } }),
	});

	if (invite.data) {
		return (
			<EmptyState
				icon={UserPlus}
				title={t("household.invite")}
				body={t("household.inviteCreated")}
				action={
					<code className="select-all squircle squircle-m18 border border-line/40 bg-surface-raised px-6 py-3 text-center font-display text-2xl font-bold tracking-[0.25em] text-content-strong shadow-soft">
						{invite.data.code}
					</code>
				}
			/>
		);
	}

	return (
		<EmptyState
			icon={UserPlus}
			title={t("household.invite")}
			body={t("household.inviteSubtitle")}
			action={
				<div className="flex flex-col items-center gap-2">
					<Button
						disabled={invite.isPending}
						onClick={() => invite.mutate()}
						className="gap-2"
					>
						<UserPlus className="size-4" aria-hidden="true" />
						<span>{t("household.invite")}</span>
					</Button>
					{invite.error ? (
						<p role="alert" className="text-sm text-danger mt-1">
							{t(toMessageKey(invite.error))}
						</p>
					) : null}
				</div>
			}
		/>
	);
}
