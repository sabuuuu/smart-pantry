import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "~/shared/lib/utils";

/**
 * The capsule tag from DESIGN.md §1 — the generic pill, not the domain verdict.
 * `StatusBadge` (Phase 2) maps a verdict to a tone, an icon and a label; this is
 * only the shape it will be built on.
 */
const badgeVariants = cva(
	"inline-flex shrink-0 items-center gap-1 rounded-pill px-3 py-1 text-xs font-bold tracking-wide uppercase [&_svg]:size-3.5",
	{
		variants: {
			tone: {
				have: "bg-status-have-soft text-status-have",
				low: "bg-status-low-soft text-status-low",
				out: "bg-status-out-soft text-status-out",
				expired: "bg-status-expired-soft text-status-expired",
				unknown: "bg-status-unknown-soft text-status-unknown",
				brand: "bg-brand-muted text-brand",
			},
		},
		defaultVariants: { tone: "unknown" },
	},
);

export function Badge({
	className,
	tone,
	...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
	return (
		<span
			data-slot="badge"
			className={cn(badgeVariants({ tone, className }))}
			{...props}
		/>
	);
}

export { badgeVariants };
