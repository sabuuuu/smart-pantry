import { Link } from "@tanstack/react-router";
import { SearchX } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { AppShell } from "./app-shell";
import { Button } from "./button";
import { EmptyState } from "./empty-state";

/** The router's `defaultNotFoundComponent`. */
export function NotFound() {
	const { t } = useTranslation();

	return (
		<AppShell>
			<EmptyState
				icon={SearchX}
				title={t("error.notFound")}
				body={t("error.notFoundBody")}
				action={
					<Button size="xl" asChild>
						<Link to="/">{t("common.goHome")}</Link>
					</Button>
				}
			/>
		</AppShell>
	);
}
