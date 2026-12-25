import { getEnv } from "~/env";

type AnthropicMessageResponse = {
	content?: Array<{ type?: string; text?: string }>;
};

/**
 * Minimal fetch wrapper for Anthropic's Messages API (D27) — no SDK dependency.
 * Sends `anthropic-workspace-id` when configured, which org-scoped keys require.
 */
export async function callAnthropicMessages(params: {
	system: string;
	user: string;
	maxTokens?: number;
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

	const response = await fetch("https://api.anthropic.com/v1/messages", {
		method: "POST",
		headers,
		body: JSON.stringify({
			model: env.ANTHROPIC_MODEL,
			max_tokens: params.maxTokens ?? 2048,
			system: params.system,
			messages: [{ role: "user", content: params.user }],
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
	const text = data.content
		?.filter((block) => block.type === "text" && typeof block.text === "string")
		.map((block) => block.text)
		.join("")
		.trim();

	return text || null;
}
