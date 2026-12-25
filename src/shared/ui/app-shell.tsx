import type { ReactNode } from "react";
import { cn } from "~/shared/lib/utils";
import { Navbar } from "~/shared/ui/navbar";
import { OfflineBanner } from "~/shared/ui/offline-banner";

/**
 * Page frame: safe-area padding for notched phones, a sticky header, and the
 * offline banner slot.
 */
export function AppShell({
	header,
	banner,
	children,
	className,
}: {
	header?: ReactNode;
	banner?: ReactNode;
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className="flex min-h-dvh flex-col bg-surface text-content">
			<OfflineBanner />
			{banner}
			{header ? <Navbar maxWidth="max-w-5xl">{header}</Navbar> : null}
			<main
				className={cn(
					"mx-auto w-full max-w-5xl flex-1 px-3.5 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-6",
					className,
				)}
			>
				{children}
			</main>
		</div>
	);
}
