import {
	BookmarkPlus,
	Check,
	Clock,
	Leaf,
	Sparkles,
	Users,
	Wand2,
} from "lucide-react";
import { useState } from "react";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useSuggestPantryRecipes } from "../queries/use-pantry-ideas";
import { useCreateRecipe } from "../queries/use-recipes";
import type { GeneratedRecipeIdea } from "../services/pantry-ideas-service";

export type PantryIdeasModalProps = {
	householdId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function PantryIdeasModal({
	householdId,
	open,
	onOpenChange,
}: PantryIdeasModalProps) {
	const { t, locale } = useTranslation();
	const notify = useNotify();
	const [quickOnly, setQuickOnly] = useState(false);
	const [prioritizeExpiring, setPrioritizeExpiring] = useState(true);
	const [savedTitles, setSavedTitles] = useState<string[]>([]);

	const suggest = useSuggestPantryRecipes();
	const createRecipe = useCreateRecipe();

	const handleGenerate = () => {
		setSavedTitles([]);
		suggest.mutate({
			householdId,
			maxMinutes: quickOnly ? 30 : undefined,
			prioritizeExpiring,
			locale,
		});
	};

	const handleSave = async (idea: GeneratedRecipeIdea) => {
		try {
			await createRecipe.mutateAsync({
				householdId,
				title: idea.title,
				prepMinutes: idea.prepMinutes,
				servings: idea.servings,
				instructions: idea.instructions,
				ingredients: idea.ingredients.map((ing) => ({
					name: ing.name,
					quantity: ing.quantity ?? undefined,
					unit: ing.unit ?? undefined,
					optional: ing.optional ?? undefined,
				})),
			});
			setSavedTitles((prev) => [...prev, idea.title]);
			notify.success("recipe.ideasSaved");
		} catch (error) {
			notify.error(error);
		}
	};

	const result = suggest.data;
	const errorKey =
		result && !result.ok
			? result.errorCode === "no_stock"
				? "recipe.ideasErrorNoStock"
				: result.errorCode === "rate_limited"
					? "recipe.ideasErrorRateLimited"
					: "recipe.ideasErrorFailed"
			: suggest.isError
				? "recipe.ideasErrorFailed"
				: null;

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={onOpenChange}
			title={t("recipe.ideasTitle")}
			description={t("recipe.ideasDescription")}
			className="sm:max-w-2xl"
		>
			<div className="flex flex-col gap-4 py-2">
				{/* Filters & Generate CTA */}
				<div className="flex flex-wrap items-center justify-between gap-2 bg-surface-sunken p-3 squircle squircle-m18">
					<div className="flex flex-wrap items-center gap-1.5">
						<Button
							type="button"
							variant={quickOnly ? "default" : "outline"}
							size="sm"
							onClick={() => setQuickOnly((v) => !v)}
							className="h-9 gap-1.5 text-xs"
						>
							<Clock className="size-3.5" aria-hidden="true" />
							<span>{t("recipe.ideasQuickOnly")}</span>
						</Button>
						<Button
							type="button"
							variant={prioritizeExpiring ? "default" : "outline"}
							size="sm"
							onClick={() => setPrioritizeExpiring((v) => !v)}
							className="h-9 gap-1.5 text-xs"
						>
							<Leaf className="size-3.5" aria-hidden="true" />
							<span>{t("recipe.ideasPrioritizeExpiring")}</span>
						</Button>
					</div>

					<Button
						type="button"
						size="sm"
						loading={suggest.isPending}
						onClick={handleGenerate}
						className="h-9 gap-1.5 text-xs"
					>
						<Wand2 className="size-3.5" aria-hidden="true" />
						<span>
							{result?.ok
								? t("recipe.ideasRegenerate")
								: t("recipe.ideasGenerate")}
						</span>
					</Button>
				</div>

				{/* Prompt / Loading / Error */}
				{suggest.isPending ? (
					<div className="flex flex-col gap-3 py-4">
						<p className="text-center text-sm text-content-muted">
							{t("recipe.ideasGenerating")}
						</p>
						<div className="h-28 bg-surface-sunken squircle squircle-m3 animate-pulse" />
						<div className="h-28 bg-surface-sunken squircle squircle-m3 animate-pulse" />
					</div>
				) : errorKey ? (
					<div
						role="alert"
						className="squircle squircle-m18 border border-status-out/30 bg-status-out-soft px-4 py-3 text-sm text-status-out"
					>
						{t(errorKey)}
					</div>
				) : !result ? (
					<div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-content-muted">
						<Sparkles className="size-6 text-brand" aria-hidden="true" />
						<p className="max-w-sm">{t("recipe.ideasEmptyPrompt")}</p>
					</div>
				) : result.ok ? (
					<div className="flex flex-col gap-3">
						<div className="flex flex-wrap items-center gap-2 text-xs text-content-muted">
							<span>
								{t("recipe.ideasPantryCount", {
									count: String(result.pantryCount),
								})}
							</span>
							{result.expiringCount > 0 ? (
								<Badge tone="low" className="normal-case tracking-normal">
									{t("recipe.ideasExpiringCount", {
										count: String(result.expiringCount),
									})}
								</Badge>
							) : null}
						</div>

						{result.ideas.map((idea) => {
							const isSaved = savedTitles.includes(idea.title);
							return (
								<article
									key={idea.title}
									className="flex flex-col gap-3 border border-line/60 bg-surface-raised p-4 shadow-soft squircle squircle-m3"
								>
									<div className="flex items-start justify-between gap-3">
										<div className="flex flex-col gap-1">
											<h4 className="font-display text-base font-bold text-content-strong">
												{idea.title}
											</h4>
											<p className="text-xs text-content-muted">
												{idea.summary}
											</p>
										</div>
										<Button
											type="button"
											variant={isSaved ? "secondary" : "outline"}
											size="sm"
											disabled={isSaved || createRecipe.isPending}
											onClick={() => handleSave(idea)}
											className="h-9 shrink-0 gap-1.5 text-xs"
										>
											{isSaved ? (
												<Check className="size-3.5" aria-hidden="true" />
											) : (
												<BookmarkPlus className="size-3.5" aria-hidden="true" />
											)}
											<span>
												{isSaved
													? t("recipe.ideasSaved")
													: t("recipe.ideasSave")}
											</span>
										</Button>
									</div>

									<div className="flex flex-wrap items-center gap-2 text-xs text-content-muted">
										<span className="inline-flex items-center gap-1">
											<Clock className="size-3.5" aria-hidden="true" />
											{t("recipe.prepMinutes", { count: idea.prepMinutes })}
										</span>
										<span className="inline-flex items-center gap-1">
											<Users className="size-3.5" aria-hidden="true" />
											{t("recipe.servingsCount", { count: idea.servings })}
										</span>
										{idea.usesExpiring.length > 0 ? (
											<Badge
												tone="have"
												className="normal-case tracking-normal"
											>
												{t("recipe.ideasUsedExpiring")}{" "}
												{idea.usesExpiring.join(", ")}
											</Badge>
										) : null}
									</div>

									<ul className="flex flex-wrap gap-1.5 text-xs text-content-strong">
										{idea.ingredients.map((ing) => (
											<li
												key={`${ing.quantity ?? ""}-${ing.unit ?? ""}-${ing.name}`}
												className="bg-surface-sunken px-2 py-1 squircle squircle-m18"
											>
												{[ing.quantity, ing.unit, ing.name]
													.filter(Boolean)
													.join(" ")}
											</li>
										))}
									</ul>

									{idea.missingExtras.length > 0 ? (
										<p className="text-xs text-content-muted">
											<span className="font-semibold">
												{t("recipe.ideasMissingExtras")}{" "}
											</span>
											{idea.missingExtras.join(", ")}
										</p>
									) : null}

									<p className="border-t border-line pt-2.5 text-xs leading-relaxed text-content-muted whitespace-pre-line">
										{idea.instructions}
									</p>
								</article>
							);
						})}
					</div>
				) : null}
			</div>
		</ResponsiveModal>
	);
}
