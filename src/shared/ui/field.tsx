import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { cn } from "~/shared/lib/utils";
import { Input } from "./input";
import { Label } from "./label";

/**
 * Label + input + error, wired together with a generated id so the label is
 * always associated and the error is always announced.
 *
 * `trailing` sits inside the input's right edge — a show-password toggle, say;
 * the input pads itself so text never runs under it. `describedBy` links extra
 * help (a rules checklist) to the input for screen readers.
 */
export function Field({
	label,
	error,
	trailing,
	describedBy,
	className,
	...props
}: ComponentProps<typeof Input> & {
	label: string;
	error?: string;
	trailing?: ReactNode;
	describedBy?: string;
}) {
	const id = useId();
	const errorId = `${id}-error`;
	const describedIds = [error ? errorId : null, describedBy]
		.filter(Boolean)
		.join(" ");

	return (
		<div className={cn("flex flex-col gap-1.5", className)}>
			<Label htmlFor={id} className="px-1">
				{label}
			</Label>
			<div className="relative">
				<Input
					id={id}
					aria-invalid={error ? true : undefined}
					aria-describedby={describedIds || undefined}
					className={trailing ? "pr-13" : undefined}
					{...props}
				/>
				{trailing ? (
					<div className="absolute inset-y-0 right-1 flex items-center">
						{trailing}
					</div>
				) : null}
			</div>
			{error ? (
				<p id={errorId} role="alert" className="px-1 text-sm text-destructive">
					{error}
				</p>
			) : null}
		</div>
	);
}
