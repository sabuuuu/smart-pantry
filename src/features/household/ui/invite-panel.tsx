import { useMutation } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { toMessageKey } from "~/shared/lib/errors";
import { Button } from "~/shared/ui/button";
import { createInviteFn } from "../index";

export function InvitePanel({ householdId }: { householdId: string }) {
	const { t } = useTranslation();

	const invite = useMutation({
		mutationFn: () =>
			createInviteFn({ data: { householdId, email: null, role: "member" } }),
	});

	return (
		<section className="flex flex-col gap-3 rounded-lg border border-line bg-surface-raised p-4">
			<h2 className="font-semibold">{t("household.invite")}</h2>
			{invite.data ? (
				<div className="flex flex-col gap-2">
					<code className="select-all rounded-md bg-surface-sunken px-3 py-3 text-center text-lg font-semibold tracking-widest">
						{invite.data.code}
					</code>
					<p className="text-sm text-content-muted">
						{t("household.inviteCreated")}
					</p>
				</div>
			) : (
				<Button
					size="xl"
					variant="outline"
					disabled={invite.isPending}
					onClick={() => invite.mutate()}
				>
					<UserPlus aria-hidden="true" />
					{t("household.invite")}
				</Button>
			)}
			{invite.error ? (
				<p role="alert" className="text-sm text-danger">
					{t(toMessageKey(invite.error))}
				</p>
			) : null}
		</section>
	);
}
