import { Clock, Plus, Users } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useCreateRecipe } from "../queries/use-recipes";

interface RecipeEntryModalProps {
	householdId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const PREP_TIME_PRESETS = [10, 15, 20, 30, 45, 60];

export function RecipeEntryModal({
	householdId,
	open,
	onOpenChange,
}: RecipeEntryModalProps) {
	const { t } = useTranslation();
	const createRecipe = useCreateRecipe();

	const [title, setTitle] = useState("");
	const [prepMinutes, setPrepMinutes] = useState<number | undefined>(15);
	const [servings, setServings] = useState<number | undefined>(2);
	const [sourceUrl, setSourceUrl] = useState("");
	const [ingredientsText, setIngredientsText] = useState("");
	const [instructions, setInstructions] = useState("");
	const [error, setError] = useState<string | null>(null);

	const resetForm = () => {
		setTitle("");
		setPrepMinutes(15);
		setServings(2);
		setSourceUrl("");
		setIngredientsText("");
		setInstructions("");
		setError(null);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!title.trim()) {
			setError(t("recipe.titleLabel"));
			return;
		}
		if (!ingredientsText.trim()) {
			setError(t("recipe.ingredientsLabel"));
			return;
		}

		setError(null);
		try {
			await createRecipe.mutateAsync({
				householdId,
				title: title.trim(),
				prepMinutes: prepMinutes ?? null,
				servings: servings ?? null,
				sourceUrl: sourceUrl.trim() || null,
				instructions: instructions.trim() || null,
				ingredientsText: ingredientsText.trim(),
			});
			resetForm();
			onOpenChange(false);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to create recipe");
		}
	};

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={(val) => {
				if (!val) resetForm();
				onOpenChange(val);
			}}
			title={t("recipe.modalTitle")}
			description={t("recipe.modalDescription")}
			className="max-w-lg"
		>
			<form onSubmit={handleSubmit} className="flex flex-col gap-5 p-4 sm:p-6">
				{error ? (
					<div className="border border-destructive/20 bg-destructive/10 px-4 py-2.5 text-xs text-destructive squircle squircle-m18">
						{error}
					</div>
				) : null}

				{/* Title */}
				<div className="flex flex-col gap-2">
					<Label htmlFor="recipe-title" className="text-content-strong">
						{t("recipe.titleLabel")} *
					</Label>
					<Input
						id="recipe-title"
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						placeholder={t("recipe.titlePlaceholder")}
						required
						autoFocus
					/>
				</div>

				{/* Prep time & Servings row */}
				<div className="grid grid-cols-2 gap-3">
					<div className="flex flex-col gap-2">
						<Label
							htmlFor="recipe-prep"
							className="flex items-center gap-1.5 text-content-strong"
						>
							<Clock className="size-3.5 text-content-subtle" />
							<span>{t("recipe.prepTimeLabel")}</span>
						</Label>
						<Input
							id="recipe-prep"
							type="number"
							min={1}
							max={1440}
							value={prepMinutes ?? ""}
							onChange={(e) =>
								setPrepMinutes(
									e.target.value ? Number(e.target.value) : undefined,
								)
							}
							placeholder={t("recipe.prepTimePlaceholder")}
						/>
					</div>

					<div className="flex flex-col gap-2">
						<Label
							htmlFor="recipe-servings"
							className="flex items-center gap-1.5 text-content-strong"
						>
							<Users className="size-3.5 text-content-subtle" />
							<span>{t("recipe.servingsLabel")}</span>
						</Label>
						<Input
							id="recipe-servings"
							type="number"
							min={1}
							max={100}
							value={servings ?? ""}
							onChange={(e) =>
								setServings(e.target.value ? Number(e.target.value) : undefined)
							}
							placeholder={t("recipe.servingsPlaceholder")}
						/>
					</div>
				</div>

				{/* Quick prep presets */}
				<div className="flex flex-wrap items-center gap-1.5 -mt-2">
					{PREP_TIME_PRESETS.map((m) => (
						<button
							key={m}
							type="button"
							onClick={() => setPrepMinutes(m)}
							className={cn(
								"px-2.5 py-1 text-xs font-medium transition-colors squircle squircle-m18",
								prepMinutes === m
									? "bg-brand text-brand-content"
									: "bg-surface-sunken text-content-subtle hover:text-content-strong",
							)}
						>
							{t("recipe.prepMinutes", { count: m })}
						</button>
					))}
				</div>

				{/* Free-text ingredients */}
				<div className="flex flex-col gap-2">
					<div className="flex items-center justify-between">
						<Label htmlFor="recipe-ingredients" className="text-content-strong">
							{t("recipe.ingredientsLabel")} *
						</Label>
					</div>
					<textarea
						id="recipe-ingredients"
						rows={5}
						value={ingredientsText}
						onChange={(e) => setIngredientsText(e.target.value)}
						placeholder={t("recipe.ingredientsPlaceholder")}
						className={cn(
							"squircle squircle-m18 w-full p-3.5 text-sm font-normal text-foreground",
							"border border-primary/20 bg-card/50 placeholder:text-primary/40",
							"outline-none transition-all focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/30",
						)}
						required
					/>
					<p className="text-xs text-content-subtle">
						{t("recipe.ingredientsHelp")}
					</p>
				</div>

				{/* Instructions (optional) */}
				<div className="flex flex-col gap-2">
					<Label htmlFor="recipe-instructions" className="text-content-subtle">
						{t("recipe.instructionsLabel")}
					</Label>
					<textarea
						id="recipe-instructions"
						rows={3}
						value={instructions}
						onChange={(e) => setInstructions(e.target.value)}
						placeholder={t("recipe.instructionsPlaceholder")}
						className={cn(
							"squircle squircle-m18 w-full p-3.5 text-sm font-normal text-foreground",
							"border border-primary/20 bg-card/50 placeholder:text-primary/40",
							"outline-none transition-all focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/30",
						)}
					/>
				</div>

				{/* Form actions */}
				<div className="mt-2 flex items-center justify-end gap-2">
					<Button
						type="button"
						variant="ghost"
						onClick={() => {
							resetForm();
							onOpenChange(false);
						}}
					>
						{t("recipe.cancel")}
					</Button>
					<Button
						type="submit"
						disabled={createRecipe.isPending}
						className="gap-2"
					>
						<Plus className="size-4" />
						<span>
							{createRecipe.isPending
								? t("recipe.saving")
								: t("recipe.saveRecipe")}
						</span>
					</Button>
				</div>
			</form>
		</ResponsiveModal>
	);
}
