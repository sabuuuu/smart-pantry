import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "~/shared/lib/utils";

const buttonVariants = cva(
	"tap-spring squircle squircle-m18 inline-flex shrink-0 items-center justify-center gap-2 border border-transparent whitespace-nowrap text-sm font-medium outline-none focus-visible:ring-1 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default:
					"border-primary bg-primary text-primary-foreground hover:bg-primary/90",
				destructive:
					"bg-destructive text-destructive-foreground hover:bg-destructive/90",
				// Hairline that only commits on hover/focus, matching Input.
				outline:
					"border-primary/20 bg-card/50 text-primary hover:border-primary hover:bg-primary/5 focus-visible:border-primary",
				secondary:
					"bg-secondary text-secondary-foreground hover:bg-secondary/80",
				ghost: "hover:bg-accent hover:text-accent-foreground",
				link: "text-primary underline-offset-4 hover:underline",
			},
			size: {
				sm: "h-9 px-3",
				default: "h-10 px-4 py-2",
				lg: "h-11 px-6",
				// 48px — DESIGN.md's tap-target floor. Anything a thumb presses.
				xl: "h-12 px-6 text-base",
				// 56px — hero CTA.
				"2xl": "h-14 px-8 text-base",
				icon: "size-10",
				"icon-lg": "size-12",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

/**
 * `asChild` renders these styles onto a child element — use it for links
 * (`<Button asChild><Link to="/x" /></Button>`) rather than spreading
 * `buttonVariants()` onto a className, which skips `cn()` and lets the base and
 * variant classes collide with CSS source order deciding the winner.
 */
function Button({
	className,
	variant,
	size,
	asChild = false,
	loading = false,
	children,
	disabled,
	...props
}: ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
		/**
		 * Swaps the leading icon for a spinner and blocks input. The label stays
		 * put so the button does not resize mid-press and move under the thumb.
		 */
		loading?: boolean;
	}) {
	const Comp = asChild ? Slot : "button";

	// `asChild` forwards to a single child element; injecting a spinner sibling
	// would break that contract, so links render unchanged.
	if (asChild) {
		return (
			<Comp
				data-slot="button"
				className={cn(buttonVariants({ variant, size, className }))}
				{...props}
			>
				{children}
			</Comp>
		);
	}

	return (
		<button
			data-slot="button"
			data-loading={loading || undefined}
			aria-busy={loading || undefined}
			disabled={disabled || loading}
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		>
			{loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
			{children}
		</button>
	);
}

export { Button, buttonVariants };
