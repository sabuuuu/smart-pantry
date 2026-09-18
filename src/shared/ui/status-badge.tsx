import { AlertTriangle, Check, ClockAlert, HelpCircle, X } from "lucide-react";
import type { ComponentProps } from "react";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "./badge";

export type StatusVerdict =
	| "have"
	| "in_stock"
	| "low"
	| "out"
	| "expired"
	| "unknown";

type NormalizedVerdict = "have" | "low" | "out" | "expired" | "unknown";

export type StatusBadgeProps = Omit<ComponentProps<typeof Badge>, "tone"> & {
	status: StatusVerdict;
	label?: string;
	showIcon?: boolean;
	iconOnly?: boolean;
};

const STATUS_CONFIG = {
	have: {
		tone: "have",
		icon: Check,
		messageKey: "status.have",
	},
	low: {
		tone: "low",
		icon: AlertTriangle,
		messageKey: "status.low",
	},
	out: {
		tone: "out",
		icon: X,
		messageKey: "status.out",
	},
	expired: {
		tone: "expired",
		icon: ClockAlert,
		messageKey: "status.expired",
	},
	unknown: {
		tone: "unknown",
		icon: HelpCircle,
		messageKey: "status.unknown",
	},
} as const;

/**
 * Single source of truth for status colour, icon, and label.
 * Maps verdict (have/in_stock, low, out, expired, unknown) to Badge tone and message key.
 */
export function StatusBadge({
	status,
	label,
	showIcon = true,
	iconOnly = false,
	className,
	...props
}: StatusBadgeProps) {
	const { t } = useTranslation();
	const normalized: NormalizedVerdict = status === "in_stock" ? "have" : status;
	const config = STATUS_CONFIG[normalized] ?? STATUS_CONFIG.unknown;
	const Icon = config.icon;
	const resolvedLabel = label ?? t(config.messageKey);

	if (iconOnly) {
		return (
			<Badge
				tone={config.tone}
				aria-label={resolvedLabel}
				className={className}
				{...props}
			>
				<Icon aria-hidden="true" />
			</Badge>
		);
	}

	return (
		<Badge tone={config.tone} className={className} {...props}>
			{showIcon ? <Icon aria-hidden="true" /> : null}
			<span>{resolvedLabel}</span>
		</Badge>
	);
}
