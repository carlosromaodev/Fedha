CREATE TABLE IF NOT EXISTS "muth_identities" (
	"user_id" text PRIMARY KEY NOT NULL,
	"subject" text NOT NULL,
	"identity_ref" text,
	"identity_verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "muth_oauth_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"browser_hash" text NOT NULL,
	"nonce" text NOT NULL,
	"verifier_enc" text,
	"intent" text NOT NULL,
	"user_id" text,
	"session_id" text,
	"status" text NOT NULL,
	"subject" text,
	"identity_ref" text,
	"identity_verified_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "muth_identities" ADD CONSTRAINT "muth_identities_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "muth_subject_uq" ON "muth_identities" USING btree ("subject");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "muth_oauth_browser_uq" ON "muth_oauth_requests" USING btree ("browser_hash");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "muth_oauth_expiration_idx" ON "muth_oauth_requests" USING btree ("expires_at");