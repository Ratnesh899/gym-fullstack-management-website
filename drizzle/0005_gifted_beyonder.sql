CREATE TABLE "competitor_gyms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"gym_id" uuid,
	"name" varchar(200) NOT NULL,
	"address" text,
	"city" varchar(100),
	"area" varchar(100),
	"pincode" varchar(10),
	"latitude" numeric(9, 6),
	"longitude" numeric(9, 6),
	"rating" numeric(2, 1),
	"distance_km" numeric(6, 2),
	"monthly_price" numeric(8, 2),
	"quarterly_price" numeric(8, 2),
	"yearly_price" numeric(8, 2),
	"facilities" text,
	"source" varchar(20) DEFAULT 'manual' NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "competitor_gyms" ADD CONSTRAINT "competitor_gyms_gym_id_gyms_id_fk" FOREIGN KEY ("gym_id") REFERENCES "public"."gyms"("id") ON DELETE cascade ON UPDATE no action;