import { getEnv } from "~/env";

export type AnthropicImageInput = {
	mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
	base64: string;
};

type AnthropicContentBlock =
	| { type: "text"; text: string }
	| {
			type: "image";
			source: {
				type: "base64";
				media_type: AnthropicImageInput["mediaType"];
				data: string;
			};
	  };

type AnthropicMessageResponse = {
	stop_reason?: string | null;
	content?: Array<{ type?: string; text?: string }>;
};

/** Removes optional markdown ```json fences and extracts the outer JSON object if wrapped in prose. */
export function stripJsonFences(raw: string): string {
	const cleaned = raw
		.trim()
		.replace(/^```(?:json)?\s*/i, "")
		.replace(/\s*```$/, "")
		.trim();
	if (cleaned.startsWith("{") || cleaned.startsWith("[")) return cleaned;
	const firstBrace = cleaned.indexOf("{");
	const lastBrace = cleaned.lastIndexOf("}");
	if (firstBrace !== -1 && lastBrace > firstBrace) {
		return cleaned.slice(firstBrace, lastBrace + 1);
	}
	return cleaned;
}

/**
 * Minimal fetch wrapper for Anthropic's Messages API (D27) — no SDK dependency.
 * Sends `anthropic-workspace-id` when configured, which org-scoped keys require.
 * Defaults `output_config.effort` to `"low"` so adaptive-thinking models stay
 * fast and do not exhaust `max_tokens` before finishing structured JSON.
 * Supports optional base64 images for vision requests (receipt/fridge scans).
 */
export async function callAnthropicMessages(params: {
	system: string;
	user: string;
	images?: AnthropicImageInput[];
	maxTokens?: number;
	effort?: "low" | "medium" | "high";
	jsonSchema?: Record<string, unknown>;
	timeoutMs?: number;
}): Promise<string | null> {
	const env = getEnv();
	const headers: Record<string, string> = {
		"x-api-key": env.AI_KEY_ANTHROPIC,
		"anthropic-version": "2023-06-01",
		"content-type": "application/json",
	};
	if (env.ANTHROPIC_WORKSPACE_ID) {
		headers["anthropic-workspace-id"] = env.ANTHROPIC_WORKSPACE_ID;
	}

	const userContent: string | AnthropicContentBlock[] =
		params.images && params.images.length > 0
			? [
					...params.images.map(
						(img): AnthropicContentBlock => ({
							type: "image",
							source: {
								type: "base64",
								media_type: img.mediaType,
								data: img.base64,
							},
						}),
					),
					{ type: "text", text: params.user },
				]
			: params.user;

	const outputConfig: Record<string, unknown> = {
		effort: params.effort ?? "low",
	};
	if (params.jsonSchema) {
		outputConfig.format = { type: "json_schema", schema: params.jsonSchema };
	}

	const response = await fetch("https://api.anthropic.com/v1/messages", {
		method: "POST",
		headers,
		body: JSON.stringify({
			model: env.ANTHROPIC_MODEL,
			max_tokens: params.maxTokens ?? 4096,
			output_config: outputConfig,
			system: params.system,
			messages: [{ role: "user", content: userContent }],
		}),
		signal: AbortSignal.timeout(params.timeoutMs ?? 25_000),
	});

	if (!response.ok) {
		const errorText = await response.text().catch(() => "");
		console.error(
			`Anthropic API error ${response.status}: ${errorText.slice(0, 300)}`,
		);
		return null;
	}

	const data = (await response.json()) as AnthropicMessageResponse;
	if (data.stop_reason === "max_tokens") {
		console.error(
			`Anthropic response truncated at max_tokens (${params.maxTokens ?? 4096})`,
		);
	}
	const text = data.content
		?.filter((block) => block.type === "text" && typeof block.text === "string")
		.map((block) => block.text)
		.join("")
		.trim();

	return text || null;
}
