import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "~/shared/lib/utils";

/**
 * The "nothing here yet" panel. Receives resolved strings, never message keys —
 * translation happens at the call site so this stays presentational.
 */
export function EmptyState({
	icon: Icon,
	title,
	body,
	action,
	className,
}: {
	icon: LucideIcon;
	title: string;
	body?: string;
	action?: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"squircle squircle-m3 flex flex-col items-center gap-3 bg-surface-sunken px-6 py-10 text-center",
				className,
			)}
		>
			<Icon className="size-8 text-content-subtle" aria-hidden="true" />
			<h2 className="text-base font-semibold text-content">{title}</h2>
			{body ? (
				<p className="max-w-sm text-sm text-content-muted">{body}</p>
			) : null}
			{action ? <div className="mt-2">{action}</div> : null}
		</div>
	);
}
