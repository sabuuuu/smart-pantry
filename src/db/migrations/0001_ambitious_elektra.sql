ALTER TABLE "product_aliases" DROP CONSTRAINT "product_aliases_product_norm_key";--> statement-breakpoint
ALTER TABLE "product_aliases" ADD COLUMN "household_id" uuid;--> statement-breakpoint
ALTER TABLE "product_aliases" ADD CONSTRAINT "product_aliases_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_aliases_household_idx" ON "product_aliases" USING btree ("household_id");--> statement-breakpoint
ALTER TABLE "product_aliases" ADD CONSTRAINT "product_aliases_household_product_norm_key" UNIQUE NULLS NOT DISTINCT("household_id","product_id","alias_norm");