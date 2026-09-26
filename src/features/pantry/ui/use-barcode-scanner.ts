import { useCallback, useEffect, useRef, useState } from "react";

type UseBarcodeScannerOptions = {
	enabled: boolean;
	onScan: (barcode: string) => void;
};

// Type definition for native BarcodeDetector if not in DOM types
interface NativeBarcodeDetector {
	detect(image: ImageBitmapSource): Promise<Array<{ rawValue: string }>>;
}

declare global {
	interface Window {
		BarcodeDetector?: {
			new (options?: { formats: string[] }): NativeBarcodeDetector;
			getSupportedFormats?(): Promise<string[]>;
		};
	}
}

export function useBarcodeScanner({
	enabled,
	onScan,
}: UseBarcodeScannerOptions) {
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const [hasPermission, setHasPermission] = useState<boolean | null>(null);
	const [hasCamera, setHasCamera] = useState<boolean>(true);
	const [isTorchOn, setIsTorchOn] = useState(false);
	const [canTorch, setCanTorch] = useState(false);
	const [isScanning, setIsScanning] = useState(false);

	const streamRef = useRef<MediaStream | null>(null);
	const zxingControlsRef = useRef<{ stop: () => void } | null>(null);
	const nativeIntervalRef = useRef<number | null>(null);
	const isProcessingRef = useRef(false);

	const playFeedback = useCallback(() => {
		try {
			if ("vibrate" in navigator) {
				navigator.vibrate(40);
			}
			const audioCtx = new (
				window.AudioContext ||
				(window as unknown as { webkitAudioContext: typeof AudioContext })
					.webkitAudioContext
			)();
			const osc = audioCtx.createOscillator();
			const gain = audioCtx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(880, audioCtx.currentTime);
			gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
			gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
			osc.connect(gain);
			gain.connect(audioCtx.destination);
			osc.start();
			osc.stop(audioCtx.currentTime + 0.08);
		} catch {
			// Audio/vibration is best-effort
		}
	}, []);

	const handleDetected = useCallback(
		(code: string) => {
			if (isProcessingRef.current) return;
			const trimmed = code.trim();
			if (!trimmed) return;
			isProcessingRef.current = true;
			playFeedback();
			onScan(trimmed);
		},
		[onScan, playFeedback],
	);

	const resumeScanning = useCallback(() => {
		isProcessingRef.current = false;
	}, []);

	const toggleTorch = useCallback(async () => {
		const stream = streamRef.current;
		if (!stream) return;
		const track = stream.getVideoTracks()[0];
		if (!track) return;

		try {
			const next = !isTorchOn;
			// @ts-expect-error torch is non-standard but supported on mobile Chrome/Edge
			await track.applyConstraints({ advanced: [{ torch: next }] });
			setIsTorchOn(next);
		} catch {
			// Torch toggle not supported
		}
	}, [isTorchOn]);

	useEffect(() => {
		if (!enabled) {
			if (nativeIntervalRef.current) {
				window.clearInterval(nativeIntervalRef.current);
				nativeIntervalRef.current = null;
			}
			if (zxingControlsRef.current) {
				zxingControlsRef.current.stop();
				zxingControlsRef.current = null;
			}
			if (streamRef.current) {
				for (const track of streamRef.current.getTracks()) {
					track.stop();
				}
				streamRef.current = null;
			}
			setIsScanning(false);
			setIsTorchOn(false);
			isProcessingRef.current = false;
			return;
		}

		let active = true;

		async function startScanner() {
			try {
				const devices = await navigator.mediaDevices.enumerateDevices();
				const videoDevices = devices.filter((d) => d.kind === "videoinput");
				if (videoDevices.length === 0) {
					if (active) setHasCamera(false);
					return;
				}

				const stream = await navigator.mediaDevices.getUserMedia({
					video: {
						facingMode: { ideal: "environment" },
						width: { ideal: 1280 },
						height: { ideal: 720 },
					},
					audio: false,
				});

				if (!active) {
					for (const track of stream.getTracks()) track.stop();
					return;
				}

				streamRef.current = stream;
				setHasPermission(true);

				const track = stream.getVideoTracks()[0];
				if (track) {
					const capabilities = track.getCapabilities?.();
					setCanTorch(Boolean(capabilities && "torch" in capabilities));
				}

				const video = videoRef.current;
				if (video) {
					video.srcObject = stream;
					await video.play().catch(() => {});
				}

				setIsScanning(true);

				// 1. Try native BarcodeDetector
				if (typeof window !== "undefined" && window.BarcodeDetector) {
					try {
						const detector = new window.BarcodeDetector({
							formats: [
								"ean_13",
								"ean_8",
								"upc_a",
								"upc_e",
								"code_128",
								"code_39",
								"qr_code",
							],
						});

						nativeIntervalRef.current = window.setInterval(async () => {
							if (!active || isProcessingRef.current || !videoRef.current)
								return;
							if (videoRef.current.readyState < 2) return;
							try {
								const barcodes = await detector.detect(videoRef.current);
								if (barcodes.length > 0 && barcodes[0]?.rawValue) {
									handleDetected(barcodes[0].rawValue);
								}
							} catch {
								// Frame drop or detection error
							}
						}, 200);
						return;
					} catch {
						// Fallback to ZXing if native initialization fails
					}
				}

				// 2. Fallback to @zxing/browser
				const { BrowserMultiFormatReader } = await import("@zxing/browser");
				if (!active || !videoRef.current) return;

				const reader = new BrowserMultiFormatReader();
				const controls = await reader.decodeFromVideoElement(
					videoRef.current,
					(result) => {
						if (!active || isProcessingRef.current) return;
						if (result) {
							handleDetected(result.getText());
						}
					},
				);
				zxingControlsRef.current = controls;
			} catch (err) {
				if (!active) return;
				const isDenial =
					err instanceof DOMException &&
					(err.name === "NotAllowedError" ||
						err.name === "PermissionDeniedError");
				setHasPermission(!isDenial ? null : false);
				if (!isDenial) setHasCamera(false);
			}
		}

		startScanner();

		return () => {
			active = false;
			if (nativeIntervalRef.current) {
				window.clearInterval(nativeIntervalRef.current);
				nativeIntervalRef.current = null;
			}
			if (zxingControlsRef.current) {
				zxingControlsRef.current.stop();
				zxingControlsRef.current = null;
			}
			if (streamRef.current) {
				for (const track of streamRef.current.getTracks()) {
					track.stop();
				}
				streamRef.current = null;
			}
		};
	}, [enabled, handleDetected]);

	return {
		videoRef,
		hasPermission,
		hasCamera,
		isScanning,
		canTorch,
		isTorchOn,
		toggleTorch,
		resumeScanning,
	};
}
