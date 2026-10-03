import {
	getCatalog,
	type Locale,
	type TranslateParams,
	translate,
} from "~/shared/i18n";
import type { DigestCounts, DigestExpiringItem, DigestRecipe } from "../types";

export type FormatDigestInput = {
	readonly householdName: string;
	readonly date: string;
	readonly locale: Locale;
	readonly readyRecipes: DigestRecipe[];
	readonly almostRecipes: DigestRecipe[];
	readonly expiringItems: DigestExpiringItem[];
	readonly counts: DigestCounts;
};

export type FormattedDigest = {
	readonly headline: string;
	readonly summary: string;
	readonly text: string;
	readonly markdown: string;
	readonly html: string;
};

export function formatMorningDigest(input: FormatDigestInput): FormattedDigest {
	const {
		householdName,
		locale,
		readyRecipes,
		almostRecipes,
		expiringItems,
		counts,
	} = input;
	const catalog = getCatalog(locale);
	const t = (key: string, params?: TranslateParams) =>
		translate(catalog, key, params, locale);

	const firstReady = readyRecipes[0];
	const firstAlmost = almostRecipes[0];
	const firstExpiring = expiringItems[0];

	// 1. Headline
	let headline: string;
	if (firstReady) {
		headline = t("digest.headlineReady", { recipe: firstReady.title });
	} else if (firstAlmost) {
		headline = t("digest.headlineAlmost", {
			recipe: firstAlmost.title,
			count: firstAlmost.missingCount,
		});
	} else if (firstExpiring) {
		headline =
			expiringItems.length === 1
				? t("digest.headlineExpiring", {
						count: 1,
						item: firstExpiring.name,
					})
				: t("digest.headlineExpiringPlural", {
						count: expiringItems.length,
						item: firstExpiring.name,
					});
	} else {
		headline = t("digest.headlineDefault");
	}

	// 2. Summary
	const summaryParts: string[] = [];
	if (firstReady) {
		summaryParts.push(t("digest.summaryReady", { recipe: firstReady.title }));
	} else if (firstAlmost) {
		const missing = firstAlmost.missingIngredients.slice(0, 2).join(", ");
		summaryParts.push(
			t("digest.summaryAlmost", {
				recipe: firstAlmost.title,
				missing: missing || String(firstAlmost.missingCount),
			}),
		);
	}

	const totalExpiring = counts.expiredItemsCount + counts.expiringSoonCount;
	if (totalExpiring > 0) {
		summaryParts.push(
			totalExpiring === 1
				? t("digest.summaryExpiring", { count: 1 })
				: t("digest.summaryExpiringPlural", { count: totalExpiring }),
		);
	}

	const summary =
		summaryParts.length > 0
			? summaryParts.join(" · ")
			: t("digest.summaryEmpty");

	// 3. Markdown
	const mdLines: string[] = [
		`# 🌅 ${t("digest.title")} — ${householdName}`,
		"",
		`*${t("digest.greeting")}*`,
		"",
		`## 🍳 ${t("digest.tonightReadySection")}`,
	];

	if (readyRecipes.length > 0) {
		for (const r of readyRecipes) {
			const label =
				r.prepMinutes != null
					? t("digest.readyRecipeItem", {
							title: r.title,
							prep: r.prepMinutes,
						})
					: t("digest.readyRecipeItemNoTime", { title: r.title });
			mdLines.push(`- **${label}**`);
		}
	} else {
		mdLines.push(`*${t("digest.noReadyRecipes")}*`);
	}

	if (almostRecipes.length > 0) {
		mdLines.push("", `## 🛒 ${t("digest.tonightAlmostSection")}`);
		for (const r of almostRecipes) {
			const missing =
				r.missingIngredients.length > 0
					? r.missingIngredients.join(", ")
					: String(r.missingCount);
			mdLines.push(
				`- ${t("digest.almostRecipeItem", { title: `**${r.title}**`, missing })}`,
			);
		}
	}

	mdLines.push("", `## ⏰ ${t("digest.expiringSection")}`);
	if (expiringItems.length > 0) {
		for (const item of expiringItems) {
			if (item.category === "expired") {
				mdLines.push(`- ⚠️ ${t("digest.expiredItem", { name: item.name })}`);
			} else if (item.category === "today") {
				mdLines.push(
					`- ⏳ ${t("digest.expiringTodayItem", { name: item.name })}`,
				);
			} else {
				mdLines.push(
					`- ⏳ ${t("digest.expiringDaysItem", {
						name: item.name,
						count: item.daysUntilExpiry,
					})}`,
				);
			}
		}
	} else {
		mdLines.push(`*${t("digest.noExpiringItems")}*`);
	}

	mdLines.push("", "---", `*${t("digest.footerLink")}*`);
	const markdown = mdLines.join("\n");

	// 4. Plain text
	const text = markdown
		.replace(/#+\s+/g, "")
		.replace(/\*\*/g, "")
		.replace(/\*/g, "")
		.replace(/---/g, "");

	// 5. HTML Email Markup
	const readyListHtml =
		readyRecipes.length > 0
			? readyRecipes
					.map((r) => {
						const label =
							r.prepMinutes != null
								? `${r.title} (${r.prepMinutes} min)`
								: r.title;
						return `<li style="margin-bottom:6px;"><strong>${label}</strong></li>`;
					})
					.join("")
			: `<p style="color:#786460;font-style:italic;">${t("digest.noReadyRecipes")}</p>`;

	const almostListHtml =
		almostRecipes.length > 0
			? almostRecipes
					.map((r) => {
						const missing =
							r.missingIngredients.length > 0
								? r.missingIngredients.join(", ")
								: String(r.missingCount);
						return `<li style="margin-bottom:6px;"><strong>${r.title}</strong> <span style="color:#786460;">(${missing})</span></li>`;
					})
					.join("")
			: "";

	const expiringListHtml =
		expiringItems.length > 0
			? expiringItems
					.map((item) => {
						const badgeColor =
							item.category === "expired" ? "#A8382A" : "#B46B1C";
						let label = `${item.name}`;
						if (item.category === "expired") {
							label += ` (${t("status.expired")})`;
						} else if (item.category === "today") {
							label += ` (${t("digest.expiringTodayItem", { name: "" }).replace(/^\s*\(|\)$/g, "")})`;
						} else {
							label += ` (${item.daysUntilExpiry}d)`;
						}
						return `<li style="margin-bottom:6px;color:${badgeColor};">${label}</li>`;
					})
					.join("")
			: `<p style="color:#786460;font-style:italic;">${t("digest.noExpiringItems")}</p>`;

	const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background-color:#F0E7D5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#4B3935;">
  <div style="max-width:540px;margin:0 auto;background-color:#FBF7F0;border-radius:12px;border:1px solid #E8E2D6;padding:24px;box-shadow:0 4px 20px -2px rgba(75,57,53,0.06);">
    <h1 style="margin:0 0 4px 0;font-size:22px;color:#322522;">🌅 ${t("digest.title")}</h1>
    <p style="margin:0 0 20px 0;font-size:14px;color:#786460;">${householdName} · ${t("digest.greeting")}</p>
    
    <div style="padding:12px 16px;background-color:#E3EFE7;border-radius:8px;margin-bottom:20px;">
      <p style="margin:0;font-weight:600;color:#2D5A3F;font-size:15px;">${headline}</p>
    </div>

    <h2 style="font-size:16px;margin:20px 0 8px 0;color:#322522;">🍳 ${t("digest.tonightReadySection")}</h2>
    <ul style="margin:0 0 16px 0;padding-left:20px;font-size:14px;">${readyListHtml}</ul>

    ${
			almostRecipes.length > 0
				? `<h2 style="font-size:16px;margin:20px 0 8px 0;color:#322522;">🛒 ${t("digest.tonightAlmostSection")}</h2>
    <ul style="margin:0 0 16px 0;padding-left:20px;font-size:14px;">${almostListHtml}</ul>`
				: ""
		}

    <h2 style="font-size:16px;margin:20px 0 8px 0;color:#322522;">⏰ ${t("digest.expiringSection")}</h2>
    <ul style="margin:0 0 20px 0;padding-left:20px;font-size:14px;">${expiringListHtml}</ul>

    <hr style="border:none;border-top:1px solid #E8E2D6;margin:24px 0 16px 0;" />
    <p style="margin:0;font-size:12px;color:#786460;text-align:center;">${t("digest.footerLink")}</p>
  </div>
</body>
</html>`;

	return {
		headline,
		summary,
		text,
		markdown,
		html,
	};
}
