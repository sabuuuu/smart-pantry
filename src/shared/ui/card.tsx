import type { ComponentProps } from "react";
import { cn } from "~/shared/lib/utils";

/**
 * The pillowed white container everything sits in — DESIGN.md §1. White lifts
 * off the oat canvas; in dark the espresso lifts off a deeper espresso.
 */
export function Card({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			data-slot="card"
			className={cn(
				"squircle squircle-m3 bg-surface-raised p-4 shadow-soft",
				className,
			)}
			{...props}
		/>
	);
}
