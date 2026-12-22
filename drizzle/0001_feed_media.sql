ALTER TABLE "feeds" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "audio_url" text;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "duration_seconds" integer;