import type { Ctx } from "~/features/household";
import { type FindInShopOptions, findInShopProducts } from "../db/shop-queries";
import type { InShopItem } from "../types";
import { getDaysUntilExpiry, isExpired } from "./expiry-service";

export async function searchInShop(
	ctx: Ctx,
	query: string,
	options: FindInShopOptions = {},
): Promise<InShopItem[]> {
	const rows = await findInShopProducts(ctx, query, options);

	return rows.map((row): InShopItem => {
		const daysUntilExpiry = getDaysUntilExpiry(row.expiresAt);
		const expired = isExpired(row.expiresAt);

		// D6: Staples are treated as in_stock unless explicitly marked out
		let effectiveStatus: InShopItem["pantryStatus"] = "none";
		if (row.pantryStatus) {
			effectiveStatus = row.pantryStatus;
		} else if (row.isStaple) {
			effectiveStatus = "in_stock";
		}

		return {
			productId: row.productId,
			productName: row.productName,
			productBrand: row.productBrand,
			productKind: row.productKind,
			isStaple: row.isStaple,
			defaultLocation: row.defaultLocation,
			pantryItemId: row.pantryItemId,
			pantryStatus: effectiveStatus,
			pantryLocation: row.pantryLocation ?? row.defaultLocation,
			pantryQuantity: row.pantryQuantity,
			pantryUnit: row.pantryUnit,
			expiresAt: row.expiresAt,
			daysUntilExpiry,
			isExpired: expired,
		};
	});
}
