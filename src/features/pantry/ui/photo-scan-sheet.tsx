import { Camera, Mic, MicOff, Sparkles, Upload } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useSpeechInput } from "~/shared/hooks/use-speech-input";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useBulkAddScannedItems,
	useParsePantryText,
	useScanPantryPhoto,
} from "../queries/use-photo-scan";
import type { ScannedPantryCandidate } from "../services/photo-scan-service";
import { resizeImageToJpegBase64 } from "./resize-image";
import { ScannedItemsList } from "./scanned-items-list";

type Props = {
	householdId: string;
	isOpen: boolean;
	onClose: () => void;
};

export function PhotoScanSheet({ householdId, isOpen, onClose }: Props) {
	const { t, locale } = useTranslation();
	const fileInputRef = useRef<HTMLInputElement>(null);

	const [textInput, setTextInput] = useState("");
	const [candidates, setCandidates] = useState<ScannedPantryCandidate[] | null>(
		null,
	);
	const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
	const [errorText, setErrorText] = useState<string | null>(null);

	const scanPhoto = useScanPantryPhoto();
	const parseText = useParsePantryText();
	const bulkAdd = useBulkAddScannedItems();

	const onTranscript = useCallback((transcript: string) => {
		setTextInput((prev) => (prev ? `${prev}, ${transcript}` : transcript));
	}, []);
	const speech = useSpeechInput(locale, onTranscript);

	const applyResults = (items: ScannedPantryCandidate[]) => {
		setCandidates(items);
		setSelectedIds(new Set(items.map((item) => item.tempId)));
	};

	const resetAndClose = () => {
		setCandidates(null);
		setSelectedIds(new Set());
		setTextInput("");
		setErrorText(null);
		onClose();
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;

		setErrorText(null);
		try {
			const resized = await resizeImageToJpegBase64(file);
			scanPhoto.mutate(
				{ householdId, ...resized, locale },
				{
					onSuccess: (res) => {
						if (!res.ok) {
							setErrorText(
								res.errorCode === "too_large"
									? t("pantry.photoScanTooLarge")
									: t("pantry.photoScanError"),
							);
							return;
						}
						applyResults(res.items);
					},
					onError: () => setErrorText(t("pantry.photoScanError")),
				},
			);
		} catch {
			setErrorText(t("pantry.photoScanError"));
		}
	};

	const handleParseText = () => {
		const trimmed = textInput.trim();
		if (trimmed.length < 2) return;
		setErrorText(null);
		parseText.mutate(
			{ householdId, text: trimmed, locale },
			{
				onSuccess: (res) => {
					if (!res.ok) {
						setErrorText(t("pantry.smartParseError"));
						return;
					}
					applyResults(res.items);
				},
				onError: () => setErrorText(t("pantry.smartParseError")),
			},
		);
	};

	const toggleSelected = (tempId: string) => {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(tempId)) next.delete(tempId);
			else next.add(tempId);
			return next;
		});
	};

	const updateLocation = (
		tempId: string,
		location: ScannedPantryCandidate["location"],
	) => {
		setCandidates((prev) =>
			prev
				? prev.map((row) =>
						row.tempId === tempId ? { ...row, location } : row,
					)
				: prev,
		);
	};

	const handleCommit = () => {
		if (!candidates) return;
		const chosen = candidates.filter((row) => selectedIds.has(row.tempId));
		if (chosen.length === 0) return;

		bulkAdd.mutate(
			{
				householdId,
				items: chosen.map((row) => ({
					name: row.name,
					quantity: row.quantity,
					unit: row.unit,
					location: row.location,
					expiresInDays: row.expiresInDays,
					kind: row.kind,
					matchedProductId: row.matchedProductId,
				})),
			},
			{
				onSuccess: (res) => {
					toast.success(
						t("pantry.photoScanAdded", { count: String(res.addedCount) }),
					);
					resetAndClose();
				},
				onError: () => setErrorText(t("pantry.photoScanError")),
			},
		);
	};

	const isAnalyzing = scanPhoto.isPending || parseText.isPending;

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) resetAndClose();
			}}
			title={t("pantry.photoScanTitle")}
			description={t("pantry.photoScanHint")}
		>
			<div className="flex flex-col gap-4 py-1">
				<input
					ref={fileInputRef}
					type="file"
					accept="image/*"
					capture="environment"
					className="hidden"
					onChange={handleFileChange}
				/>

				<Button
					type="button"
					variant="outline"
					loading={scanPhoto.isPending}
					disabled={isAnalyzing}
					onClick={() => fileInputRef.current?.click()}
					className="h-12 w-full gap-2"
				>
					{scanPhoto.isPending ? (
						<Upload className="size-4 animate-pulse" aria-hidden="true" />
					) : (
						<Camera className="size-4" aria-hidden="true" />
					)}
					<span>
						{scanPhoto.isPending
							? t("pantry.photoScanAnalyzing")
							: t("pantry.photoScanPick")}
					</span>
				</Button>

				<div className="flex items-center gap-1.5">
					<Input
						value={textInput}
						onChange={(e) => setTextInput(e.target.value)}
						placeholder={t("pantry.smartParsePlaceholder")}
						disabled={isAnalyzing}
						className="h-11 flex-1 bg-surface-raised text-sm"
					/>
					{speech.supported ? (
						<Button
							type="button"
							variant={speech.listening ? "default" : "outline"}
							size="icon"
							aria-label={t("pantry.smartParseVoice")}
							onClick={speech.listening ? speech.stop : speech.start}
							className="h-11 w-11 shrink-0"
						>
							{speech.listening ? (
								<MicOff className="size-4" aria-hidden="true" />
							) : (
								<Mic className="size-4" aria-hidden="true" />
							)}
						</Button>
					) : null}
					<Button
						type="button"
						variant="secondary"
						size="sm"
						loading={parseText.isPending}
						disabled={textInput.trim().length < 2 || isAnalyzing}
						onClick={handleParseText}
						className="h-11 gap-1 px-3 shrink-0"
					>
						<Sparkles className="size-4" aria-hidden="true" />
						<span>{t("pantry.smartParseAction")}</span>
					</Button>
				</div>

				{errorText ? (
					<p className="rounded-xl bg-status-out-soft p-3 text-xs font-medium text-status-out">
						{errorText}
					</p>
				) : null}

				{candidates ? (
					<ScannedItemsList
						items={candidates}
						selectedIds={selectedIds}
						isCommitting={bulkAdd.isPending}
						onToggle={toggleSelected}
						onLocationChange={updateLocation}
						onCommit={handleCommit}
					/>
				) : null}
			</div>
		</ResponsiveModal>
	);
}
