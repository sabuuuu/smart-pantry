import { cn } from "~/shared/lib/utils";

export type MenuToggleIconProps = {
	open: boolean;
	duration?: number;
	className?: string;
};

export function MenuToggleIcon({
	open,
	duration = 300,
	className,
}: MenuToggleIconProps) {
	return (
		<div
			className={cn(
				"relative flex size-5 flex-col items-center justify-center",
				className,
			)}
			aria-hidden="true"
		>
			<span
				className={cn(
					"h-0.5 w-4.5 origin-center bg-current transition-all",
					open ? "translate-y-1.5 rotate-45" : "mb-1",
				)}
				style={{ transitionDuration: `${duration}ms` }}
			/>
			<span
				className={cn(
					"h-0.5 w-4.5 bg-current transition-all",
					open ? "scale-0 opacity-0" : "mb-1",
				)}
				style={{ transitionDuration: `${duration}ms` }}
			/>
			<span
				className={cn(
					"h-0.5 w-4.5 origin-center bg-current transition-all",
					open ? "-translate-y-1.5 -rotate-45" : "",
				)}
				style={{ transitionDuration: `${duration}ms` }}
			/>
		</div>
	);
}
