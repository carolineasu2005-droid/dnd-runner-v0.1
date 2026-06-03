-- CreateTable
CREATE TABLE "campaigns" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "ruleset_id" TEXT NOT NULL DEFAULT 'DND_5E_2014_BASE',
    "ruleset_name" TEXT,
    "ruleset_family" TEXT NOT NULL DEFAULT 'DND_5E',
    "ruleset_version" TEXT NOT NULL DEFAULT '2014',
    "srd_version" TEXT,
    "ruleset_note" TEXT,
    "current_session_id" TEXT,
    "current_location_id" TEXT,
    "current_game_time" TEXT,
    "dm_notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "archived_at" DATETIME,
    "deleted_at" DATETIME
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "session_index" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'planned',
    "started_at" DATETIME,
    "ended_at" DATETIME,
    "current_location_id" TEXT,
    "summary" TEXT,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "archived_at" DATETIME,
    "deleted_at" DATETIME,
    CONSTRAINT "sessions_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "characters" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "ruleset_id" TEXT NOT NULL DEFAULT 'DND_5E_2014_BASE',
    "source_type" TEXT NOT NULL DEFAULT 'manual',
    "source_reference" TEXT,
    "name" TEXT NOT NULL,
    "player_name" TEXT,
    "race_or_species" TEXT,
    "class_name" TEXT,
    "subclass_name" TEXT,
    "level" INTEGER NOT NULL DEFAULT 1,
    "background" TEXT,
    "alignment" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "inventory_text" TEXT,
    "spells_text" TEXT,
    "feature_notes" TEXT,
    "manual_override_note" TEXT,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "archived_at" DATETIME,
    "deleted_at" DATETIME,
    CONSTRAINT "characters_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_stats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "character_id" TEXT NOT NULL,
    "str_score" INTEGER NOT NULL DEFAULT 10,
    "dex_score" INTEGER NOT NULL DEFAULT 10,
    "con_score" INTEGER NOT NULL DEFAULT 10,
    "int_score" INTEGER NOT NULL DEFAULT 10,
    "wis_score" INTEGER NOT NULL DEFAULT 10,
    "cha_score" INTEGER NOT NULL DEFAULT 10,
    "str_mod" INTEGER NOT NULL,
    "dex_mod" INTEGER NOT NULL,
    "con_mod" INTEGER NOT NULL,
    "int_mod" INTEGER NOT NULL,
    "wis_mod" INTEGER NOT NULL,
    "cha_mod" INTEGER NOT NULL,
    "proficiency_bonus" INTEGER NOT NULL DEFAULT 2,
    "armor_class" INTEGER NOT NULL DEFAULT 10,
    "initiative_mod" INTEGER NOT NULL DEFAULT 0,
    "speed" INTEGER NOT NULL DEFAULT 30,
    "max_hp" INTEGER NOT NULL DEFAULT 10,
    "current_hp" INTEGER NOT NULL DEFAULT 10,
    "temporary_hp" INTEGER NOT NULL DEFAULT 0,
    "hit_dice" TEXT,
    "is_dead" BOOLEAN NOT NULL DEFAULT false,
    "is_stable" BOOLEAN NOT NULL DEFAULT true,
    "conditions" TEXT,
    "spell_save_dc" INTEGER,
    "spell_attack_bonus" INTEGER,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "character_stats_character_id_fkey" FOREIGN KEY ("character_id") REFERENCES "characters" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "skill_proficiencies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "character_id" TEXT NOT NULL,
    "skill_key" TEXT NOT NULL,
    "ability_key" TEXT NOT NULL,
    "proficiency_state" TEXT,
    "proficient" BOOLEAN NOT NULL DEFAULT false,
    "expertise" BOOLEAN NOT NULL DEFAULT false,
    "half_proficiency" BOOLEAN NOT NULL DEFAULT false,
    "custom_bonus" INTEGER NOT NULL DEFAULT 0,
    "temporary_bonus" INTEGER NOT NULL DEFAULT 0,
    "bonus" INTEGER NOT NULL DEFAULT 0,
    "source_note" TEXT,
    CONSTRAINT "skill_proficiencies_character_id_fkey" FOREIGN KEY ("character_id") REFERENCES "characters" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "saving_throw_proficiencies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "character_id" TEXT NOT NULL,
    "ability_key" TEXT NOT NULL,
    "proficient" BOOLEAN NOT NULL DEFAULT false,
    "custom_bonus" INTEGER NOT NULL DEFAULT 0,
    "temporary_bonus" INTEGER NOT NULL DEFAULT 0,
    "bonus" INTEGER NOT NULL DEFAULT 0,
    "source_note" TEXT,
    CONSTRAINT "saving_throw_proficiencies_character_id_fkey" FOREIGN KEY ("character_id") REFERENCES "characters" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dice_rolls" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "session_id" TEXT,
    "combat_id" TEXT,
    "combat_participant_id" TEXT,
    "parent_roll_id" TEXT,
    "dice_expression" TEXT NOT NULL,
    "roll_type" TEXT NOT NULL,
    "advantage_state" TEXT NOT NULL DEFAULT 'normal',
    "raw_rolls" TEXT NOT NULL,
    "selected_roll" INTEGER,
    "dropped_rolls" TEXT,
    "modifier_breakdown" TEXT,
    "total" INTEGER NOT NULL,
    "ability_key" TEXT,
    "skill_key" TEXT,
    "saving_throw_ability" TEXT,
    "damage_type" TEXT,
    "is_critical" BOOLEAN NOT NULL DEFAULT false,
    "actor_type" TEXT,
    "actor_id" TEXT,
    "target_type" TEXT,
    "target_id" TEXT,
    "dc" INTEGER,
    "target_ac" INTEGER,
    "reason" TEXT,
    "dm_ruling_result" TEXT,
    "dm_ruling_note" TEXT,
    "dm_ruling_by" TEXT,
    "dm_ruling_at" DATETIME,
    "campaign_log_id" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "dice_rolls_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "campaign_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "session_id" TEXT,
    "log_type" TEXT NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "related_type" TEXT,
    "related_id" TEXT,
    "object_snapshot" TEXT,
    "visibility" TEXT NOT NULL DEFAULT 'dm_only',
    "event_time" DATETIME,
    "revision_history" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "campaign_logs_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ai_drafts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "session_id" TEXT,
    "draft_type" TEXT NOT NULL,
    "draft_status" TEXT NOT NULL DEFAULT 'draft',
    "input_prompt" TEXT,
    "context_snapshot" TEXT,
    "generated_content" TEXT,
    "edited_content" TEXT,
    "confirmed_content" TEXT,
    "raw_output" TEXT,
    "validated_output" TEXT,
    "validation_error" TEXT,
    "target_module" TEXT,
    "target_type" TEXT,
    "target_id" TEXT,
    "related_log_ids" TEXT,
    "source_rule_entry_ids" TEXT,
    "verification_status" TEXT,
    "rejection_reason" TEXT,
    "confirmed_by" TEXT,
    "dm_secret_flag" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "confirmed_at" DATETIME,
    "rejected_at" DATETIME,
    "archived_at" DATETIME,
    CONSTRAINT "ai_drafts_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "backups" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT,
    "backup_type" TEXT NOT NULL DEFAULT 'manual',
    "db_path" TEXT NOT NULL,
    "file_path" TEXT NOT NULL,
    "checksum" TEXT,
    "checksum_algorithm" TEXT DEFAULT 'sha256',
    "file_size_bytes" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "reason" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" DATETIME,
    CONSTRAINT "backups_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "npcs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "npc_type" TEXT,
    "identity" TEXT,
    "location_id" TEXT,
    "attitude" TEXT NOT NULL DEFAULT 'unknown',
    "alive_status" TEXT NOT NULL DEFAULT 'alive',
    "player_known_info" TEXT,
    "dm_secret" TEXT,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "archived_at" DATETIME,
    "deleted_at" DATETIME,
    CONSTRAINT "npcs_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "locations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location_type" TEXT,
    "parent_location_id" TEXT,
    "description" TEXT,
    "current_status" TEXT NOT NULL DEFAULT 'normal',
    "danger_level" TEXT,
    "is_known_to_players" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "archived_at" DATETIME,
    "deleted_at" DATETIME,
    CONSTRAINT "locations_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "locations_parent_location_id_fkey" FOREIGN KEY ("parent_location_id") REFERENCES "locations" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "quests" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "quest_status" TEXT NOT NULL DEFAULT 'not_started',
    "objective_text" TEXT,
    "giver_npc_id" TEXT,
    "location_id" TEXT,
    "reward_text" TEXT,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "archived_at" DATETIME,
    "deleted_at" DATETIME,
    CONSTRAINT "quests_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "combats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "session_id" TEXT,
    "title" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "current_round" INTEGER NOT NULL DEFAULT 1,
    "current_turn_index" INTEGER NOT NULL DEFAULT 0,
    "started_at" DATETIME,
    "ended_at" DATETIME,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "combats_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "combat_participants" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "combat_id" TEXT NOT NULL,
    "participant_type" TEXT NOT NULL,
    "character_id" TEXT,
    "npc_id" TEXT,
    "encounter_creature_id" TEXT,
    "display_name" TEXT NOT NULL,
    "initiative_total" INTEGER,
    "initiative_bonus" INTEGER NOT NULL DEFAULT 0,
    "armor_class" INTEGER NOT NULL DEFAULT 10,
    "max_hp" INTEGER NOT NULL DEFAULT 10,
    "current_hp" INTEGER NOT NULL DEFAULT 10,
    "temporary_hp" INTEGER NOT NULL DEFAULT 0,
    "is_dead" BOOLEAN NOT NULL DEFAULT false,
    "is_defeated" BOOLEAN NOT NULL DEFAULT false,
    "conditions" TEXT,
    "turn_order" INTEGER,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "combat_participants_combat_id_fkey" FOREIGN KEY ("combat_id") REFERENCES "combats" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "encounter_creatures" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "session_id" TEXT,
    "name" TEXT NOT NULL,
    "armor_class" INTEGER NOT NULL DEFAULT 10,
    "max_hp" INTEGER NOT NULL DEFAULT 10,
    "current_hp" INTEGER NOT NULL DEFAULT 10,
    "temporary_hp" INTEGER NOT NULL DEFAULT 0,
    "attack_bonus" INTEGER,
    "damage_expression" TEXT,
    "damage_type" TEXT,
    "condition_notes" TEXT,
    "source_note" TEXT,
    "faction" TEXT,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "archived_at" DATETIME,
    "deleted_at" DATETIME,
    CONSTRAINT "encounter_creatures_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "rule_entries" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT,
    "ruleset_id" TEXT,
    "title" TEXT NOT NULL,
    "category" TEXT,
    "content_summary" TEXT,
    "content" TEXT NOT NULL,
    "source_type" TEXT NOT NULL DEFAULT 'homebrew',
    "source_reference" TEXT,
    "verified_status" TEXT NOT NULL DEFAULT 'unverified',
    "requires_dm_judgment" BOOLEAN NOT NULL DEFAULT false,
    "tags" TEXT,
    "created_from" TEXT,
    "created_by" TEXT,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "archived_at" DATETIME,
    "deleted_at" DATETIME,
    CONSTRAINT "rule_entries_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "state_change_candidates" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "session_id" TEXT,
    "source_draft_id" TEXT,
    "source_log_id" TEXT,
    "target_type" TEXT NOT NULL,
    "target_id" TEXT,
    "change_type" TEXT,
    "old_value_snapshot" TEXT,
    "new_value_candidate" TEXT,
    "final_value" TEXT,
    "suggested_patch" TEXT,
    "reason" TEXT,
    "rule_entry_id" TEXT,
    "confidence_note" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "confirmed_by" TEXT,
    "reviewed_notes" TEXT,
    "confirmed_at" DATETIME,
    "applied_at" DATETIME,
    "rejected_at" DATETIME,
    "rejected_reason" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "state_change_candidates_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "rewards" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaign_id" TEXT NOT NULL,
    "session_id" TEXT,
    "quest_id" TEXT,
    "reward_type" TEXT NOT NULL DEFAULT 'other',
    "reward_amount" TEXT,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "granted_to" TEXT,
    "notes" TEXT,
    "schema_version" TEXT NOT NULL DEFAULT '0.1.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "rewards_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "campaigns_status_updated_at_idx" ON "campaigns"("status", "updated_at");

-- CreateIndex
CREATE INDEX "campaigns_ruleset_id_idx" ON "campaigns"("ruleset_id");

-- CreateIndex
CREATE INDEX "campaigns_deleted_at_archived_at_idx" ON "campaigns"("deleted_at", "archived_at");

-- CreateIndex
CREATE INDEX "sessions_campaign_id_status_session_index_idx" ON "sessions"("campaign_id", "status", "session_index");

-- CreateIndex
CREATE INDEX "sessions_started_at_ended_at_idx" ON "sessions"("started_at", "ended_at");

-- CreateIndex
CREATE INDEX "characters_campaign_id_name_status_idx" ON "characters"("campaign_id", "name", "status");

-- CreateIndex
CREATE INDEX "characters_class_name_level_idx" ON "characters"("class_name", "level");

-- CreateIndex
CREATE INDEX "characters_deleted_at_archived_at_idx" ON "characters"("deleted_at", "archived_at");

-- CreateIndex
CREATE UNIQUE INDEX "character_stats_character_id_key" ON "character_stats"("character_id");

-- CreateIndex
CREATE INDEX "character_stats_campaign_id_character_id_idx" ON "character_stats"("campaign_id", "character_id");

-- CreateIndex
CREATE INDEX "character_stats_current_hp_is_dead_is_stable_idx" ON "character_stats"("current_hp", "is_dead", "is_stable");

-- CreateIndex
CREATE INDEX "skill_proficiencies_campaign_id_character_id_skill_key_idx" ON "skill_proficiencies"("campaign_id", "character_id", "skill_key");

-- CreateIndex
CREATE INDEX "skill_proficiencies_ability_key_idx" ON "skill_proficiencies"("ability_key");

-- CreateIndex
CREATE INDEX "saving_throw_proficiencies_campaign_id_character_id_ability_key_idx" ON "saving_throw_proficiencies"("campaign_id", "character_id", "ability_key");

-- CreateIndex
CREATE INDEX "dice_rolls_campaign_id_session_id_roll_type_idx" ON "dice_rolls"("campaign_id", "session_id", "roll_type");

-- CreateIndex
CREATE INDEX "dice_rolls_actor_type_actor_id_idx" ON "dice_rolls"("actor_type", "actor_id");

-- CreateIndex
CREATE INDEX "dice_rolls_combat_id_parent_roll_id_idx" ON "dice_rolls"("combat_id", "parent_roll_id");

-- CreateIndex
CREATE INDEX "dice_rolls_created_at_idx" ON "dice_rolls"("created_at");

-- CreateIndex
CREATE INDEX "campaign_logs_campaign_id_session_id_log_type_idx" ON "campaign_logs"("campaign_id", "session_id", "log_type");

-- CreateIndex
CREATE INDEX "campaign_logs_related_type_related_id_idx" ON "campaign_logs"("related_type", "related_id");

-- CreateIndex
CREATE INDEX "campaign_logs_event_time_created_at_idx" ON "campaign_logs"("event_time", "created_at");

-- CreateIndex
CREATE INDEX "ai_drafts_campaign_id_session_id_draft_type_draft_status_idx" ON "ai_drafts"("campaign_id", "session_id", "draft_type", "draft_status");

-- CreateIndex
CREATE INDEX "ai_drafts_target_type_target_id_idx" ON "ai_drafts"("target_type", "target_id");

-- CreateIndex
CREATE INDEX "ai_drafts_created_at_idx" ON "ai_drafts"("created_at");

-- CreateIndex
CREATE INDEX "backups_backup_type_created_at_idx" ON "backups"("backup_type", "created_at");

-- CreateIndex
CREATE INDEX "backups_status_idx" ON "backups"("status");

-- CreateIndex
CREATE INDEX "npcs_campaign_id_name_location_id_idx" ON "npcs"("campaign_id", "name", "location_id");

-- CreateIndex
CREATE INDEX "npcs_attitude_alive_status_idx" ON "npcs"("attitude", "alive_status");

-- CreateIndex
CREATE INDEX "npcs_deleted_at_archived_at_idx" ON "npcs"("deleted_at", "archived_at");

-- CreateIndex
CREATE INDEX "locations_campaign_id_name_parent_location_id_idx" ON "locations"("campaign_id", "name", "parent_location_id");

-- CreateIndex
CREATE INDEX "locations_location_type_idx" ON "locations"("location_type");

-- CreateIndex
CREATE INDEX "locations_deleted_at_archived_at_idx" ON "locations"("deleted_at", "archived_at");

-- CreateIndex
CREATE INDEX "quests_campaign_id_quest_status_idx" ON "quests"("campaign_id", "quest_status");

-- CreateIndex
CREATE INDEX "quests_giver_npc_id_location_id_idx" ON "quests"("giver_npc_id", "location_id");

-- CreateIndex
CREATE INDEX "quests_deleted_at_archived_at_idx" ON "quests"("deleted_at", "archived_at");

-- CreateIndex
CREATE INDEX "combats_campaign_id_session_id_status_idx" ON "combats"("campaign_id", "session_id", "status");

-- CreateIndex
CREATE INDEX "combats_started_at_ended_at_idx" ON "combats"("started_at", "ended_at");

-- CreateIndex
CREATE INDEX "combat_participants_combat_id_participant_type_idx" ON "combat_participants"("combat_id", "participant_type");

-- CreateIndex
CREATE INDEX "combat_participants_character_id_npc_id_encounter_creature_id_idx" ON "combat_participants"("character_id", "npc_id", "encounter_creature_id");

-- CreateIndex
CREATE INDEX "combat_participants_initiative_total_idx" ON "combat_participants"("initiative_total");

-- CreateIndex
CREATE INDEX "encounter_creatures_campaign_id_session_id_name_faction_idx" ON "encounter_creatures"("campaign_id", "session_id", "name", "faction");

-- CreateIndex
CREATE INDEX "encounter_creatures_deleted_at_archived_at_idx" ON "encounter_creatures"("deleted_at", "archived_at");

-- CreateIndex
CREATE INDEX "rule_entries_campaign_id_ruleset_id_title_idx" ON "rule_entries"("campaign_id", "ruleset_id", "title");

-- CreateIndex
CREATE INDEX "rule_entries_category_source_type_verified_status_idx" ON "rule_entries"("category", "source_type", "verified_status");

-- CreateIndex
CREATE INDEX "rule_entries_archived_at_idx" ON "rule_entries"("archived_at");

-- CreateIndex
CREATE INDEX "state_change_candidates_campaign_id_status_target_type_target_id_idx" ON "state_change_candidates"("campaign_id", "status", "target_type", "target_id");

-- CreateIndex
CREATE INDEX "state_change_candidates_source_draft_id_source_log_id_idx" ON "state_change_candidates"("source_draft_id", "source_log_id");

-- CreateIndex
CREATE INDEX "state_change_candidates_created_at_idx" ON "state_change_candidates"("created_at");

-- CreateIndex
CREATE INDEX "rewards_campaign_id_session_id_quest_id_idx" ON "rewards"("campaign_id", "session_id", "quest_id");

-- CreateIndex
CREATE INDEX "rewards_reward_type_status_idx" ON "rewards"("reward_type", "status");
