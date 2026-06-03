import { useState, useEffect, useCallback } from 'react';
import type { Campaign, AiDraft, RuleQueryResult } from '../types';
import { api } from '../api';

interface Props {
  campaign: Campaign;
  onBack: () => void;
}

const DRAFT_TYPE_LABELS: Record<string, string> = {
  npc: 'NPC',
  location: '地点',
  quest_hook: '任务线索',
  session_summary: 'Session 总结',
  state_change_candidate: '状态变更候选',
  rule_explanation: '规则解释',
  log_rewrite: '日志重写',
  next_session_prep: '下节准备',
  custom: '自定义',
};

const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-gray-600',
  pending: 'bg-yellow-600',
  confirmed: 'bg-green-600',
  rejected: 'bg-red-600',
  archived: 'bg-blue-600',
};

export function RulesAiDraftsPage({ campaign, onBack }: Props) {
  // AI Drafts state
  const [drafts, setDrafts] = useState<AiDraft[]>([]);
  const [selectedDraft, setSelectedDraft] = useState<AiDraft | null>(null);
  const [showCreateMock, setShowCreateMock] = useState(false);
  const [mockType, setMockType] = useState('custom');
  const [mockPrompt, setMockPrompt] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState<string | null>(null);

  // Rule Entry query state
  const [queryKeyword, setQueryKeyword] = useState('');
  const [queryResult, setQueryResult] = useState<RuleQueryResult | null>(null);
  const [querying, setQuerying] = useState(false);

  const loadDrafts = useCallback(() => {
    api.listAiDrafts(campaign.id).then(setDrafts).catch(console.error);
  }, [campaign.id]);

  useEffect(loadDrafts, [loadDrafts]);

  const handleCreateMock = async () => {
    const data: Record<string, unknown> = { draft_type: mockType };
    if (mockPrompt.trim()) data.input_prompt = mockPrompt;
    await api.createMockAiDraft(campaign.id, data);
    setShowCreateMock(false);
    setMockType('custom');
    setMockPrompt('');
    loadDrafts();
  };

  const handleConfirm = async (id: string) => {
    await api.confirmAiDraft(id);
    loadDrafts();
  };

  const handleReject = async (id: string) => {
    await api.rejectAiDraft(id, rejectReason);
    setShowReject(null);
    setRejectReason('');
    loadDrafts();
  };

  const handleArchive = async (id: string) => {
    await api.archiveAiDraft(id);
    loadDrafts();
  };

  const handleEdit = async (id: string) => {
    await api.updateAiDraft(id, { edited_content: editContent });
    setEditingId(null);
    setEditContent('');
    loadDrafts();
  };

  const handleQuery = async () => {
    if (!queryKeyword.trim()) return;
    setQuerying(true);
    try {
      const result = await api.queryRuleEntries(queryKeyword.trim(), campaign.id);
      setQueryResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setQuerying(false);
    }
  };

  const getDraftSummary = (d: AiDraft) => {
    const typeLabel = DRAFT_TYPE_LABELS[d.draft_type] || d.draft_type;
    const preview = d.edited_content || d.generated_content || '(无内容)';
    return { typeLabel, preview: preview.slice(0, 80) + (preview.length > 80 ? '...' : '') };
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-200 mb-1">&larr; 返回面板</button>
            <h1 className="text-2xl font-bold">规则与 AI 草稿</h1>
            <p className="text-sm text-gray-400">{campaign.name}</p>
          </div>
        </div>

        {/* ========== Rule Entry Query ========== */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-4">
          <h2 className="text-lg font-semibold mb-3">规则查询</h2>
          <div className="flex gap-2 mb-3">
            <input
              className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-1.5 text-sm"
              placeholder="输入关键词搜索规则..."
              value={queryKeyword}
              onChange={(e) => setQueryKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
            />
            <button onClick={handleQuery} disabled={querying} className="bg-indigo-700 hover:bg-indigo-600 px-3 py-1.5 rounded text-sm disabled:opacity-50">
              {querying ? '查询中...' : '查询'}
            </button>
          </div>

          {queryResult && (
            <div className={`rounded p-3 text-sm ${queryResult.matched ? 'bg-gray-900' : 'bg-yellow-900/30 border border-yellow-700'}`}>
              <p className="mb-2">{queryResult.message}</p>
              {queryResult.matched && queryResult.entries.length > 0 && (
                <div className="space-y-2">
                  {queryResult.entries.map((e) => (
                    <div key={e.id} className="bg-gray-900 rounded p-2 border border-gray-700">
                      <p className="font-medium text-sm">{e.title}</p>
                      {e.content_summary && <p className="text-xs text-gray-400 mt-1">{e.content_summary}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ========== AI Drafts ========== */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">AI 草稿</h2>
            <button onClick={() => setShowCreateMock(true)} className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded text-xs">+ 创建 Mock 草稿</button>
          </div>
          <p className="text-xs text-gray-500 mb-3">确认草稿只改变 AI Draft 状态，不会自动写入 NPC、地点、任务或规则条目。</p>

          {/* Create Mock */}
          {showCreateMock && (
            <div className="bg-gray-900 rounded p-3 mb-3 space-y-2">
              <div>
                <label className="text-xs text-gray-400 mr-2">草稿类型</label>
                <select
                  className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm"
                  value={mockType}
                  onChange={(e) => setMockType(e.target.value)}
                >
                  {Object.entries(DRAFT_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <input
                  className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm"
                  placeholder="输入提示 (可选)"
                  value={mockPrompt}
                  onChange={(e) => setMockPrompt(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <button onClick={handleCreateMock} className="bg-green-700 hover:bg-green-600 px-3 py-1 rounded text-xs">创建</button>
                <button onClick={() => setShowCreateMock(false)} className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded text-xs">取消</button>
              </div>
            </div>
          )}

          {/* Draft List */}
          {drafts.length === 0 ? (
            <p className="text-gray-500 text-sm">暂无 AI 草稿</p>
          ) : (
            <div className="space-y-2">
              {drafts.map((d) => {
                const { typeLabel, preview } = getDraftSummary(d);
                const isEditing = editingId === d.id;
                return (
                  <div key={d.id} className="bg-gray-900 rounded p-3 border border-gray-700">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">{typeLabel}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded ${STATUS_STYLES[d.draft_status] || 'bg-gray-600'}`}>
                            {d.draft_status}
                          </span>
                          {d.input_prompt && <span className="text-xs text-gray-500">提示: {d.input_prompt}</span>}
                        </div>
                        {isEditing ? (
                          <div className="space-y-2 mt-2">
                            <textarea
                              className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs font-mono"
                              rows={3}
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                            />
                            <div className="flex gap-2">
                              <button onClick={() => handleEdit(d.id)} className="bg-green-700 hover:bg-green-600 px-2 py-0.5 rounded text-xs">保存</button>
                              <button onClick={() => setEditingId(null)} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">取消</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-xs text-gray-300 mt-1">{preview}</p>
                            {d.rejection_reason && <p className="text-xs text-red-400 mt-1">拒绝原因: {d.rejection_reason}</p>}
                            {d.notes && <p className="text-xs text-gray-500 mt-1">备注: {d.notes}</p>}
                          </>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-1 ml-2 shrink-0">
                        {(d.draft_status === 'draft' || d.draft_status === 'pending') && (
                          <>
                            <button onClick={() => { setEditingId(d.id); setEditContent(d.edited_content || d.generated_content || ''); }} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">编辑</button>
                            <button onClick={() => handleConfirm(d.id)} className="bg-green-700 hover:bg-green-600 px-2 py-0.5 rounded text-xs">确认草稿</button>
                            <button onClick={() => setShowReject(d.id)} className="bg-red-700 hover:bg-red-600 px-2 py-0.5 rounded text-xs">拒绝</button>
                          </>
                        )}
                        {d.draft_status !== 'archived' && d.draft_status !== 'archived' && (
                          <button onClick={() => handleArchive(d.id)} className="bg-blue-700 hover:bg-blue-600 px-2 py-0.5 rounded text-xs">归档</button>
                        )}
                      </div>
                    </div>

                    {/* Reject reason input */}
                    {showReject === d.id && (
                      <div className="flex gap-2 mt-2">
                        <input
                          className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs"
                          placeholder="拒绝原因 (可选)"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          autoFocus
                        />
                        <button onClick={() => handleReject(d.id)} className="bg-red-700 hover:bg-red-600 px-2 py-0.5 rounded text-xs">确认拒绝</button>
                        <button onClick={() => { setShowReject(null); setRejectReason(''); }} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">取消</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
