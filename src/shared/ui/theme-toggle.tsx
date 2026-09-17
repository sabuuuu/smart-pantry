import { Moon, Sun } from "lucide-react";
import { useTheme } from "~/shared/hooks/use-theme";
import { useTranslation } from "~/shared/i18n";
import { Button } from "./button";

export function ThemeToggle({ className }: { className?: string }) {
	const { theme, toggleTheme } = useTheme();
	const { t } = useTranslation();
	const isDark = theme === "dark";

	return (
		<Button
			variant="ghost"
			size="icon-lg"
			className={className}
			aria-label={isDark ? t("common.themeLight") : t("common.themeDark")}
			onClick={toggleTheme}
		>
			{isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
		</Button>
	);
}
