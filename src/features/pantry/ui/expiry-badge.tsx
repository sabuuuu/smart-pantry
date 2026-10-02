import { ClockAlert } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";

export type ExpiryBadgeProps = {
	daysUntilExpiry?: number | null;
	isExpired?: boolean;
	isExpiringSoon?: boolean;
	compact?: boolean;
	className?: string;
};

/**
 * Visual pill indicating expiration urgency.
 * Uses semantic status tokens from the design system.
 */
export function ExpiryBadge({
	daysUntilExpiry,
	isExpired,
	isExpiringSoon,
	compact = false,
	className,
}: ExpiryBadgeProps) {
	const { t } = useTranslation();

	if (daysUntilExpiry == null) return null;

	// 1. Already expired
	if (daysUntilExpiry < 0 || isExpired) {
		const days = Math.abs(daysUntilExpiry);
		const label = compact
			? t("pantry.expiredAgoCompact", { days: String(days) })
			: t("pantry.expiredAgo", { days: String(days) });

		return (
			<Badge
				tone="expired"
				className={cn(
					"normal-case tracking-normal font-semibold gap-1 shrink-0",
					compact && "px-2 py-0.5 text-[0.6875rem]",
					className,
				)}
			>
				<ClockAlert className="size-3 shrink-0" aria-hidden="true" />
				<span>{label}</span>
			</Badge>
		);
	}

	// 2. Expires today
	if (daysUntilExpiry === 0) {
		return (
			<Badge
				tone="low"
				className={cn(
					"normal-case tracking-normal font-semibold gap-1 shrink-0",
					compact && "px-2 py-0.5 text-[0.6875rem]",
					className,
				)}
			>
				<ClockAlert className="size-3 shrink-0" aria-hidden="true" />
				<span>{t("pantry.expiresToday")}</span>
			</Badge>
		);
	}

	// 3. Urgent (1 to 3 days)
	if (daysUntilExpiry <= 3 || isExpiringSoon) {
		const label = compact
			? t("pantry.expiresInCompact", { days: String(daysUntilExpiry) })
			: t("pantry.expiresIn", { days: String(daysUntilExpiry) });

		return (
			<Badge
				tone="low"
				className={cn(
					"normal-case tracking-normal font-semibold gap-1 shrink-0",
					compact && "px-2 py-0.5 text-[0.6875rem]",
					className,
				)}
			>
				<ClockAlert className="size-3 shrink-0" aria-hidden="true" />
				<span>{label}</span>
			</Badge>
		);
	}

	// 4. Upcoming (4 to 7 days)
	if (daysUntilExpiry <= 7) {
		const label = compact
			? t("pantry.expiresInCompact", { days: String(daysUntilExpiry) })
			: t("pantry.expiresIn", { days: String(daysUntilExpiry) });

		return (
			<Badge
				tone="brand"
				className={cn(
					"normal-case tracking-normal font-semibold gap-1 shrink-0",
					compact && "px-2 py-0.5 text-[0.6875rem]",
					className,
				)}
			>
				<ClockAlert className="size-3 shrink-0" aria-hidden="true" />
				<span>{label}</span>
			</Badge>
		);
	}

	// If > 7 days and compact, don't clutter the view
	if (compact) return null;

	return (
		<Badge
			tone="unknown"
			className={cn(
				"normal-case tracking-normal font-medium gap-1 shrink-0 opacity-80",
				className,
			)}
		>
			<ClockAlert className="size-3 shrink-0" aria-hidden="true" />
			<span>{t("pantry.expiresIn", { days: String(daysUntilExpiry) })}</span>
		</Badge>
	);
}
