import { createFileRoute } from "@tanstack/react-router";
import { Button } from "~/shared/ui/button";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<main className="min-h-screen bg-surface p-8 text-content">
			<div className="mx-auto max-w-xl space-y-4">
				<h1 className="text-3xl font-bold">Smart Pantry</h1>
				<p className="text-content-muted">
					Household inventory & recipe readiness.
				</p>
				<div className="flex gap-2">
					<Button>Primary Action</Button>
					<Button variant="outline">Outline</Button>
				</div>
			</div>
		</main>
	);
}
