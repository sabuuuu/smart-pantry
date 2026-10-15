import { Check, ExternalLink, Send } from "lucide-react";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import {
	useCreateTelegramLink,
	useTelegramStatus,
	useUnlinkTelegram,
} from "../queries/use-telegram";

/**
 * Links the signed-in member's Telegram chat. Two steps, not one: the link is
 * created by a server call, and opening a tab after an `await` is blocked as a
 * popup on iOS — so the first tap fetches the link and the second opens it.
 *
 * Sits inside a form, so every button is `type="button"`.
 */
export function TelegramLinkCard({ className }: { className?: string }) {
	const { t } = useTranslation();
	const notify = useNotify();
	const status = useTelegramStatus();
	const createLink = useCreateTelegramLink();
	const unlink = useUnlinkTelegram();

	const isLinked = status.data?.isLinked === true;
	const isConfigured = status.data?.isConfigured !== false;

	return (
		<div
			className={cn(
				"flex flex-col gap-3 p-4 bg-surface-sunken squircle squircle-m18",
				className,
			)}
		>
			<div className="flex items-start justify-between gap-4">
				<div className="flex items-center gap-2">
					<Send className="size-4.5 text-content-muted" aria-hidden="true" />
					<div>
						<p className="font-semibold text-content-strong">
							{t("telegram.title")}
						</p>
						<p className="text-xs text-content-muted mt-0.5">
							{isConfigured
								? t("telegram.description")
								: t("telegram.notConfigured")}
						</p>
					</div>
				</div>
				{isLinked ? (
					<Badge tone="brand" className="gap-1 shrink-0">
						<Check className="size-3" aria-hidden="true" />
						{t("telegram.connected")}
					</Badge>
				) : null}
			</div>

			{!isConfigured || status.isLoading ? null : isLinked ? (
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="self-start"
					loading={unlink.isPending}
					onClick={() =>
						unlink.mutate(undefined, {
							onSuccess: () => {
								createLink.reset();
								notify.success("telegram.disconnected");
							},
							onError: (error) => notify.error(error),
						})
					}
				>
					{t("telegram.disconnect")}
				</Button>
			) : createLink.data ? (
				<div className="flex flex-col gap-2">
					<Button size="sm" className="self-start gap-2" asChild>
						<a href={createLink.data.url} target="_blank" rel="noreferrer">
							<ExternalLink aria-hidden="true" />
							{t("telegram.open")}
						</a>
					</Button>
					<p className="text-xs text-content-muted">{t("telegram.openHint")}</p>
				</div>
			) : (
				<Button
					type="button"
					size="sm"
					className="self-start gap-2"
					loading={createLink.isPending}
					onClick={() =>
						createLink.mutate(undefined, {
							onError: (error) => notify.error(error),
						})
					}
				>
					<Send aria-hidden="true" />
					{t("telegram.connect")}
				</Button>
			)}
		</div>
	);
}
