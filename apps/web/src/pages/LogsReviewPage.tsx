import { useState, useEffect, useCallback } from 'react';
import type { Campaign, CampaignLog } from '../types';
import { api } from '../api';
import { Modal } from '../components/Modal';

interface Props {
  campaign: Campaign;
  onBack: () => void;
}

const LOG_TYPE_LABELS: Record<string, string> = {
  manual: '手动',
  system: '系统',
  dice_roll: '投骰',
  dm_ruling: 'DM裁定',
  hp_change: 'HP变更',
  condition_change: '状态变更',
  npc_update: 'NPC更新',
  location_update: '地点更新',
  quest_update: '任务更新',
  combat_start: '战斗开始',
  combat_turn: '战斗回合',
  combat_end: '战斗结束',
  reward: '奖励',
};

const VISIBILITY_LABELS: Record<string, string> = {
  player_visible: '玩家可见',
  dm_only: '仅DM',
  private_note: '私人笔记',
};

export function LogsReviewPage({ campaign, onBack }: Props) {
  const [logs, setLogs] = useState<CampaignLog[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<CampaignLog | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [logType, setLogType] = useState('manual');
  const [visibility, setVisibility] = useState('dm_only');

  const loadLogs = useCallback(() => {
    api.listCampaignLogs(campaign.id).then(setLogs).catch(console.error);
  }, [campaign.id]);

  useEffect(loadLogs, [loadLogs]);

  const resetForm = () => { setTitle(''); setContent(''); setLogType('manual'); setVisibility('dm_only'); };

  const handleCreate = async () => {
    if (!content.trim()) return;
    await api.createCampaignLog(campaign.id, {
      title: title.trim() || undefined,
      content: content.trim(),
      log_type: logType,
      visibility,
    });
    resetForm();
    setShowCreate(false);
    loadLogs();
  };

  const handleEdit = (log: CampaignLog) => {
    setEditing(log);
    setTitle(log.title || '');
    setContent(log.content);
    setLogType(log.log_type);
    setVisibility(log.visibility);
  };

  const handleSaveEdit = async () => {
    if (!editing || !content.trim()) return;
    await api.updateCampaignLog(editing.id, {
      title: title.trim() || null,
      content: content.trim(),
      visibility,
    } as Record<string, unknown>);
    setEditing(null);
    resetForm();
    loadLogs();
  };

  const typeColor = (t: string) => {
    if (t === 'dice_roll') return 'text-orange-400';
    if (t === 'system') return 'text-blue-400';
    if (t === 'dm_ruling') return 'text-purple-400';
    if (t === 'manual') return 'text-green-400';
    return 'text-gray-400';
  };

  const visibilityBadge = (v: string) => {
    if (v === 'player_visible') return <span className="text-xs text-green-500 ml-2">可见</span>;
    if (v === 'dm_only') return <span className="text-xs text-yellow-500 ml-2">DM</span>;
    return <span className="text-xs text-gray-500 ml-2">笔记</span>;
  };

  const parseSnapshot = (snap: string | null) => {
    if (!snap) return null;
    try { return JSON.parse(snap) as Record<string, unknown>; } catch { return null; }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-200 mb-1">&larr; 返回 {campaign.name}</button>
            <h1 className="text-2xl font-bold">战役日志</h1>
          </div>
          <button onClick={() => { resetForm(); setShowCreate(true); }} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded text-sm">+ 创建日志</button>
        </div>

        {/* Create Modal */}
        <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="创建日志">
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="标题（可选）" value={title} onChange={e => setTitle(e.target.value)} autoFocus />
          <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="内容 *" value={content} onChange={e => setContent(e.target.value)} rows={4} />
          <div className="grid grid-cols-2 gap-2 mb-3">
            <select className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm" value={logType} onChange={e => setLogType(e.target.value)}>
              {Object.entries(LOG_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm" value={visibility} onChange={e => setVisibility(e.target.value)}>
              {Object.entries(VISIBILITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <button onClick={handleCreate} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">创建</button>
        </Modal>

        {/* Edit Modal */}
        <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="编辑日志">
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={title} onChange={e => setTitle(e.target.value)} placeholder="标题" />
          <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={content} onChange={e => setContent(e.target.value)} rows={4} />
          <div className="grid grid-cols-2 gap-2 mb-3">
            <select className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm" value={logType} onChange={e => setLogType(e.target.value)} disabled>
              {Object.entries(LOG_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm" value={visibility} onChange={e => setVisibility(e.target.value)}>
              {Object.entries(VISIBILITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <button onClick={handleSaveEdit} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">保存</button>
        </Modal>

        {/* Logs List */}
        {logs.length === 0 ? (
          <p className="text-gray-500">暂无日志</p>
        ) : (
          <div className="space-y-2">
            {logs.map((log) => {
              const snapshot = parseSnapshot(log.object_snapshot);
              return (
                <div key={log.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <span className={`text-xs font-medium ${typeColor(log.log_type)}`}>{LOG_TYPE_LABELS[log.log_type] || log.log_type}</span>
                      {log.title && <span className="text-sm font-medium ml-2">{log.title}</span>}
                      {visibilityBadge(log.visibility)}
                    </div>
                    {log.log_type === 'manual' && (
                      <button onClick={() => handleEdit(log)} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">编辑</button>
                    )}
                  </div>
                  <p className="text-sm text-gray-300 whitespace-pre-wrap">{log.content}</p>
                  {snapshot && log.log_type === 'dice_roll' && (
                    <div className="mt-2 bg-gray-900 rounded p-2 text-xs text-gray-400">
                      <span>{snapshot.dice_expression as string} → 总计: {snapshot.total as number}</span>
                    </div>
                  )}
                  <div className="flex gap-3 mt-1 text-xs text-gray-600">
                    <span>{new Date(log.event_time || log.created_at).toLocaleString()}</span>
                    {log.related_type && <span>{log.related_type}:{log.related_id?.slice(0, 8)}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
