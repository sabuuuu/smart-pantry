import { Check, Edit2, Plus, Sparkles, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useCollections,
	useCreateCollection,
	useDeleteCollection,
	useUpdateCollection,
} from "../queries/use-collections";
import type { CollectionFilter } from "../schema";
import { parseCollectionFilter } from "../services/smart-filter";
import { SmartFilterFields } from "./smart-filter-fields";

export type ManageCollectionsDialogProps = {
	householdId: string;
	isOpen: boolean;
	onClose: () => void;
};

export function ManageCollectionsDialog({
	householdId,
	isOpen,
	onClose,
}: ManageCollectionsDialogProps) {
	const { t } = useTranslation();
	const collectionsQuery = useCollections(householdId);
	const createMutation = useCreateCollection();
	const updateMutation = useUpdateCollection();
	const deleteMutation = useDeleteCollection();

	const [newName, setNewName] = useState("");
	const [isSmartMode, setIsSmartMode] = useState(false);
	const [filterDraft, setFilterDraft] = useState<CollectionFilter>({});
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editingName, setEditingName] = useState("");

	const collections = collectionsQuery.data ?? [];
	const normalizedFilter = isSmartMode
		? parseCollectionFilter(filterDraft)
		: null;
	const canSubmit =
		Boolean(newName.trim()) && (!isSmartMode || Boolean(normalizedFilter));

	const handleCreate = (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = newName.trim();
		if (!trimmed || (isSmartMode && !normalizedFilter)) return;

		createMutation.mutate(
			{
				householdId,
				name: trimmed,
				filter: normalizedFilter,
			},
			{
				onSuccess: () => {
					setNewName("");
					setFilterDraft({});
					setIsSmartMode(false);
				},
			},
		);
	};

	const handleStartEdit = (id: string, currentName: string) => {
		setEditingId(id);
		setEditingName(currentName);
	};

	const handleSaveEdit = (id: string) => {
		const trimmed = editingName.trim();
		if (!trimmed) return;

		updateMutation.mutate(
			{ householdId, collectionId: id, name: trimmed },
			{
				onSuccess: () => {
					setEditingId(null);
					setEditingName("");
				},
			},
		);
	};

	const handleDelete = (id: string) => {
		deleteMutation.mutate({ householdId, collectionId: id });
	};

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			title={t("pantry.manageCollections")}
		>
			<div className="flex flex-col gap-4">
				<form onSubmit={handleCreate} className="flex flex-col gap-3">
					<div className="flex items-center gap-2">
						<Input
							value={newName}
							onChange={(e) => setNewName(e.target.value)}
							placeholder={t("pantry.collectionPlaceholder")}
							className="h-10 text-sm bg-surface-sunken flex-1"
						/>
						<Button
							type="submit"
							size="sm"
							disabled={!canSubmit || createMutation.isPending}
							className="shrink-0 h-10 px-3 gap-1"
						>
							<Plus className="size-4" />
							<span>{t("pantry.add")}</span>
						</Button>
					</div>

					<label className="inline-flex items-center gap-2 text-xs font-medium text-content-strong cursor-pointer">
						<input
							type="checkbox"
							checked={isSmartMode}
							onChange={(e) => setIsSmartMode(e.target.checked)}
							className="size-4 accent-brand"
						/>
						<Sparkles className="size-3.5 text-brand" aria-hidden="true" />
						<span>{t("pantry.smartFilterToggle")}</span>
					</label>

					{isSmartMode ? (
						<SmartFilterFields value={filterDraft} onChange={setFilterDraft} />
					) : null}
				</form>

				<div className="flex-1 overflow-y-auto flex flex-col gap-2 py-1">
					{collections.map((c) => {
						const isEditing = editingId === c.id;
						const isSmart = Boolean(c.filter);

						return (
							<div
								key={c.id}
								className="flex items-center justify-between gap-2 p-2.5 bg-surface-raised squircle squircle-m3 border border-line/30"
							>
								{isEditing ? (
									<div className="flex items-center gap-2 flex-1">
										<Input
											value={editingName}
											onChange={(e) => setEditingName(e.target.value)}
											className="h-8 text-sm bg-surface"
											autoFocus
										/>
										<Button
											size="sm"
											className="h-8 w-8 p-0 shrink-0"
											onClick={() => handleSaveEdit(c.id)}
											loading={updateMutation.isPending}
										>
											<Check className="size-3.5" />
										</Button>
										<Button
											variant="ghost"
											size="sm"
											className="h-8 w-8 p-0 shrink-0"
											onClick={() => setEditingId(null)}
										>
											<X className="size-3.5" />
										</Button>
									</div>
								) : (
									<>
										<div className="flex min-w-0 flex-1 items-center gap-2">
											<span className="text-sm font-medium text-content truncate">
												{c.name}
											</span>
											{isSmart ? (
												<Badge
													tone="brand"
													className="shrink-0 gap-1 px-1.5 py-0.5 text-[10px] normal-case tracking-normal"
												>
													<Sparkles className="size-3" aria-hidden="true" />
													<span>{t("pantry.smartCollectionBadge")}</span>
												</Badge>
											) : null}
										</div>
										<div className="flex items-center gap-1 shrink-0">
											<Button
												variant="ghost"
												size="sm"
												className="h-8 w-8 p-0 text-content-muted hover:text-content"
												onClick={() => handleStartEdit(c.id, c.name)}
												aria-label={t("pantry.renameCollection")}
											>
												<Edit2 className="size-3.5" />
											</Button>
											<Button
												variant="ghost"
												size="sm"
												className="h-8 w-8 p-0 text-status-out/80 hover:text-status-out"
												onClick={() => handleDelete(c.id)}
												loading={deleteMutation.isPending}
												aria-label={t("pantry.deleteCollection")}
											>
												<Trash2 className="size-3.5" />
											</Button>
										</div>
									</>
								)}
							</div>
						);
					})}
				</div>
			</div>
		</ResponsiveModal>
	);
}
