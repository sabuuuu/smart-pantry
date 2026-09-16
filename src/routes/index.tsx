import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	const { t } = useTranslation();

	return (
		<main className="min-h-screen bg-surface p-8 text-content">
			<div className="mx-auto max-w-xl space-y-4">
				<h1 className="text-2xl font-bold">{t("app.name")}</h1>
				<p className="text-content-muted">{t("app.tagline")}</p>
				<div className="flex gap-2">
					<Button size="xl">{t("common.add")}</Button>
					<Button size="xl" variant="outline">
						{t("common.search")}
					</Button>
				</div>
			</div>
		</main>
	);
}
