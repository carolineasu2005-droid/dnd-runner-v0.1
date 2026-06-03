import { useState, useEffect } from 'react';
import type { Campaign } from '../types';
import { api } from '../api';

interface Props {
  onEnter: (campaign: Campaign) => void;
}

export function CampaignsPage({ onEnter }: Props) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = () => {
    setLoading(true);
    api.listCampaigns().then(setCampaigns).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async () => {
    if (!name.trim()) return;
    await api.createCampaign({ name: name.trim(), description: description.trim() || undefined });
    setName('');
    setDescription('');
    setShowCreate(false);
    load();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">战役列表</h1>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded text-sm font-medium"
          >
            + 创建战役
          </button>
        </div>

        {showCreate && (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-4">
            <input
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm"
              placeholder="战役名称 *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
            <textarea
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm"
              placeholder="描述（可选）"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
            <div className="flex gap-2">
              <button onClick={handleCreate} className="bg-green-700 hover:bg-green-600 px-3 py-1.5 rounded text-sm">创建</button>
              <button onClick={() => setShowCreate(false)} className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-sm">取消</button>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-gray-400">加载中...</p>
        ) : campaigns.length === 0 ? (
          <p className="text-gray-500">暂无战役，请创建一个。</p>
        ) : (
          <div className="space-y-2">
            {campaigns.map((c) => (
              <div
                key={c.id}
                className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 flex items-center justify-between hover:border-gray-600 cursor-pointer"
                onClick={() => onEnter(c)}
              >
                <div>
                  <p className="font-medium">{c.name}</p>
                  {c.description && <p className="text-sm text-gray-400">{c.description}</p>}
                  <p className="text-xs text-gray-500 mt-1">
                    {c.status === 'active' ? '进行中' : c.status === 'archived' ? '已归档' : '已删除'}
                    {' · '}创建于 {new Date(c.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-gray-500 text-lg">&rarr;</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
