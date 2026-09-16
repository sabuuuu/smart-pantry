import type { ComponentProps } from "react";
import { cn } from "~/shared/lib/utils";

/** `h-11` by default: this is typed one-handed, standing in a shop. */
export function Input({ className, ...props }: ComponentProps<"input">) {
	return (
		<input
			data-slot="input"
			className={cn(
				"h-11 w-full rounded-md border border-line bg-surface-raised px-3 text-base text-content",
				"placeholder:text-content-subtle",
				"outline-none transition-all focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/30",
				"disabled:pointer-events-none disabled:opacity-50",
				"aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/20",
				className,
			)}
			{...props}
		/>
	);
}
