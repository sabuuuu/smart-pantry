import { describe, expect, it } from "vitest";
import { parseOpenFoodFactsProduct } from "./openfoodfacts-service";

describe("parseOpenFoodFactsProduct", () => {
	it("returns null for invalid or missing root data", () => {
		expect(parseOpenFoodFactsProduct(null)).toBeNull();
		expect(parseOpenFoodFactsProduct({})).toBeNull();
		expect(parseOpenFoodFactsProduct({ status: 0 })).toBeNull();
		expect(parseOpenFoodFactsProduct({ status: 1, product: null })).toBeNull();
		expect(parseOpenFoodFactsProduct({ status: 1, product: {} })).toBeNull();
	});

	it("parses valid food product with name, brand, image and category", () => {
		const raw = {
			status: 1,
			product: {
				product_name: "Nutella",
				brands: "Nutella, Ferrero",
				categories: "en:Confectionery based spreads, Spreads",
				image_front_small_url: "https://example.com/nutella.jpg",
			},
		};

		const result = parseOpenFoodFactsProduct(raw, "en");
		expect(result).toEqual({
			name: "Nutella",
			brand: "Nutella",
			category: "Confectionery based spreads",
			imageUrl: "https://example.com/nutella.jpg",
			kind: "food",
		});
	});

	it("respects locale preference for french when french name is present", () => {
		const raw = {
			status: 1,
			product: {
				product_name: "Chocolate Bar",
				product_name_fr: "Tablette de chocolat noir",
				brands: "Lindt",
			},
		};

		const resFr = parseOpenFoodFactsProduct(raw, "fr");
		expect(resFr?.name).toBe("Tablette de chocolat noir");

		const resEn = parseOpenFoodFactsProduct(raw, "en");
		expect(resEn?.name).toBe("Chocolate Bar");
	});

	it("correctly infers drink kind from categories", () => {
		const raw = {
			status: 1,
			product: {
				product_name: "Orange Juice",
				categories_tags: ["en:beverages", "en:fruit-juices"],
			},
		};

		const result = parseOpenFoodFactsProduct(raw);
		expect(result?.kind).toBe("drink");
	});

	it("correctly infers cleaning kind from categories", () => {
		const raw = {
			status: 1,
			product: {
				product_name: "Dish Soap",
				categories: "Entretien, Liquide vaisselle",
			},
		};

		const result = parseOpenFoodFactsProduct(raw);
		expect(result?.kind).toBe("cleaning");
	});
});
