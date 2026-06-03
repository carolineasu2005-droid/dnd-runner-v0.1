import type {
  ApiSuccessResponse, ApiListResponse,
  Campaign, Session, Character, NPC, Location, Quest, DiceRoll, CampaignLog,
  AiDraft, RuleEntry, RuleQueryResult, Backup,
} from './types';

type ApiResponse<T> = ApiSuccessResponse<T> | ApiListResponse<T> | { ok: false; error: { code: string; message: string } };

const BASE = '';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const { body, ...rest } = options || {};
  const headers: Record<string, string> = { ...(options?.headers as Record<string, string> || {}) };
  if (body !== undefined) {
    headers['content-type'] = 'application/json';
  }
  const res = await fetch(BASE + url, {
    ...rest,
    headers,
    ...(body !== undefined ? { body } : {}),
  });
  const json = await res.json() as ApiResponse<T>;
  if (!json.ok) {
    throw new Error((json as { error: { message: string } }).error?.message || 'API error');
  }
  if ('meta' in json) {
    return (json as ApiListResponse<T>).data as unknown as T;
  }
  return (json as ApiSuccessResponse<T>).data;
}

// Campaign
export const api = {
  // Campaigns
  listCampaigns: (page = 1) =>
    request<Campaign[]>(`/api/v1/campaigns?page=${page}`),

  getCampaign: (id: string) =>
    request<Campaign>(`/api/v1/campaigns/${id}`),

  createCampaign: (data: { name: string; description?: string }) =>
    request<Campaign>('/api/v1/campaigns', { method: 'POST', body: JSON.stringify(data) }),

  updateCampaign: (id: string, data: Partial<Campaign>) =>
    request<Campaign>(`/api/v1/campaigns/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  archiveCampaign: (id: string) =>
    request<Campaign>(`/api/v1/campaigns/${id}/archive`, { method: 'POST' }),

  restoreCampaign: (id: string) =>
    request<Campaign>(`/api/v1/campaigns/${id}/restore`, { method: 'POST' }),

  softDeleteCampaign: (id: string) =>
    request<Campaign>(`/api/v1/campaigns/${id}/soft-delete`, { method: 'POST' }),

  // Sessions
  listSessions: (campaignId: string) =>
    request<Session[]>(`/api/v1/campaigns/${campaignId}/sessions`),

  createSession: (campaignId: string, data: { title: string; session_index: number }) =>
    request<Session>(`/api/v1/campaigns/${campaignId}/sessions`, { method: 'POST', body: JSON.stringify(data) }),

  updateSession: (id: string, data: Partial<Session>) =>
    request<Session>(`/api/v1/sessions/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  startSession: (id: string) =>
    request<Session>(`/api/v1/sessions/${id}/start`, { method: 'POST' }),

  endSession: (id: string) =>
    request<Session>(`/api/v1/sessions/${id}/end`, { method: 'POST' }),

  // Characters
  listCharacters: (campaignId: string) =>
    request<Character[]>(`/api/v1/campaigns/${campaignId}/characters`),

  getCharacter: (id: string) =>
    request<Character>(`/api/v1/characters/${id}`),

  createCharacter: (campaignId: string, data: { name: string; class_name?: string; level?: number; race_or_species?: string }) =>
    request<Character>(`/api/v1/campaigns/${campaignId}/characters`, { method: 'POST', body: JSON.stringify(data) }),

  updateCharacter: (id: string, data: Partial<Character>) =>
    request<Character>(`/api/v1/characters/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  updateCharacterStats: (id: string, data: Record<string, number | boolean | string | null>) =>
    request<Character>(`/api/v1/characters/${id}/stats`, { method: 'PATCH', body: JSON.stringify(data) }),

  softDeleteCharacter: (id: string) =>
    request<Character>(`/api/v1/characters/${id}/soft-delete`, { method: 'POST' }),

  // NPCs
  listNpcs: (campaignId: string) =>
    request<NPC[]>(`/api/v1/campaigns/${campaignId}/npcs`),

  createNpc: (campaignId: string, data: { name: string; npc_type?: string; attitude?: string }) =>
    request<NPC>(`/api/v1/campaigns/${campaignId}/npcs`, { method: 'POST', body: JSON.stringify(data) }),

  updateNpc: (id: string, data: Partial<NPC>) =>
    request<NPC>(`/api/v1/npcs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  softDeleteNpc: (id: string) =>
    request<NPC>(`/api/v1/npcs/${id}/soft-delete`, { method: 'POST' }),

  // Locations
  listLocations: (campaignId: string) =>
    request<Location[]>(`/api/v1/campaigns/${campaignId}/locations`),

  createLocation: (campaignId: string, data: { name: string; location_type?: string; description?: string }) =>
    request<Location>(`/api/v1/campaigns/${campaignId}/locations`, { method: 'POST', body: JSON.stringify(data) }),

  updateLocation: (id: string, data: Partial<Location>) =>
    request<Location>(`/api/v1/locations/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  softDeleteLocation: (id: string) =>
    request<Location>(`/api/v1/locations/${id}/soft-delete`, { method: 'POST' }),

  // Quests
  listQuests: (campaignId: string) =>
    request<Quest[]>(`/api/v1/campaigns/${campaignId}/quests`),

  createQuest: (campaignId: string, data: { title: string; objective_text?: string }) =>
    request<Quest>(`/api/v1/campaigns/${campaignId}/quests`, { method: 'POST', body: JSON.stringify(data) }),

  updateQuest: (id: string, data: Partial<Quest>) =>
    request<Quest>(`/api/v1/quests/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  softDeleteQuest: (id: string) =>
    request<Quest>(`/api/v1/quests/${id}/soft-delete`, { method: 'POST' }),

  // Dice Rolls
  rollDice: (campaignId: string, data: Record<string, unknown>) =>
    request<DiceRoll>(`/api/v1/campaigns/${campaignId}/dice-rolls`, { method: 'POST', body: JSON.stringify(data) }),

  listDiceRolls: (campaignId: string) =>
    request<DiceRoll[]>(`/api/v1/campaigns/${campaignId}/dice-rolls`),

  // Campaign Logs
  listCampaignLogs: (campaignId: string) =>
    request<CampaignLog[]>(`/api/v1/campaigns/${campaignId}/campaign-logs`),

  createCampaignLog: (campaignId: string, data: Record<string, unknown>) =>
    request<CampaignLog>(`/api/v1/campaigns/${campaignId}/campaign-logs`, { method: 'POST', body: JSON.stringify(data) }),

  updateCampaignLog: (id: string, data: Record<string, unknown>) =>
    request<CampaignLog>(`/api/v1/campaign-logs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  // AI Drafts
  listAiDrafts: (campaignId: string) =>
    request<AiDraft[]>(`/api/v1/campaigns/${campaignId}/ai-drafts`),

  createMockAiDraft: (campaignId: string, data: Record<string, unknown>) =>
    request<AiDraft>(`/api/v1/campaigns/${campaignId}/ai-drafts/mock`, { method: 'POST', body: JSON.stringify(data) }),

  getAiDraft: (id: string) =>
    request<AiDraft>(`/api/v1/ai-drafts/${id}`),

  updateAiDraft: (id: string, data: Record<string, unknown>) =>
    request<AiDraft>(`/api/v1/ai-drafts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  confirmAiDraft: (id: string) =>
    request<AiDraft>(`/api/v1/ai-drafts/${id}/confirm`, { method: 'POST' }),

  rejectAiDraft: (id: string, reason?: string) =>
    request<AiDraft>(`/api/v1/ai-drafts/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }),

  archiveAiDraft: (id: string) =>
    request<AiDraft>(`/api/v1/ai-drafts/${id}/archive`, { method: 'POST' }),

  // Rule Entries
  queryRuleEntries: (keyword: string, campaignId?: string) => {
    const params = new URLSearchParams({ keyword });
    if (campaignId) params.set('campaignId', campaignId);
    return request<RuleQueryResult>(`/api/v1/rule-entries/query?${params}`);
  },

  listRuleEntries: (campaignId?: string) => {
    const url = campaignId ? `/api/v1/campaigns/${campaignId}/rule-entries` : '/api/v1/rule-entries';
    return request<RuleEntry[]>(url);
  },

  getRuleEntry: (id: string) =>
    request<RuleEntry>(`/api/v1/rule-entries/${id}`),

  // Export
  exportCampaignJson: (campaignId: string) =>
    request<{ filePath: string; fileName: string }>(`/api/v1/campaigns/${campaignId}/export-json`),

  listExports: () =>
    request<{ fileName: string; filePath: string; size: number; createdAt: string }[]>('/api/v1/exports'),

  // Backups
  createBackup: (campaignId?: string, reason?: string) =>
    request<Backup>('/api/v1/backups', { method: 'POST', body: JSON.stringify({ campaignId, reason }) }),

  listBackups: (page = 1) =>
    request<Backup[]>(`/api/v1/backups?page=${page}`),
};
