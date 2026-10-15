import { Check, Circle, Eye, EyeOff, X } from "lucide-react";
import { type ComponentProps, useId, useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { Field } from "~/shared/ui/field";
import { PASSWORD_RULES } from "../password-rules";

type RuleState = "idle" | "met" | "unmet";

const RULE_STYLE = {
	idle: { icon: Circle, tone: "text-content-subtle" },
	unmet: { icon: X, tone: "text-danger" },
	met: { icon: Check, tone: "text-success" },
} as const;

/**
 * A password input with a show/hide toggle and, with `showRules`, a live
 * checklist of `PASSWORD_RULES`. Rules start neutral and only turn red once
 * something is typed — an empty field is not a mistake yet. State is carried by
 * the icon and a hidden word as well as colour, never colour alone.
 */
export function PasswordField({
	value,
	showRules = false,
	...props
}: Omit<ComponentProps<typeof Field>, "type" | "trailing" | "describedBy"> & {
	value: string;
	showRules?: boolean;
}) {
	const { t } = useTranslation();
	const [isVisible, setIsVisible] = useState(false);
	const rulesId = useId();

	return (
		<div className="flex flex-col gap-2">
			<Field
				{...props}
				value={value}
				type={isVisible ? "text" : "password"}
				autoCapitalize="none"
				spellCheck={false}
				describedBy={showRules ? rulesId : undefined}
				trailing={
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="text-content-muted hover:text-content-strong"
						aria-label={
							isVisible ? t("auth.hidePassword") : t("auth.showPassword")
						}
						aria-pressed={isVisible}
						onClick={() => setIsVisible((visible) => !visible)}
					>
						{isVisible ? (
							<EyeOff aria-hidden="true" />
						) : (
							<Eye aria-hidden="true" />
						)}
					</Button>
				}
			/>
			{showRules ? (
				<ul
					id={rulesId}
					aria-label={t("auth.passwordRulesLabel")}
					aria-live="polite"
					className="flex flex-col gap-1 px-1"
				>
					{PASSWORD_RULES.map((rule) => {
						const state: RuleState =
							value === "" ? "idle" : rule.test(value) ? "met" : "unmet";
						const { icon: Icon, tone } = RULE_STYLE[state];
						return (
							<li
								key={rule.id}
								className={cn(
									"flex items-center gap-1.5 text-xs font-medium transition-colors",
									tone,
								)}
							>
								<Icon className="size-3.5 shrink-0" aria-hidden="true" />
								{t(rule.labelKey)}
								{state === "idle" ? null : (
									<span className="sr-only">
										{state === "met" ? t("auth.ruleMet") : t("auth.ruleUnmet")}
									</span>
								)}
							</li>
						);
					})}
				</ul>
			) : null}
		</div>
	);
}
