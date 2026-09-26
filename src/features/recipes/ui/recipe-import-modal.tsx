import { Globe, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useImportRecipe } from "../queries/use-recipe-import";
import type { RecipeWithIngredients } from "../types";

export type RecipeImportModalProps = {
	householdId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSuccess?: (recipe: RecipeWithIngredients) => void;
};

export function RecipeImportModal({
	householdId,
	open,
	onOpenChange,
	onSuccess,
}: RecipeImportModalProps) {
	const { t } = useTranslation();
	const [url, setUrl] = useState("");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const importMutation = useImportRecipe();

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = url.trim();
		if (!trimmed) return;

		setErrorMessage(null);
		importMutation.mutate(
			{ householdId, url: trimmed },
			{
				onSuccess: (data) => {
					setUrl("");
					onOpenChange(false);
					onSuccess?.(data.recipe);
				},
				onError: (err) => {
					setErrorMessage(err.message || t("recipe.importErrorFetchFailed"));
				},
			},
		);
	};

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={(next) => {
				if (!next) {
					setUrl("");
					setErrorMessage(null);
				}
				onOpenChange(next);
			}}
			title={t("recipe.importUrlTitle")}
			description={t("recipe.importUrlDescription")}
			size="md"
		>
			<form onSubmit={handleSubmit} className="flex flex-col gap-4 p-1">
				<div className="flex flex-col gap-2">
					<label
						htmlFor="recipe-url-input"
						className="text-xs font-semibold text-content flex items-center gap-1.5"
					>
						<Globe className="size-3.5 text-brand" />
						<span>{t("recipe.sourceUrlLabel")}</span>
					</label>
					<Input
						id="recipe-url-input"
						type="url"
						value={url}
						onChange={(e) => {
							setUrl(e.target.value);
							if (errorMessage) setErrorMessage(null);
						}}
						placeholder={t("recipe.importUrlPlaceholder")}
						className="h-11 text-sm bg-surface-raised"
						disabled={importMutation.isPending}
						autoFocus
						required
					/>
				</div>

				{errorMessage ? (
					<div className="p-3 squircle squircle-m18 bg-status-out-soft text-status-out text-xs font-medium">
						{errorMessage}
					</div>
				) : null}

				<div className="flex items-center gap-2 p-3 squircle squircle-m18 bg-surface-sunken border border-line text-xs text-content-muted">
					<Sparkles className="size-4 text-brand shrink-0" />
					<p>
						JSON-LD{" "}
						<span className="font-mono text-[11px]">schema.org/Recipe</span>{" "}
						first, with intelligent fallback.
					</p>
				</div>

				<div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
					<Button
						type="button"
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={importMutation.isPending}
					>
						{t("recipe.cancel")}
					</Button>
					<Button
						type="submit"
						disabled={!url.trim() || importMutation.isPending}
						loading={importMutation.isPending}
						className="gap-1.5"
					>
						{importMutation.isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" />
								<span>{t("recipe.importing")}</span>
							</>
						) : (
							<span>{t("recipe.importAction")}</span>
						)}
					</Button>
				</div>
			</form>
		</ResponsiveModal>
	);
}
