ALTER TABLE "household_notification_preferences" ADD COLUMN "last_digest_sent_on" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "telegram_chat_id" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "telegram_link_code" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "telegram_link_code_expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_telegramLinkCode_unique" UNIQUE("telegram_link_code");