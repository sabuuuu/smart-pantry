import type { ComponentProps } from "react";

import { cn } from "~/shared/lib/utils";

/**
 * Squircle corners and a hairline border that only commits on focus — the
 * field should recede until you touch it. Same height and shape as `Button`,
 * so a form and its submit never read as two designs.
 */
function Input({ className, type, ...props }: ComponentProps<"input">) {
	return (
		<input
			type={type}
			data-slot="input"
			className={cn(
				"squircle squircle-m18 flex h-12 w-full px-4 text-base font-medium text-foreground",
				"border border-primary/20 bg-card/50",
				"placeholder:font-normal placeholder:text-primary/40",
				"outline-none transition-all",
				"focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/30",
				"disabled:cursor-not-allowed disabled:opacity-50",
				"aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/30",
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
