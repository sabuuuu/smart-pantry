import type { ReactNode } from "react";
import { cn } from "~/shared/lib/utils";

/**
 * Page frame: safe-area padding for notched phones, a sticky header, and the
 * offline banner slot. The bottom navigation lands in Phase 2, when there is
 * more than one destination to navigate between.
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
			{banner}
			{header ? (
				<header className="sticky top-0 z-10 border-b border-line bg-surface-raised pt-[env(safe-area-inset-top)]">
					<div className="mx-auto flex h-14 w-full max-w-2xl items-center gap-2 px-4">
						{header}
					</div>
				</header>
			) : null}
			<main
				className={cn(
					"mx-auto w-full max-w-2xl flex-1 px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]",
					className,
				)}
			>
				{children}
			</main>
		</div>
	);
}
