import { useEffect, useState } from "react";
import { useIsMobile } from "~/shared/hooks/use-mobile";
import { cn } from "~/shared/lib/utils";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "./dialog";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "./drawer";

/**
 * Width is a prop, not a class.
 *
 * Both this component and `DialogContent` carry their own `max-w-*`, so setting
 * width through `className` depends on `twMerge` resolving three competing
 * classes correctly — it works, but it is invisible and easy to get wrong. A
 * named size is the surface the design system should expose.
 */
const SIZES = {
	sm: "sm:max-w-sm",
	md: "sm:max-w-lg",
	lg: "sm:max-w-2xl",
	xl: "sm:max-w-4xl",
} as const;

export type ResponsiveModalSize = keyof typeof SIZES;

export interface ResponsiveModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description?: string;
	children: React.ReactNode;
	className?: string;
	/** Desktop width. Drawers are always full width on mobile. */
	size?: ResponsiveModalSize;
	hideHeader?: boolean;
	showCloseButton?: boolean;
}

export function ResponsiveModal({
	open,
	onOpenChange,
	title,
	description,
	children,
	className,
	size = "md",
	hideHeader = false,
	showCloseButton = true,
}: ResponsiveModalProps) {
	const isMobile = useIsMobile();
	const [isMounted, setIsMounted] = useState(false);

	useEffect(() => {
		setIsMounted(true);
	}, []);

	if (!isMounted) {
		return null;
	}

	if (isMobile) {
		return (
			<Drawer open={open} onOpenChange={onOpenChange}>
				<DrawerContent
					className={cn(
						"max-h-[90dvh] border-t border-line bg-surface-raised text-content squircle-t squircle-m3 outline-none",
						className,
					)}
				>
					<DrawerHeader
						className={cn("px-5 pt-3 pb-2 text-left", hideHeader && "sr-only")}
					>
						<DrawerTitle>{title}</DrawerTitle>
						{description && (
							<DrawerDescription>{description}</DrawerDescription>
						)}
					</DrawerHeader>
					<div className="overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
						{children}
					</div>
				</DrawerContent>
			</Drawer>
		);
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={showCloseButton}
				className={cn(
					"w-[calc(100vw-2rem)] overflow-hidden border border-line bg-surface-raised p-0 text-content shadow-float squircle squircle-m3 outline-none",
					SIZES[size],
					className,
				)}
			>
				<DialogHeader
					className={cn("px-6 pt-6 pb-2 text-left", hideHeader && "sr-only")}
				>
					<DialogTitle>{title}</DialogTitle>
					{description && <DialogDescription>{description}</DialogDescription>}
				</DialogHeader>
				<div className="max-h-[80vh] overflow-y-auto px-6 pb-6">{children}</div>
			</DialogContent>
		</Dialog>
	);
}
