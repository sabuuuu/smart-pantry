import plugin from "tailwindcss/plugin";

export default plugin(({ addUtilities, theme }) => {
	const radii = theme("borderRadius");

	const utils = Object.entries(radii).reduce((acc, [key, val]) => {
		if (typeof val !== "string") return acc;

		acc[`.rounded-${key}.squircle`] = {
			"--radius": val,
		};

		return acc;
	}, {});

	addUtilities(utils, { variants: ["responsive", "hover", "focus"] });
});
