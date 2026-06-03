import { useState, useEffect, useCallback } from 'react';
import type { Campaign, Session, Backup } from '../types';
import { api } from '../api';

interface Props {
  campaign: Campaign;
  onBack: () => void;
  onNavigate: (page: 'characters' | 'world' | 'dice' | 'logs' | 'rules-ai') => void;
}

export function CampaignDashboardPage({ campaign, onBack, onNavigate }: Props) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');

  // Export / Backup state
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [backingUp, setBackingUp] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [backups, setBackups] = useState<Backup[]>([]);
  const [showBackups, setShowBackups] = useState(false);
  const [loadingBackups, setLoadingBackups] = useState(false);

  const loadSessions = () => {
    api.listSessions(campaign.id).then(setSessions).catch(console.error);
  };

  useEffect(loadSessions, [campaign.id]);

  const loadBackups = useCallback(async () => {
    setLoadingBackups(true);
    try {
      const result = await api.listBackups();
      setBackups(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBackups(false);
    }
  }, []);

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

  // Export
  const handleExportJson = async () => {
    setExporting(true);
    setExportMsg(null);
    try {
      const result = await api.exportCampaignJson(campaign.id);
      setExportMsg(`导出成功: ${result.fileName}`);
    } catch (err) {
      setExportMsg(`导出失败: ${err instanceof Error ? err.message : '未知错误'}`);
    } finally {
      setExporting(false);
    }
  };

  // Backup
  const handleBackup = async () => {
    setBackingUp(true);
    setBackupMsg(null);
    try {
      const result = await api.createBackup(campaign.id, 'manual backup');
      setBackupMsg(`备份成功: ${result.id.slice(0, 8)}...`);
      if (showBackups) loadBackups();
    } catch (err) {
      setBackupMsg(`备份失败: ${err instanceof Error ? err.message : '未知错误'}`);
    } finally {
      setBackingUp(false);
    }
  };

  const toggleBackups = () => {
    const next = !showBackups;
    setShowBackups(next);
    if (next && backups.length === 0) loadBackups();
  };

  const statusLabel = campaign.status === 'active' ? '进行中' : campaign.status === 'archived' ? '已归档' : '已删除';

  function formatFileSize(bytes: number | null): string {
    if (bytes === null || bytes === undefined) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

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
          <button onClick={() => onNavigate('rules-ai')} className="bg-cyan-700 hover:bg-cyan-600 px-3 py-1.5 rounded text-sm">规则与 AI 草稿</button>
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

        {/* Data Management Section */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-3">数据管理</h2>

          <div className="flex gap-2 flex-wrap mb-3">
            {/* Export JSON */}
            <button
              onClick={handleExportJson}
              disabled={exporting}
              className="bg-blue-700 hover:bg-blue-600 px-3 py-1.5 rounded text-sm disabled:opacity-50"
            >
              {exporting ? '导出中...' : '导出 JSON'}
            </button>

            {/* Manual Backup */}
            <button
              onClick={handleBackup}
              disabled={backingUp}
              className="bg-amber-700 hover:bg-amber-600 px-3 py-1.5 rounded text-sm disabled:opacity-50"
            >
              {backingUp ? '备份中...' : '手动备份'}
            </button>

            {/* Toggle Backup List */}
            <button
              onClick={toggleBackups}
              className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-sm"
            >
              {showBackups ? '隐藏备份列表' : '查看备份列表'}
            </button>
          </div>

          {/* Export message */}
          {exportMsg && (
            <div className={`text-xs mb-2 ${exportMsg.startsWith('导出成功') ? 'text-green-400' : 'text-red-400'}`}>
              {exportMsg}
            </div>
          )}

          {/* Backup message */}
          {backupMsg && (
            <div className={`text-xs mb-2 ${backupMsg.startsWith('备份成功') ? 'text-green-400' : 'text-red-400'}`}>
              {backupMsg}
            </div>
          )}

          {/* Backup list */}
          {showBackups && (
            <div className="bg-gray-900 rounded p-3 mt-2">
              {loadingBackups ? (
                <p className="text-xs text-gray-500">加载中...</p>
              ) : backups.length === 0 ? (
                <p className="text-xs text-gray-500">暂无备份记录</p>
              ) : (
                <div className="space-y-1">
                  {backups.map((b) => (
                    <div key={b.id} className="flex items-center justify-between text-xs text-gray-300 py-1 border-b border-gray-800 last:border-0">
                      <div className="flex-1">
                        <span className="font-medium">{b.id.slice(0, 8)}</span>
                        <span className="text-gray-500 ml-2">
                          {new Date(b.created_at).toLocaleString('zh-CN')}
                        </span>
                        <span className="text-gray-500 ml-2">{formatFileSize(b.file_size_bytes)}</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-xs ${b.status === 'completed' ? 'bg-green-900 text-green-300' : 'bg-yellow-900 text-yellow-300'}`}>
                        {b.status === 'completed' ? '成功' : b.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
