import { Link } from "@tanstack/react-router";
import { SearchX } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { AppShell } from "./app-shell";
import { buttonVariants } from "./button";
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
					<Link to="/" className={buttonVariants({ size: "xl" })}>
						{t("common.goHome")}
					</Link>
				}
			/>
		</AppShell>
	);
}
