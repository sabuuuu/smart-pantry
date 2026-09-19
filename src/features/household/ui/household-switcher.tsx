import { Link } from "@tanstack/react-router";
import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import type { Session } from "../index";

export function HouseholdSwitcher({
	households,
	currentId,
	className,
}: {
	households: Session["households"];
	currentId: string;
	className?: string;
}) {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const current = households.find((h) => h.id === currentId);

	if (households.length <= 1) {
		return (
			<span className={cn("truncate font-semibold text-navbar-fg", className)}>
				{current?.name}
			</span>
		);
	}

	return (
		<div className="relative">
			<Button
				variant="ghost"
				size="lg"
				className={cn(
					"text-navbar-fg hover:bg-navbar-fg/10 hover:text-navbar-fg",
					className,
				)}
				aria-expanded={open}
				aria-label={t("household.switcherLabel")}
				onClick={() => setOpen((value) => !value)}
			>
				<span className="truncate font-semibold">{current?.name}</span>
				<ChevronsUpDown aria-hidden="true" />
			</Button>
			{open ? (
				<ul className="absolute left-0 top-full z-20 mt-1 min-w-56 squircle squircle-m3 overflow-hidden border border-line bg-surface-raised py-1 shadow-lg text-content">
					{households.map((household) => (
						<li key={household.id}>
							<Link
								to="/h/$householdId"
								params={{ householdId: household.id }}
								onClick={() => setOpen(false)}
								className={cn(
									"flex h-11 items-center gap-2 px-3 text-sm hover:bg-surface-sunken",
									household.id === currentId && "font-semibold text-brand",
								)}
							>
								<Check
									aria-hidden="true"
									className={cn(
										"size-4 shrink-0",
										household.id !== currentId && "invisible",
									)}
								/>
								<span className="truncate">{household.name}</span>
							</Link>
						</li>
					))}
				</ul>
			) : null}
		</div>
	);
}
