import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "~/shared/hooks/use-online-status";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";

export type OfflineBannerProps = {
	className?: string;
};

export function OfflineBanner({ className }: OfflineBannerProps) {
	const isOnline = useOnlineStatus();
	const { t } = useTranslation();

	if (isOnline) {
		return null;
	}

	return (
		<aside
			aria-live="polite"
			className={cn(
				"relative z-50 flex flex-wrap items-center justify-center gap-2 bg-status-low-soft text-status-low border-b border-status-low/30 px-4 py-2 text-xs font-semibold tracking-wide transition-all shadow-soft",
				className,
			)}
		>
			<WifiOff className="size-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
			<span>{t("app.offlineBanner")}</span>
			<span className="opacity-75 hidden sm:inline">
				— {t("app.offlineNotice")}
			</span>
		</aside>
	);
}
