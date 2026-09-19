import { ChefHat } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Card } from "~/shared/ui/card";

type ItemState = "have" | "low" | "out";

export function PantrySimulator() {
	const { t } = useTranslation();

	const [items, setItems] = useState<Record<string, ItemState>>({
		pasta: "have",
		eggs: "have",
		tomatoes: "have",
		cheese: "have",
	});

	const toggleState = (key: string) => {
		setItems((prev) => {
			const current = prev[key];
			const next: ItemState =
				current === "have" ? "low" : current === "low" ? "out" : "have";
			return { ...prev, [key]: next };
		});
	};

	const outCount = Object.values(items).filter((s) => s === "out").length;
	const isReady = outCount === 0;
	const isMissingOne = outCount === 1;

	const ingredientList = [
		{ key: "pasta", emoji: "🍝", label: t("landing.simPasta") },
		{ key: "eggs", emoji: "🥚", label: t("landing.simEggs") },
		{ key: "tomatoes", emoji: "🍅", label: t("landing.simTomatoes") },
		{ key: "cheese", emoji: "🧀", label: t("landing.simCheese") },
	];

	return (
		<section className="py-10 md:py-14">
			<Card className="overflow-hidden border border-line bg-surface-raised p-6 sm:p-8 shadow-card">
				<div className="flex flex-col gap-2 text-center items-center max-w-xl mx-auto">
					<h2 className="font-display text-xl sm:text-2xl font-bold text-content-strong">
						{t("landing.simTitle")}
					</h2>
					<p className="text-sm text-content-muted">
						{t("landing.simSubtitle")}
					</p>
				</div>

				{/* 4 Interactive Pantry Items */}
				<div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
					{ingredientList.map(({ key, emoji, label }) => {
						const state = items[key];
						return (
							<button
								key={key}
								type="button"
								onClick={() => toggleState(key)}
								className={cn(
									"tap-spring flex flex-col items-center justify-between p-4 squircle squircle-m18 border transition-all duration-200 text-left",
									state === "have" &&
										"border-status-have/40 bg-status-have-soft/50 hover:bg-status-have-soft",
									state === "low" &&
										"border-status-low/40 bg-status-low-soft/50 hover:bg-status-low-soft",
									state === "out" &&
										"border-status-out/40 bg-status-out-soft/50 hover:bg-status-out-soft",
								)}
								aria-label={`${label}: ${state}`}
							>
								<span className="text-3xl sm:text-4xl mb-2">{emoji}</span>
								<span className="font-semibold text-sm text-content-strong">
									{label}
								</span>
								<span className="mt-2">
									<Badge tone={state}>
										{state === "have"
											? t("landing.simStatusHave")
											: state === "low"
												? t("landing.simStatusLow")
												: t("landing.simStatusOut")}
									</Badge>
								</span>
							</button>
						);
					})}
				</div>

				{/* Dynamic Verdict Box */}
				<div className="squircle squircle-m18 border border-line bg-surface-sunken/60 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
					<div className="flex items-center gap-3">
						<div className="flex size-10 shrink-0 items-center justify-center squircle squircle-m18 bg-brand text-brand-content shadow-soft">
							<ChefHat className="size-5" />
						</div>
						<div className="text-left">
							<p className="font-display font-semibold text-sm text-content-strong">
								{isReady
									? t("landing.simVerdictReady")
									: isMissingOne
										? t("landing.simVerdictMissingOne")
										: t("landing.simVerdictShopNeeded")}
							</p>
							<p className="text-xs text-content-muted mt-0.5">
								Tap any ingredient card above to flip its pantry status.
							</p>
						</div>
					</div>

					<Badge
						tone={isReady ? "have" : isMissingOne ? "low" : "out"}
						className="shrink-0 text-sm px-3 py-1 font-semibold"
					>
						{isReady
							? t("landing.previewReady")
							: isMissingOne
								? t("landing.previewMissing")
								: "Restock"}
					</Badge>
				</div>
			</Card>
		</section>
	);
}
