import { createFileRoute } from "@tanstack/react-router";
import { processScheduledDigests } from "~/features/digest/server";

declare module "@tanstack/router-core" {
	interface UpdatableRouteOptionsExtensions {
		server?: {
			handlers?: Record<
				string,
				(ctx: { request: Request }) => Promise<Response> | Response
			>;
		};
	}
}

export const Route = createFileRoute("/api/cron/digest")({
	server: {
		handlers: {
			GET: async ({ request }: { request: Request }) => {
				const authHeader = request.headers.get("authorization");
				const result = await processScheduledDigests({ authHeader });
				return Response.json(result, { status: result.status });
			},
		},
	},
	loader: async () => {
		return {
			status: 405,
			message: "Use GET /api/cron/digest with Authorization header",
		};
	},
});
