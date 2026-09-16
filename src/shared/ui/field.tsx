import { useId } from "react";
import { cn } from "~/shared/lib/utils";
import { Input } from "./input";

/**
 * Label + input + error, wired together with a generated id so the label is
 * always associated and the error is always announced.
 */
export function Field({
	label,
	error,
	className,
	...props
}: React.ComponentProps<typeof Input> & { label: string; error?: string }) {
	const id = useId();
	const errorId = `${id}-error`;

	return (
		<div className={cn("flex flex-col gap-1.5", className)}>
			<label htmlFor={id} className="text-sm font-medium text-content">
				{label}
			</label>
			<Input
				id={id}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? errorId : undefined}
				{...props}
			/>
			{error ? (
				<p id={errorId} role="alert" className="text-sm text-danger">
					{error}
				</p>
			) : null}
		</div>
	);
}
