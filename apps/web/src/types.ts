// API response types (mirrors server/src/lib/response.ts)
export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
}

export interface ApiListResponse<T> {
  ok: true;
  data: T[];
  meta: { total: number; page: number; pageSize: number };
}

export interface ApiErrorResponse {
  ok: false;
  error: { code: string; message: string };
}

type ApiResponse<T> = ApiSuccessResponse<T> | ApiListResponse<T> | ApiErrorResponse;

export type Campaign = {
  id: string;
  name: string;
  description: string | null;
  status: 'active' | 'archived' | 'deleted';
  ruleset_id: string;
  dm_notes: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
  deleted_at: string | null;
};

export type Session = {
  id: string;
  campaign_id: string;
  title: string;
  session_index: number;
  status: 'planned' | 'active' | 'ended';
  started_at: string | null;
  ended_at: string | null;
  summary: string | null;
  notes: string | null;
  created_at: string;
};

export type CharacterStats = {
  id: string;
  character_id: string;
  str_score: number;
  dex_score: number;
  con_score: number;
  int_score: number;
  wis_score: number;
  cha_score: number;
  str_mod: number;
  dex_mod: number;
  con_mod: number;
  int_mod: number;
  wis_mod: number;
  cha_mod: number;
  proficiency_bonus: number;
  armor_class: number;
  initiative_mod: number;
  speed: number;
  max_hp: number;
  current_hp: number;
  temporary_hp: number;
  hit_dice: string | null;
  is_dead: boolean;
  is_stable: boolean;
  conditions: string | null;
  spell_save_dc: number | null;
  spell_attack_bonus: number | null;
};

export type Character = {
  id: string;
  campaign_id: string;
  name: string;
  player_name: string | null;
  race_or_species: string | null;
  class_name: string | null;
  subclass_name: string | null;
  level: number;
  background: string | null;
  alignment: string | null;
  status: string;
  inventory_text: string | null;
  spells_text: string | null;
  feature_notes: string | null;
  notes: string | null;
  created_at: string;
  stats: CharacterStats | null;
};

export type NPC = {
  id: string;
  campaign_id: string;
  name: string;
  npc_type: string | null;
  identity: string | null;
  location_id: string | null;
  attitude: string | null;
  alive_status: string | null;
  player_known_info: string | null;
  dm_secret: string | null;
  notes: string | null;
  created_at: string;
};

export type Location = {
  id: string;
  campaign_id: string;
  name: string;
  location_type: string | null;
  parent_location_id: string | null;
  description: string | null;
  current_status: string | null;
  danger_level: string | null;
  is_known_to_players: boolean;
  notes: string | null;
  created_at: string;
};

export type Quest = {
  id: string;
  campaign_id: string;
  title: string;
  quest_status: string | null;
  objective_text: string | null;
  giver_npc_id: string | null;
  location_id: string | null;
  reward_text: string | null;
  notes: string | null;
  created_at: string;
};

export type DiceRoll = {
  id: string;
  campaign_id: string;
  session_id: string | null;
  dice_expression: string;
  roll_type: string;
  advantage_state: string;
  raw_rolls: string;
  selected_roll: number;
  dropped_rolls: string | null;
  modifier_breakdown: string;
  total: number;
  ability_key: string | null;
  skill_key: string | null;
  saving_throw_ability: string | null;
  damage_type: string | null;
  is_critical: boolean;
  parent_roll_id: string | null;
  actor_type: string | null;
  actor_id: string | null;
  target_type: string | null;
  target_id: string | null;
  dc: number | null;
  target_ac: number | null;
  reason: string | null;
  created_at: string;
};

export type CampaignLog = {
  id: string;
  campaign_id: string;
  session_id: string | null;
  log_type: string;
  title: string | null;
  content: string;
  related_type: string | null;
  related_id: string | null;
  object_snapshot: string | null;
  visibility: string;
  revision_history: string | null;
  event_time: string | null;
  created_at: string;
  updated_at: string;
};

export type AiDraft = {
  id: string;
  campaign_id: string;
  session_id: string | null;
  draft_type: string;
  draft_status: string;
  input_prompt: string | null;
  context_snapshot: string | null;
  generated_content: string | null;
  edited_content: string | null;
  confirmed_content: string | null;
  raw_output: string | null;
  validated_output: string | null;
  target_module: string | null;
  target_type: string | null;
  target_id: string | null;
  rejection_reason: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  confirmed_at: string | null;
  rejected_at: string | null;
  archived_at: string | null;
};

export type RuleEntry = {
  id: string;
  campaign_id: string | null;
  title: string;
  category: string | null;
  content_summary: string | null;
  content: string;
  source_type: string;
  tags: string | null;
};

export type RuleQueryResult = {
  matched: boolean;
  message: string;
  entries: RuleEntry[];
};

export type Backup = {
  id: string;
  campaign_id: string | null;
  backup_type: string;
  db_path: string;
  file_path: string;
  checksum: string | null;
  checksum_algorithm: string | null;
  file_size_bytes: number | null;
  status: string;
  reason: string | null;
  schema_version: string;
  created_at: string;
  completed_at: string | null;
};
