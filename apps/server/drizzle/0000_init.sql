CREATE SCHEMA "listrix";
--> statement-breakpoint
CREATE TABLE "listrix"."answer_aliases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"answer_id" uuid NOT NULL,
	"alias" varchar(200) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listrix"."answer_attempts" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"game_id" uuid NOT NULL,
	"player_id" uuid NOT NULL,
	"round_index" integer NOT NULL,
	"text" varchar(200) NOT NULL,
	"source" text NOT NULL,
	"verdict" text NOT NULL,
	"answer_id" varchar(64),
	"points" integer DEFAULT 0 NOT NULL,
	"at" timestamp with time zone NOT NULL,
	CONSTRAINT "answer_attempts_source_check" CHECK ("listrix"."answer_attempts"."source" in ('player', 'host')),
	CONSTRAINT "answer_attempts_verdict_check" CHECK ("listrix"."answer_attempts"."verdict" in ('pending', 'correct', 'wrong', 'duplicate', 'pass', 'timeout'))
);
--> statement-breakpoint
CREATE TABLE "listrix"."answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"text" varchar(200) NOT NULL,
	"points" integer,
	"rank" integer,
	CONSTRAINT "answers_points_check" CHECK ("listrix"."answers"."points" is null or "listrix"."answers"."points" between 1 and 100),
	CONSTRAINT "answers_rank_check" CHECK ("listrix"."answers"."rank" is null or "listrix"."answers"."rank" between 1 and 500)
);
--> statement-breakpoint
CREATE TABLE "listrix"."api_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" varchar(80) NOT NULL,
	"token_hash" "bytea" NOT NULL,
	"scopes" text[] NOT NULL,
	"expires_at" timestamp with time zone,
	"last_used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "api_tokens_scopes_check" CHECK ("listrix"."api_tokens"."scopes" <@ array['question-sets:read', 'question-sets:write']::text[])
);
--> statement-breakpoint
CREATE TABLE "listrix"."audit_log" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"actor_user_id" uuid,
	"action" varchar(80) NOT NULL,
	"target" varchar(200),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listrix"."game_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"game_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"action_id" uuid NOT NULL,
	"actor_type" text NOT NULL,
	"actor_id" text,
	"command_type" varchar(40) NOT NULL,
	"payload" jsonb NOT NULL,
	"result" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "game_events_actor_check" CHECK ("listrix"."game_events"."actor_type" in ('host', 'player', 'system'))
);
--> statement-breakpoint
CREATE TABLE "listrix"."game_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"game_id" uuid,
	"room_name" varchar(80) NOT NULL,
	"question_set_title" varchar(120) NOT NULL,
	"host_user_id" uuid,
	"played_at" timestamp with time zone DEFAULT now() NOT NULL,
	"mode" text NOT NULL,
	"rounds" integer NOT NULL,
	"results" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listrix"."game_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_id" uuid NOT NULL,
	"question_set_version_id" uuid,
	"state" jsonb NOT NULL,
	"version" integer NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "game_sessions_version_check" CHECK ("listrix"."game_sessions"."version" >= 0),
	CONSTRAINT "game_sessions_status_check" CHECK ("listrix"."game_sessions"."status" in ('active', 'finished', 'aborted'))
);
--> statement-breakpoint
CREATE TABLE "listrix"."instance_settings" (
	"id" integer PRIMARY KEY NOT NULL,
	"settings" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"last_heartbeat_at" timestamp with time zone,
	CONSTRAINT "instance_settings_singleton_check" CHECK ("listrix"."instance_settings"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "listrix"."private_notes" (
	"participant_id" uuid NOT NULL,
	"game_id" uuid NOT NULL,
	"items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "private_notes_participant_id_game_id_pk" PRIMARY KEY("participant_id","game_id"),
	CONSTRAINT "private_notes_items_check" CHECK (jsonb_typeof("listrix"."private_notes"."items") = 'array' and jsonb_array_length("listrix"."private_notes"."items") <= 200)
);
--> statement-breakpoint
CREATE TABLE "listrix"."question_set_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"set_id" uuid NOT NULL,
	"version_no" integer NOT NULL,
	"snapshot" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listrix"."question_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid,
	"title" varchar(120) NOT NULL,
	"description" varchar(2000) DEFAULT '' NOT NULL,
	"category" varchar(80) NOT NULL,
	"difficulty" text DEFAULT 'medium' NOT NULL,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"language" text DEFAULT 'de' NOT NULL,
	"visibility" text DEFAULT 'private' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"seed_key" varchar(80),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_sets_difficulty_check" CHECK ("listrix"."question_sets"."difficulty" in ('easy', 'medium', 'hard')),
	CONSTRAINT "question_sets_language_check" CHECK ("listrix"."question_sets"."language" in ('de', 'en')),
	CONSTRAINT "question_sets_visibility_check" CHECK ("listrix"."question_sets"."visibility" in ('private', 'instance')),
	CONSTRAINT "question_sets_status_check" CHECK ("listrix"."question_sets"."status" in ('draft', 'published', 'archived'))
);
--> statement-breakpoint
CREATE TABLE "listrix"."questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"set_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"prompt" varchar(500) NOT NULL,
	"category" varchar(80) NOT NULL,
	"description" varchar(1000),
	"hints" text[] DEFAULT '{}'::text[] NOT NULL,
	"source" varchar(500),
	"as_of" date,
	"thinking_seconds" integer,
	"answer_seconds" integer,
	"inherit_thinking" boolean DEFAULT true NOT NULL,
	"inherit_answer" boolean DEFAULT true NOT NULL,
	"ordered" boolean DEFAULT false NOT NULL,
	"media_ref" varchar(500),
	CONSTRAINT "questions_thinking_check" CHECK ("listrix"."questions"."thinking_seconds" is null or "listrix"."questions"."thinking_seconds" between 10 and 600),
	CONSTRAINT "questions_answer_check" CHECK ("listrix"."questions"."answer_seconds" is null or "listrix"."questions"."answer_seconds" between 5 and 300)
);
--> statement-breakpoint
CREATE TABLE "listrix"."room_invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_id" uuid NOT NULL,
	"code" varchar(12) NOT NULL,
	"expires_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listrix"."room_participants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_id" uuid NOT NULL,
	"display_name" varchar(32) NOT NULL,
	"avatar_seed" varchar(64) NOT NULL,
	"token_hash" "bytea" NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"kicked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "listrix"."rooms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(12) NOT NULL,
	"name" varchar(80) NOT NULL,
	"host_user_id" uuid NOT NULL,
	"question_set_id" uuid,
	"config" jsonb NOT NULL,
	"pin_hash" text,
	"spectators_enabled" boolean DEFAULT false NOT NULL,
	"locked" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"spectator_token" varchar(64) NOT NULL,
	"display_token" varchar(64) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone,
	CONSTRAINT "rooms_status_check" CHECK ("listrix"."rooms"."status" in ('open', 'playing', 'finished', 'closed'))
);
--> statement-breakpoint
CREATE TABLE "listrix"."score_transactions" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"game_id" uuid NOT NULL,
	"player_id" uuid NOT NULL,
	"delta" integer NOT NULL,
	"reason" text NOT NULL,
	"round_index" integer,
	"attempt_id" varchar(64),
	"event_id" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "score_transactions_delta_check" CHECK ("listrix"."score_transactions"."delta" <> 0),
	CONSTRAINT "score_transactions_reason_check" CHECK ("listrix"."score_transactions"."reason" in ('correct', 'penalty', 'adjust', 'undo', 'round_repeat'))
);
--> statement-breakpoint
CREATE TABLE "listrix"."sessions" (
	"token_hash" "bytea" PRIMARY KEY NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"csrf" text NOT NULL,
	"user_agent" varchar(200),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listrix"."setup_tokens" (
	"token_hash" "bytea" PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listrix"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(40) NOT NULL,
	"username_lower" varchar(40) NOT NULL,
	"password_hash" text NOT NULL,
	"role" text NOT NULL,
	"disabled" boolean DEFAULT false NOT NULL,
	"must_change_password" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_role_check" CHECK ("listrix"."users"."role" in ('admin', 'moderator')),
	CONSTRAINT "users_username_lower_check" CHECK ("listrix"."users"."username_lower" = lower("listrix"."users"."username"))
);
--> statement-breakpoint
ALTER TABLE "listrix"."answer_aliases" ADD CONSTRAINT "answer_aliases_answer_id_answers_id_fk" FOREIGN KEY ("answer_id") REFERENCES "listrix"."answers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."answer_attempts" ADD CONSTRAINT "answer_attempts_game_id_game_sessions_id_fk" FOREIGN KEY ("game_id") REFERENCES "listrix"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."answers" ADD CONSTRAINT "answers_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "listrix"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."api_tokens" ADD CONSTRAINT "api_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "listrix"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."audit_log" ADD CONSTRAINT "audit_log_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "listrix"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."game_events" ADD CONSTRAINT "game_events_game_id_game_sessions_id_fk" FOREIGN KEY ("game_id") REFERENCES "listrix"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."game_history" ADD CONSTRAINT "game_history_host_user_id_users_id_fk" FOREIGN KEY ("host_user_id") REFERENCES "listrix"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."game_sessions" ADD CONSTRAINT "game_sessions_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "listrix"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."game_sessions" ADD CONSTRAINT "game_sessions_question_set_version_id_question_set_versions_id_fk" FOREIGN KEY ("question_set_version_id") REFERENCES "listrix"."question_set_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."private_notes" ADD CONSTRAINT "private_notes_participant_id_room_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "listrix"."room_participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."private_notes" ADD CONSTRAINT "private_notes_game_id_game_sessions_id_fk" FOREIGN KEY ("game_id") REFERENCES "listrix"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."question_set_versions" ADD CONSTRAINT "question_set_versions_set_id_question_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "listrix"."question_sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."question_sets" ADD CONSTRAINT "question_sets_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "listrix"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."questions" ADD CONSTRAINT "questions_set_id_question_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "listrix"."question_sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."room_invitations" ADD CONSTRAINT "room_invitations_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "listrix"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."room_participants" ADD CONSTRAINT "room_participants_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "listrix"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."rooms" ADD CONSTRAINT "rooms_host_user_id_users_id_fk" FOREIGN KEY ("host_user_id") REFERENCES "listrix"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."rooms" ADD CONSTRAINT "rooms_question_set_id_question_sets_id_fk" FOREIGN KEY ("question_set_id") REFERENCES "listrix"."question_sets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."score_transactions" ADD CONSTRAINT "score_transactions_game_id_game_sessions_id_fk" FOREIGN KEY ("game_id") REFERENCES "listrix"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."score_transactions" ADD CONSTRAINT "score_transactions_event_id_game_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "listrix"."game_events"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listrix"."sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "listrix"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "answer_aliases_answer_alias_key" ON "listrix"."answer_aliases" USING btree ("answer_id",lower("alias"));--> statement-breakpoint
CREATE INDEX "answer_attempts_game_idx" ON "listrix"."answer_attempts" USING btree ("game_id","round_index");--> statement-breakpoint
CREATE UNIQUE INDEX "answers_question_position_key" ON "listrix"."answers" USING btree ("question_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "api_tokens_hash_key" ON "listrix"."api_tokens" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "api_tokens_user_idx" ON "listrix"."api_tokens" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_log_created_idx" ON "listrix"."audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "game_events_action_key" ON "listrix"."game_events" USING btree ("game_id","action_id");--> statement-breakpoint
CREATE INDEX "game_events_created_idx" ON "listrix"."game_events" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "game_history_host_idx" ON "listrix"."game_history" USING btree ("host_user_id");--> statement-breakpoint
CREATE INDEX "game_history_played_idx" ON "listrix"."game_history" USING btree ("played_at");--> statement-breakpoint
CREATE UNIQUE INDEX "game_sessions_active_room_key" ON "listrix"."game_sessions" USING btree ("room_id") WHERE "listrix"."game_sessions"."status" = 'active';--> statement-breakpoint
CREATE INDEX "game_sessions_status_idx" ON "listrix"."game_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "private_notes_game_idx" ON "listrix"."private_notes" USING btree ("game_id");--> statement-breakpoint
CREATE UNIQUE INDEX "question_set_versions_set_version_key" ON "listrix"."question_set_versions" USING btree ("set_id","version_no");--> statement-breakpoint
CREATE INDEX "question_sets_owner_idx" ON "listrix"."question_sets" USING btree ("owner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "question_sets_seed_key" ON "listrix"."question_sets" USING btree ("seed_key");--> statement-breakpoint
CREATE UNIQUE INDEX "questions_set_position_key" ON "listrix"."questions" USING btree ("set_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "room_invitations_code_key" ON "listrix"."room_invitations" USING btree ("code");--> statement-breakpoint
CREATE INDEX "room_invitations_room_idx" ON "listrix"."room_invitations" USING btree ("room_id");--> statement-breakpoint
CREATE UNIQUE INDEX "room_participants_token_key" ON "listrix"."room_participants" USING btree ("token_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "room_participants_name_key" ON "listrix"."room_participants" USING btree ("room_id",lower("display_name")) WHERE "listrix"."room_participants"."kicked_at" is null;--> statement-breakpoint
CREATE INDEX "room_participants_room_idx" ON "listrix"."room_participants" USING btree ("room_id");--> statement-breakpoint
CREATE UNIQUE INDEX "rooms_active_code_key" ON "listrix"."rooms" USING btree ("code") WHERE "listrix"."rooms"."status" <> 'closed';--> statement-breakpoint
CREATE UNIQUE INDEX "rooms_spectator_token_key" ON "listrix"."rooms" USING btree ("spectator_token");--> statement-breakpoint
CREATE UNIQUE INDEX "rooms_display_token_key" ON "listrix"."rooms" USING btree ("display_token");--> statement-breakpoint
CREATE INDEX "rooms_host_idx" ON "listrix"."rooms" USING btree ("host_user_id");--> statement-breakpoint
CREATE INDEX "score_transactions_game_player_idx" ON "listrix"."score_transactions" USING btree ("game_id","player_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_id_key" ON "listrix"."sessions" USING btree ("id");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "listrix"."sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_idx" ON "listrix"."sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "users_username_lower_key" ON "listrix"."users" USING btree ("username_lower");