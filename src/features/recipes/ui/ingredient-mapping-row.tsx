import {
	Check,
	CheckCircle2,
	ChevronDown,
	ChevronUp,
	Loader2,
	Search,
	Sparkles,
	Unlink,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import {
	useIngredientCandidates,
	useMapIngredient,
	useUnmapIngredient,
} from "../queries/use-recipes";
import type { RecipeIngredientDetail } from "../types";

interface IngredientMappingRowProps {
	householdId: string;
	recipeId: string;
	ingredient: RecipeIngredientDetail;
}

export function IngredientMappingRow({
	householdId,
	recipeId,
	ingredient,
}: IngredientMappingRowProps) {
	const { t } = useTranslation();
	const [showSearch, setShowSearch] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");

	const mapMutation = useMapIngredient();
	const unmapMutation = useUnmapIngredient();

	const isMapped = Boolean(ingredient.productId);

	// Fetch candidates for this ingredient
	const { data: candidates, isLoading: candidatesLoading } =
		useIngredientCandidates(householdId, ingredient.rawText, !isMapped);

	// Search results for manual override
	const { data: searchResults, isLoading: searchLoading } =
		useIngredientCandidates(
			householdId,
			searchQuery,
			Boolean(showSearch && searchQuery.trim()),
		);

	/**
	 * No alias is passed: the service derives the cleaned search term from the
	 * raw line. Passing `rawText` wrote "400 g de spaghettis" into
	 * `product_aliases`, which never trigram-matches a later search for
	 * "spaghettis" — the learning layer stored noise instead of the term.
	 */
	const handleMap = (productId: string, alias?: string) => {
		mapMutation.mutate({
			householdId,
			recipeId,
			ingredientId: ingredient.id,
			productId,
			alias,
		});
		setShowSearch(false);
		setSearchQuery("");
	};

	const handleUnmap = () => {
		unmapMutation.mutate({
			householdId,
			recipeId,
			ingredientId: ingredient.id,
		});
	};

	const isBusy = mapMutation.isPending || unmapMutation.isPending;

	return (
		<div className="flex flex-col gap-2 rounded-xl border border-line/60 bg-surface-raised/50 p-3.5 transition-colors">
			{/* Header line: raw text and mapped status badge */}
			<div className="flex items-center justify-between gap-2">
				<div className="flex items-center gap-2 overflow-hidden">
					<span className="font-semibold text-sm text-content-strong truncate">
						{ingredient.rawText}
					</span>
				</div>

				{isMapped ? (
					<div className="flex items-center gap-1.5 shrink-0">
						<Badge tone="have" className="gap-1">
							<Check className="size-3" />
							<span>{ingredient.productName}</span>
						</Badge>
						<Button
							variant="ghost"
							size="icon"
							className="size-7 text-content-subtle hover:text-destructive"
							onClick={handleUnmap}
							disabled={isBusy}
							aria-label={t("recipe.unlink")}
							title={t("recipe.unlink")}
						>
							<Unlink className="size-3.5" />
						</Button>
					</div>
				) : (
					<Badge tone="unknown">{t("recipe.unmappedBadge")}</Badge>
				)}
			</div>

			{/* If unmapped: show trigram candidate suggestions and search option */}
			{!isMapped ? (
				<div className="flex flex-col gap-2 pt-1 text-xs">
					{/* Candidate pills */}
					<div className="flex flex-wrap items-center gap-1.5">
						<span className="inline-flex items-center gap-1 text-[11px] text-content-subtle font-medium">
							<Sparkles className="size-3 text-brand" />
							<span>{t("recipe.suggestedMatches")}:</span>
						</span>

						{candidatesLoading ? (
							<div className="flex items-center gap-1 text-content-subtle">
								<Loader2 className="size-3 animate-spin" />
							</div>
						) : candidates && candidates.length > 0 ? (
							candidates.slice(0, 4).map((c) => (
								<button
									key={c.id}
									type="button"
									disabled={isBusy}
									onClick={() => handleMap(c.id)}
									className="group inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface px-2.5 py-1 text-xs font-medium text-content hover:border-brand hover:bg-brand-muted hover:text-brand transition-all disabled:opacity-50"
								>
									<span>{c.name}</span>
									{c.brand ? (
										<span className="text-[10px] text-content-subtle group-hover:text-brand/80">
											({c.brand})
										</span>
									) : null}
									<CheckCircle2 className="size-3 opacity-0 group-hover:opacity-100 transition-opacity" />
								</button>
							))
						) : (
							<span className="text-[11px] text-content-subtle italic">
								{t("recipe.noCandidates")}
							</span>
						)}

						{/* Toggle manual search button */}
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => setShowSearch(!showSearch)}
							className="h-7 px-2 text-[11px] text-content-subtle hover:text-content-strong gap-1 ml-auto"
						>
							<Search className="size-3" />
							<span>{t("recipe.searchCatalog")}</span>
							{showSearch ? (
								<ChevronUp className="size-3" />
							) : (
								<ChevronDown className="size-3" />
							)}
						</Button>
					</div>

					{/* Search dropdown if user wants a different product */}
					{showSearch ? (
						<div className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-2.5 mt-1">
							<Input
								autoFocus
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder={t("recipe.searchCatalogPlaceholder")}
								className="h-8 text-xs"
							/>

							{searchLoading ? (
								<div className="flex items-center justify-center p-2 text-content-subtle">
									<Loader2 className="size-3.5 animate-spin" />
								</div>
							) : searchResults && searchResults.length > 0 ? (
								<div className="flex flex-col gap-1 max-h-36 overflow-y-auto">
									{searchResults.slice(0, 6).map((p) => (
										<button
											key={p.id}
											type="button"
											onClick={() => handleMap(p.id)}
											disabled={isBusy}
											className="flex items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-surface-sunken transition-colors"
										>
											<span className="font-medium text-content-strong">
												{p.name}
											</span>
											{p.brand ? (
												<span className="text-[10px] text-content-subtle">
													{p.brand}
												</span>
											) : null}
										</button>
									))}
								</div>
							) : searchQuery.trim() ? (
								<p className="text-center py-1 text-[11px] text-content-subtle">
									{t("recipe.noCandidates")}
								</p>
							) : null}
						</div>
					) : null}
				</div>
			) : null}
		</div>
	);
}
