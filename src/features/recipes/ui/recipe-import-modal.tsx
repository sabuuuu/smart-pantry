import { FileText, Globe, Info, Loader2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { toMessageKey } from "~/shared/lib/errors";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useImportRecipe,
	useImportRecipeFromText,
} from "../queries/use-recipe-import";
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
	const [mode, setMode] = useState<"url" | "text">("url");
	const [url, setUrl] = useState("");
	const [text, setText] = useState("");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const importUrlMutation = useImportRecipe();
	const importTextMutation = useImportRecipeFromText();
	const isPending = importUrlMutation.isPending || importTextMutation.isPending;

	const reset = () => {
		setUrl("");
		setText("");
		setErrorMessage(null);
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		setErrorMessage(null);

		if (mode === "url") {
			const trimmed = url.trim();
			if (!trimmed) return;
			importUrlMutation.mutate(
				{ householdId, url: trimmed },
				{
					onSuccess: (data) => {
						reset();
						onOpenChange(false);
						onSuccess?.(data.recipe);
					},
					onError: (err) => setErrorMessage(t(toMessageKey(err))),
				},
			);
			return;
		}

		const trimmedText = text.trim();
		if (trimmedText.length < 20) return;
		importTextMutation.mutate(
			{ householdId, text: trimmedText },
			{
				onSuccess: (data) => {
					reset();
					onOpenChange(false);
					onSuccess?.(data.recipe);
				},
				onError: (err) => setErrorMessage(t(toMessageKey(err))),
			},
		);
	};

	const canSubmit =
		mode === "url" ? Boolean(url.trim()) : text.trim().length >= 20;

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={(next) => {
				if (!next) reset();
				onOpenChange(next);
			}}
			title={t("recipe.importUrlTitle")}
			description={t("recipe.importUrlDescription")}
			size="md"
		>
			<form onSubmit={handleSubmit} className="flex flex-col gap-4 p-1">
				<div className="grid grid-cols-2 gap-1 bg-surface-sunken p-1 squircle squircle-m18">
					<Button
						type="button"
						size="sm"
						variant={mode === "url" ? "default" : "ghost"}
						className="h-9 gap-1.5 text-xs font-medium"
						onClick={() => {
							setMode("url");
							setErrorMessage(null);
						}}
					>
						<Globe className="size-3.5" aria-hidden="true" />
						<span>{t("recipe.importTabUrl")}</span>
					</Button>
					<Button
						type="button"
						size="sm"
						variant={mode === "text" ? "default" : "ghost"}
						className="h-9 gap-1.5 text-xs font-medium"
						onClick={() => {
							setMode("text");
							setErrorMessage(null);
						}}
					>
						<FileText className="size-3.5" aria-hidden="true" />
						<span>{t("recipe.importTabText")}</span>
					</Button>
				</div>

				{mode === "url" ? (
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
							disabled={isPending}
							autoFocus
							required
						/>
					</div>
				) : (
					<div className="flex flex-col gap-2">
						<label
							htmlFor="recipe-text-input"
							className="text-xs font-semibold text-content flex items-center gap-1.5"
						>
							<FileText className="size-3.5 text-brand" />
							<span>{t("recipe.importTextLabel")}</span>
						</label>
						<textarea
							id="recipe-text-input"
							rows={6}
							value={text}
							onChange={(e) => {
								setText(e.target.value);
								if (errorMessage) setErrorMessage(null);
							}}
							placeholder={t("recipe.importTextPlaceholder")}
							disabled={isPending}
							className={cn(
								"squircle squircle-m18 w-full p-3 text-sm text-foreground",
								"border border-primary/20 bg-surface-raised placeholder:text-primary/40",
								"outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/30",
							)}
						/>
					</div>
				)}

				{errorMessage ? (
					<div className="p-3 squircle squircle-m18 bg-status-out-soft text-status-out text-xs font-medium">
						{errorMessage}
					</div>
				) : null}

				<div className="flex items-center gap-2 p-3 squircle squircle-m18 bg-surface-sunken border border-line text-xs text-content-muted">
					<Info className="size-4 text-brand shrink-0" aria-hidden="true" />
					<p>
						{mode === "url"
							? t("recipe.importUrlHint")
							: t("recipe.importTextHint")}
					</p>
				</div>

				<div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
					<Button
						type="button"
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isPending}
					>
						{t("recipe.cancel")}
					</Button>
					<Button
						type="submit"
						disabled={!canSubmit || isPending}
						loading={isPending}
						className="gap-1.5"
					>
						{isPending ? (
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
