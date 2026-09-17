import type { ComponentProps } from "react";
import { useId } from "react";
import { cn } from "~/shared/lib/utils";
import { Input } from "./input";
import { Label } from "./label";

/**
 * Label + input + error, wired together with a generated id so the label is
 * always associated and the error is always announced.
 */
export function Field({
	label,
	error,
	className,
	...props
}: ComponentProps<typeof Input> & { label: string; error?: string }) {
	const id = useId();
	const errorId = `${id}-error`;

	return (
		<div className={cn("flex flex-col gap-1.5", className)}>
			<Label htmlFor={id} className="px-1">
				{label}
			</Label>
			<Input
				id={id}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? errorId : undefined}
				{...props}
			/>
			{error ? (
				<p id={errorId} role="alert" className="px-1 text-sm text-destructive">
					{error}
				</p>
			) : null}
		</div>
	);
}
