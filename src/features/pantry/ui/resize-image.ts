import type { AnthropicImageInput } from "~/shared/lib/anthropic-client";

const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.8;

/**
 * Resizes and compresses a picked/captured image client-side so mobile uploads
 * stay fast and comfortably under the server's 4 MB base64 cap.
 */
export async function resizeImageToJpegBase64(
	file: File,
): Promise<AnthropicImageInput> {
	const dataUrl = await new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result ?? ""));
		reader.onerror = () => reject(new Error("Could not read image file"));
		reader.readAsDataURL(file);
	});

	const img = await new Promise<HTMLImageElement>((resolve, reject) => {
		const el = new Image();
		el.onload = () => resolve(el);
		el.onerror = () => reject(new Error("Could not decode image"));
		el.src = dataUrl;
	});

	const scale = Math.min(
		1,
		MAX_DIMENSION / Math.max(img.width || 1, img.height || 1),
	);
	const width = Math.max(1, Math.round(img.width * scale));
	const height = Math.max(1, Math.round(img.height * scale));

	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas context unavailable");
	ctx.drawImage(img, 0, 0, width, height);

	const outUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
	const base64 = outUrl.split(",")[1] ?? "";
	return { mediaType: "image/jpeg", base64 };
}
