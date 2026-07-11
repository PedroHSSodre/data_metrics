CREATE TABLE "ingested_data" (
	"id" text PRIMARY KEY,
	"service_id" varchar(255) NOT NULL,
	"level" varchar(255) NOT NULL,
	"message" varchar(255) NOT NULL,
	"timestamp" timestamp NOT NULL,
	"metadata" jsonb NOT NULL
);
