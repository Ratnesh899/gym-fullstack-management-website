ALTER TABLE "exercises" ADD COLUMN "category" varchar(30);--> statement-breakpoint
ALTER TABLE "exercises" ADD COLUMN "equipment" varchar(100);--> statement-breakpoint
ALTER TABLE "exercises" ADD COLUMN "common_mistakes" text;--> statement-breakpoint
ALTER TABLE "exercises" ADD COLUMN "calories_burned_per_minute" numeric(6, 2);--> statement-breakpoint
ALTER TABLE "exercises" ADD COLUMN "video_embed_url" text;--> statement-breakpoint
ALTER TABLE "exercises" ADD COLUMN "youtube_url" text;--> statement-breakpoint
ALTER TABLE "exercises" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;