import { Check, Clock, Copy, Sparkles, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useMorningDigest } from "../queries/use-digest";

export type DigestModalProps = {
	readonly householdId: string;
	readonly open: boolean;
	readonly onOpenChange: (open: boolean) => void;
	readonly className?: string;
};

export function DigestModal({
	householdId,
	open,
	onOpenChange,
	className,
}: DigestModalProps) {
	const { t, locale } = useTranslation();
	const [hasCopied, setHasCopied] = useState(false);

	const { data: digest, isLoading } = useMorningDigest(householdId, locale);

	const handleCopy = async () => {
		if (!digest) return;
		try {
			await navigator.clipboard.writeText(digest.markdown);
			setHasCopied(true);
			setTimeout(() => setHasCopied(false), 2000);
		} catch {
			// Fallback silently if clipboard permissions are restricted
		}
	};

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={onOpenChange}
			title={t("digest.title")}
			description={digest?.householdName ?? t("digest.subtitle")}
			size="md"
			className={className}
		>
			<div className="flex flex-col gap-6 py-2">
				{isLoading ? (
					<div className="flex flex-col items-center justify-center py-12 text-content-muted gap-2">
						<Sparkles className="size-6 animate-pulse text-brand" />
						<p className="text-sm">{t("common.loading")}</p>
					</div>
				) : !digest ? null : (
					<>
						{/* Headline Banner */}
						<div className="p-4 bg-status-have-soft squircle squircle-m18 border border-status-have/20">
							<p className="text-sm font-semibold text-status-have">
								{digest.headline}
							</p>
							<p className="text-xs text-content-muted mt-1">
								{digest.summary}
							</p>
						</div>

						{/* Ready Tonight */}
						<div className="flex flex-col gap-2.5">
							<div className="flex items-center gap-2">
								<div className="size-2 rounded-full bg-status-have" />
								<h3 className="text-xs font-bold uppercase tracking-wider text-content-strong">
									{t("digest.tonightReadySection")} (
									{digest.readyRecipes.length})
								</h3>
							</div>

							{digest.readyRecipes.length > 0 ? (
								<ul className="flex flex-col gap-2">
									{digest.readyRecipes.map((r) => (
										<li
											key={r.id}
											className="flex items-center justify-between p-3 bg-surface-sunken squircle squircle-m18 text-sm"
										>
											<div className="flex items-center gap-2 min-w-0">
												<UtensilsCrossed className="size-4 text-status-have shrink-0" />
												<span className="font-medium text-content-strong truncate">
													{r.title}
												</span>
											</div>
											{r.prepMinutes != null ? (
												<span className="text-xs text-content-muted shrink-0 flex items-center gap-1">
													<Clock className="size-3" />
													{r.prepMinutes} min
												</span>
											) : null}
										</li>
									))}
								</ul>
							) : (
								<p className="text-xs text-content-muted italic px-1">
									{t("digest.noReadyRecipes")}
								</p>
							)}
						</div>

						{/* Almost Ready */}
						{digest.almostRecipes.length > 0 ? (
							<div className="flex flex-col gap-2.5">
								<div className="flex items-center gap-2">
									<div className="size-2 rounded-full bg-status-low" />
									<h3 className="text-xs font-bold uppercase tracking-wider text-content-strong">
										{t("digest.tonightAlmostSection")} (
										{digest.almostRecipes.length})
									</h3>
								</div>

								<ul className="flex flex-col gap-2">
									{digest.almostRecipes.map((r) => (
										<li
											key={r.id}
											className="flex flex-col p-3 bg-surface-sunken squircle squircle-m18 gap-1 text-sm"
										>
											<div className="flex items-center justify-between">
												<span className="font-medium text-content-strong">
													{r.title}
												</span>
												<Badge tone="low">
													{t("recipe.missing", { count: r.missingCount })}
												</Badge>
											</div>
											{r.missingIngredients.length > 0 ? (
												<span className="text-xs text-content-muted truncate">
													{t("digest.almostRecipeItem", {
														title: "",
														missing: r.missingIngredients.join(", "),
													})
														.replace(/^\s*\(needs:\s*|\s*\(manque\s*:\s*/, "")
														.replace(/\)$/, "")}
												</span>
											) : null}
										</li>
									))}
								</ul>
							</div>
						) : null}

						{/* Expiring Soon */}
						<div className="flex flex-col gap-2.5">
							<div className="flex items-center gap-2">
								<div className="size-2 rounded-full bg-status-expired" />
								<h3 className="text-xs font-bold uppercase tracking-wider text-content-strong">
									{t("digest.expiringSection")} ({digest.expiringItems.length})
								</h3>
							</div>

							{digest.expiringItems.length > 0 ? (
								<ul className="flex flex-col gap-2">
									{digest.expiringItems.map((item) => (
										<li
											key={item.id}
											className="flex items-center justify-between p-3 bg-surface-sunken squircle squircle-m18 text-sm"
										>
											<span className="font-medium text-content-strong truncate">
												{item.name}
											</span>
											<Badge
												tone={item.category === "expired" ? "expired" : "low"}
											>
												{item.category === "expired"
													? t("status.expired")
													: item.category === "today"
														? t("digest.expiringTodayItem", {
																name: "",
															}).replace(/^\s*\(|\)$/g, "")
														: `${item.daysUntilExpiry}d`}
											</Badge>
										</li>
									))}
								</ul>
							) : (
								<p className="text-xs text-content-muted italic px-1">
									{t("digest.noExpiringItems")}
								</p>
							)}
						</div>

						{/* Action Footer */}
						<div className="flex items-center justify-end gap-2 pt-4 border-t border-line">
							<Button
								variant="outline"
								size="sm"
								className="gap-1.5"
								onClick={handleCopy}
							>
								{hasCopied ? (
									<Check className="size-3.5 text-status-have" />
								) : (
									<Copy className="size-3.5" />
								)}
								<span>{hasCopied ? t("digest.copied") : t("digest.copy")}</span>
							</Button>
						</div>
					</>
				)}
			</div>
		</ResponsiveModal>
	);
}
