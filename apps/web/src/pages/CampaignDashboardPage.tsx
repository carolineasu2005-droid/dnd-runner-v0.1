import { useState, useEffect } from 'react';
import type { Campaign, Session } from '../types';
import { api } from '../api';

interface Props {
  campaign: Campaign;
  onBack: () => void;
  onNavigate: (page: 'characters' | 'world' | 'dice' | 'logs') => void;
}

export function CampaignDashboardPage({ campaign, onBack, onNavigate }: Props) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');

  const loadSessions = () => {
    api.listSessions(campaign.id).then(setSessions).catch(console.error);
  };

  useEffect(loadSessions, [campaign.id]);

  const handleCreateSession = async () => {
    if (!title.trim()) return;
    const nextIndex = sessions.length > 0 ? Math.max(...sessions.map(s => s.session_index)) + 1 : 1;
    await api.createSession(campaign.id, { title: title.trim(), session_index: nextIndex });
    setTitle('');
    setShowCreate(false);
    loadSessions();
  };

  const handleStart = async (id: string) => {
    await api.startSession(id);
    loadSessions();
  };

  const handleEnd = async (id: string) => {
    await api.endSession(id);
    loadSessions();
  };

  const handleArchive = async () => {
    await api.archiveCampaign(campaign.id);
    onBack();
  };

  const handleRestore = async () => {
    await api.restoreCampaign(campaign.id);
    onBack();
  };

  const handleDelete = async () => {
    if (!confirm('确定软删除这个战役？')) return;
    await api.softDeleteCampaign(campaign.id);
    onBack();
  };

  const statusLabel = campaign.status === 'active' ? '进行中' : campaign.status === 'archived' ? '已归档' : '已删除';

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-200 mb-1">&larr; 返回列表</button>
            <h1 className="text-2xl font-bold">{campaign.name}</h1>
            {campaign.description && <p className="text-sm text-gray-400">{campaign.description}</p>}
            <p className="text-xs text-gray-500 mt-1">状态: {statusLabel}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button onClick={() => onNavigate('characters')} className="bg-indigo-700 hover:bg-indigo-600 px-3 py-1.5 rounded text-sm">角色管理</button>
          <button onClick={() => onNavigate('world')} className="bg-emerald-700 hover:bg-emerald-600 px-3 py-1.5 rounded text-sm">世界观资料库</button>
          <button onClick={() => onNavigate('dice')} className="bg-orange-700 hover:bg-orange-600 px-3 py-1.5 rounded text-sm">骰子检定</button>
          <button onClick={() => onNavigate('logs')} className="bg-purple-700 hover:bg-purple-600 px-3 py-1.5 rounded text-sm">战役日志</button>
          {campaign.status === 'active' && (
            <button onClick={handleArchive} className="bg-yellow-700 hover:bg-yellow-600 px-3 py-1.5 rounded text-sm">归档</button>
          )}
          {campaign.status === 'archived' && (
            <button onClick={handleRestore} className="bg-green-700 hover:bg-green-600 px-3 py-1.5 rounded text-sm">恢复</button>
          )}
          <button onClick={handleDelete} className="bg-red-800 hover:bg-red-700 px-3 py-1.5 rounded text-sm ml-auto">软删除</button>
        </div>

        {/* Sessions Section */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Sessions</h2>
            <button onClick={() => setShowCreate(true)} className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded text-xs">+ 创建 Session</button>
          </div>

          {showCreate && (
            <div className="flex gap-2 mb-3">
              <input
                className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-1.5 text-sm"
                placeholder="Session 标题"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
              <button onClick={handleCreateSession} className="bg-green-700 hover:bg-green-600 px-3 py-1.5 rounded text-sm">创建</button>
              <button onClick={() => setShowCreate(false)} className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-sm">取消</button>
            </div>
          )}

          {sessions.length === 0 ? (
            <p className="text-gray-500 text-sm">暂无 Session</p>
          ) : (
            <div className="space-y-1">
              {sessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between bg-gray-900 rounded px-3 py-2">
                  <div>
                    <span className="font-medium text-sm">#{s.session_index} {s.title}</span>
                    <span className="text-xs text-gray-500 ml-2">
                      {s.status === 'planned' ? '未开始' : s.status === 'active' ? '进行中' : '已结束'}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {s.status === 'planned' && (
                      <button onClick={() => handleStart(s.id)} className="bg-green-700 hover:bg-green-600 px-2 py-0.5 rounded text-xs">开始</button>
                    )}
                    {s.status === 'active' && (
                      <button onClick={() => handleEnd(s.id)} className="bg-red-700 hover:bg-red-600 px-2 py-0.5 rounded text-xs">结束</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
