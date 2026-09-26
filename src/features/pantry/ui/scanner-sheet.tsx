import {
	Flashlight,
	FlashlightOff,
	Keyboard,
	Loader2,
	VideoOff,
} from "lucide-react";
import { useState } from "react";
import {
	type BarcodeLookupResult,
	type ProductSearchResult,
	useLookupBarcode,
} from "~/features/products";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { QuickAddCustomForm } from "./quick-add-custom-form";
import { ScannerResultCard } from "./scanner-result-card";
import { useBarcodeScanner } from "./use-barcode-scanner";

export type ScannerSheetProps = {
	householdId: string;
	isOpen: boolean;
	onClose: () => void;
	onCreatedCustom?: (product: ProductSearchResult) => void;
};

export function ScannerSheet({
	householdId,
	isOpen,
	onClose,
	onCreatedCustom,
}: ScannerSheetProps) {
	const { t } = useTranslation();
	const [activeBarcode, setActiveBarcode] = useState<string | null>(null);
	const [lookupResult, setLookupResult] = useState<BarcodeLookupResult | null>(
		null,
	);
	const [showManual, setShowManual] = useState(false);
	const [manualInput, setManualInput] = useState("");
	const [customBarcode, setCustomBarcode] = useState<string | null>(null);

	const lookupBarcode = useLookupBarcode();

	const handleScan = (barcode: string) => {
		setActiveBarcode(barcode);
		lookupBarcode.mutate(
			{ householdId, barcode },
			{
				onSuccess: (data) => setLookupResult(data),
				onError: () => setLookupResult({ status: "not_found", barcode }),
			},
		);
	};

	const {
		videoRef,
		hasPermission,
		hasCamera,
		canTorch,
		isTorchOn,
		toggleTorch,
		resumeScanning,
	} = useBarcodeScanner({
		enabled: isOpen && !activeBarcode && !customBarcode,
		onScan: handleScan,
	});

	const handleScanNext = () => {
		setActiveBarcode(null);
		setLookupResult(null);
		setCustomBarcode(null);
		setShowManual(false);
		setManualInput("");
		resumeScanning();
	};

	const handleManualSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = manualInput.trim();
		if (!trimmed) return;
		handleScan(trimmed);
	};

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) {
					handleScanNext();
					onClose();
				}
			}}
			title={t("pantry.scannerTitle")}
		>
			<div className="flex flex-col gap-4 pb-2">
				{customBarcode ? (
					<QuickAddCustomForm
						householdId={householdId}
						initialName=""
						onCreated={(product) => {
							onCreatedCustom?.(product);
							onClose();
						}}
						onCancel={() => setCustomBarcode(null)}
					/>
				) : activeBarcode ? (
					<div className="flex flex-col gap-4">
						{lookupBarcode.isPending ? (
							<div className="flex flex-col items-center justify-center gap-3 py-12 text-center bg-surface-sunken squircle squircle-m3 border border-line">
								<Loader2 className="size-8 animate-spin text-brand" />
								<p className="text-sm font-medium text-content">
									{t("pantry.scannerLookingUp")}
								</p>
								<p className="text-xs text-content-muted font-mono">
									{activeBarcode}
								</p>
							</div>
						) : lookupResult ? (
							<ScannerResultCard
								householdId={householdId}
								result={lookupResult}
								onScanNext={handleScanNext}
								onClose={onClose}
								onCustomProduct={(code) => setCustomBarcode(code)}
							/>
						) : null}
					</div>
				) : (
					<div className="flex flex-col gap-3">
						{/* Viewfinder Area */}
						<div className="relative aspect-square sm:aspect-4/3 w-full overflow-hidden bg-black squircle squircle-m3 flex items-center justify-center">
							{hasPermission === false ? (
								<div className="p-6 text-center text-white flex flex-col items-center gap-2">
									<VideoOff className="size-8 text-status-out" />
									<p className="text-sm">
										{t("pantry.scannerPermissionDenied")}
									</p>
								</div>
							) : !hasCamera ? (
								<div className="p-6 text-center text-white flex flex-col items-center gap-2">
									<VideoOff className="size-8 text-status-low" />
									<p className="text-sm">{t("pantry.scannerNoCamera")}</p>
								</div>
							) : (
								<>
									<video
										ref={videoRef}
										className="w-full h-full object-cover"
										playsInline
										muted
										autoPlay
									/>
									{/* Scanning reticle */}
									<div className="absolute inset-8 sm:inset-12 border-2 border-white/60 squircle squircle-m18 pointer-events-none flex items-center justify-center">
										<div className="w-full h-0.5 bg-status-have opacity-80 animate-pulse shadow-sm" />
									</div>
								</>
							)}

							{/* Torch control */}
							{canTorch ? (
								<button
									type="button"
									className="absolute top-3 right-3 size-10 squircle squircle-m18 bg-black/60 text-white flex items-center justify-center backdrop-blur-sm"
									onClick={toggleTorch}
									aria-label="Toggle flash"
								>
									{isTorchOn ? (
										<Flashlight className="size-5 text-status-low" />
									) : (
										<FlashlightOff className="size-5" />
									)}
								</button>
							) : null}
						</div>

						{/* Prompt & Manual Entry */}
						<div className="flex flex-col items-center gap-2 pt-1">
							<p className="text-xs text-content-muted text-center font-medium">
								{t("pantry.scannerPrompt")}
							</p>

							{showManual ? (
								<form
									onSubmit={handleManualSubmit}
									className="flex gap-2 w-full pt-1"
								>
									<Input
										value={manualInput}
										onChange={(e) => setManualInput(e.target.value)}
										placeholder={t("pantry.scannerManualPlaceholder")}
										className="flex-1 h-11 text-sm bg-surface-raised font-mono"
										autoFocus
									/>
									<Button type="submit" size="default" className="h-11 px-4">
										{t("pantry.add")}
									</Button>
								</form>
							) : (
								<Button
									variant="ghost"
									size="sm"
									className="text-xs text-content-muted hover:text-content gap-1.5"
									onClick={() => setShowManual(true)}
								>
									<Keyboard className="size-3.5" />
									<span>{t("pantry.scannerManualInput")}</span>
								</Button>
							)}
						</div>
					</div>
				)}
			</div>
		</ResponsiveModal>
	);
}
