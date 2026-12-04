CREATE TABLE "listrix"."seed_tombstones" (
	"seed_key" varchar(80) PRIMARY KEY NOT NULL,
	"deleted_at" timestamp with time zone DEFAULT now() NOT NULL
);
