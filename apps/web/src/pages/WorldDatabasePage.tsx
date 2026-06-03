import { useState, useEffect } from 'react';
import type { Campaign, NPC, Location, Quest } from '../types';
import { api } from '../api';
import { Modal } from '../components/Modal';

type Tab = 'npc' | 'location' | 'quest';

interface Props {
  campaign: Campaign;
  onBack: () => void;
}

// ========== NPC Section ==========
function NpcSection({ campaignId }: { campaignId: string }) {
  const [items, setItems] = useState<NPC[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<NPC | null>(null);
  const [name, setName] = useState('');
  const [npcType, setNpcType] = useState('');
  const [attitude, setAttitude] = useState('neutral');
  const [notes, setNotes] = useState('');

  const load = () => { api.listNpcs(campaignId).then(setItems).catch(console.error); };
  useEffect(() => { load(); }, [campaignId]);

  const resetForm = () => { setName(''); setNpcType(''); setAttitude('neutral'); setNotes(''); };

  const handleCreate = async () => {
    if (!name.trim()) return;
    await api.createNpc(campaignId, { name: name.trim(), npc_type: npcType.trim() || undefined, attitude });
    resetForm();
    setShowCreate(false);
    load();
  };

  const handleEdit = (item: NPC) => {
    setEditing(item);
    setName(item.name);
    setNpcType(item.npc_type || '');
    setAttitude(item.attitude || 'neutral');
    setNotes(item.notes || '');
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    await api.updateNpc(editing.id, { name, npc_type: npcType || null, attitude, notes: notes || null } as Partial<NPC>);
    setEditing(null);
    resetForm();
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定软删除这个 NPC？')) return;
    await api.softDeleteNpc(id);
    load();
  };

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button onClick={() => { resetForm(); setShowCreate(true); }} className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded text-xs">+ 创建 NPC</button>
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="创建 NPC">
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="名称 *" value={name} onChange={e => setName(e.target.value)} autoFocus />
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="类型（如 merchant）" value={npcType} onChange={e => setNpcType(e.target.value)} />
        <select className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={attitude} onChange={e => setAttitude(e.target.value)}>
          <option value="friendly">友好</option><option value="neutral">中立</option><option value="hostile">敌对</option><option value="unknown">未知</option>
        </select>
        <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-3 text-sm" placeholder="备注" value={notes} onChange={e => setNotes(e.target.value)} rows={2} />
        <button onClick={handleCreate} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">创建</button>
      </Modal>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="编辑 NPC">
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={name} onChange={e => setName(e.target.value)} />
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={npcType} onChange={e => setNpcType(e.target.value)} />
        <select className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={attitude} onChange={e => setAttitude(e.target.value)}>
          <option value="friendly">友好</option><option value="neutral">中立</option><option value="hostile">敌对</option><option value="unknown">未知</option>
        </select>
        <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-3 text-sm" value={notes} onChange={e => setNotes(e.target.value)} rows={2} />
        <button onClick={handleSaveEdit} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">保存</button>
      </Modal>

      {items.length === 0 ? <p className="text-gray-500 text-sm">暂无 NPC</p> : (
        <div className="space-y-1">
          {items.map(item => (
            <div key={item.id} className="flex items-center justify-between bg-gray-800 rounded px-3 py-2">
              <div>
                <span className="font-medium text-sm">{item.name}</span>
                {item.npc_type && <span className="text-xs text-gray-500 ml-2">{item.npc_type}</span>}
                <span className={`text-xs ml-2 ${item.attitude === 'friendly' ? 'text-green-400' : item.attitude === 'hostile' ? 'text-red-400' : 'text-gray-500'}`}>
                  {item.attitude === 'friendly' ? '友好' : item.attitude === 'hostile' ? '敌对' : '中立'}
                </span>
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleEdit(item)} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">编辑</button>
                <button onClick={() => handleDelete(item.id)} className="bg-red-800 hover:bg-red-700 px-2 py-0.5 rounded text-xs">删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========== Location Section ==========
function LocationSection({ campaignId }: { campaignId: string }) {
  const [items, setItems] = useState<Location[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<Location | null>(null);
  const [name, setName] = useState('');
  const [locType, setLocType] = useState('');
  const [description, setDescription] = useState('');

  const load = () => { api.listLocations(campaignId).then(setItems).catch(console.error); };
  useEffect(() => { load(); }, [campaignId]);

  const resetForm = () => { setName(''); setLocType(''); setDescription(''); };

  const handleCreate = async () => {
    if (!name.trim()) return;
    await api.createLocation(campaignId, { name: name.trim(), location_type: locType.trim() || undefined, description: description.trim() || undefined });
    resetForm(); setShowCreate(false); load();
  };

  const handleEdit = (item: Location) => {
    setEditing(item); setName(item.name); setLocType(item.location_type || ''); setDescription(item.description || '');
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    await api.updateLocation(editing.id, { name, location_type: locType || null, description: description || null } as Partial<Location>);
    setEditing(null); resetForm(); load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定软删除这个地点？')) return;
    await api.softDeleteLocation(id); load();
  };

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button onClick={() => { resetForm(); setShowCreate(true); }} className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded text-xs">+ 创建地点</button>
      </div>
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="创建地点">
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="名称 *" value={name} onChange={e => setName(e.target.value)} autoFocus />
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="类型（如 city, dungeon）" value={locType} onChange={e => setLocType(e.target.value)} />
        <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-3 text-sm" placeholder="描述" value={description} onChange={e => setDescription(e.target.value)} rows={2} />
        <button onClick={handleCreate} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">创建</button>
      </Modal>
      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="编辑地点">
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={name} onChange={e => setName(e.target.value)} />
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={locType} onChange={e => setLocType(e.target.value)} />
        <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-3 text-sm" value={description} onChange={e => setDescription(e.target.value)} rows={2} />
        <button onClick={handleSaveEdit} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">保存</button>
      </Modal>
      {items.length === 0 ? <p className="text-gray-500 text-sm">暂无地点</p> : (
        <div className="space-y-1">
          {items.map(item => (
            <div key={item.id} className="flex items-center justify-between bg-gray-800 rounded px-3 py-2">
              <div>
                <span className="font-medium text-sm">{item.name}</span>
                {item.location_type && <span className="text-xs text-gray-500 ml-2">{item.location_type}</span>}
                {item.description && <p className="text-xs text-gray-500 truncate max-w-xs">{item.description}</p>}
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleEdit(item)} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">编辑</button>
                <button onClick={() => handleDelete(item.id)} className="bg-red-800 hover:bg-red-700 px-2 py-0.5 rounded text-xs">删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========== Quest Section ==========
function QuestSection({ campaignId }: { campaignId: string }) {
  const [items, setItems] = useState<Quest[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<Quest | null>(null);
  const [title, setTitle] = useState('');
  const [objective, setObjective] = useState('');
  const [status, setStatus] = useState('not_started');

  const load = () => { api.listQuests(campaignId).then(setItems).catch(console.error); };
  useEffect(() => { load(); }, [campaignId]);

  const resetForm = () => { setTitle(''); setObjective(''); setStatus('not_started'); };

  const handleCreate = async () => {
    if (!title.trim()) return;
    await api.createQuest(campaignId, { title: title.trim(), objective_text: objective.trim() || undefined });
    resetForm(); setShowCreate(false); load();
  };

  const handleEdit = (item: Quest) => {
    setEditing(item); setTitle(item.title); setObjective(item.objective_text || ''); setStatus(item.quest_status || 'not_started');
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    await api.updateQuest(editing.id, { title, objective_text: objective || null, quest_status: status } as Partial<Quest>);
    setEditing(null); resetForm(); load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定软删除这个任务？')) return;
    await api.softDeleteQuest(id); load();
  };

  const statusLabel = (s: string | null) => {
    const map: Record<string, string> = { not_started: '未开始', active: '进行中', completed: '已完成', failed: '失败', on_hold: '搁置', abandoned: '放弃' };
    return map[s || ''] || s || '';
  };

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button onClick={() => { resetForm(); setShowCreate(true); }} className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded text-xs">+ 创建任务</button>
      </div>
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="创建任务">
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="标题 *" value={title} onChange={e => setTitle(e.target.value)} autoFocus />
        <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-3 text-sm" placeholder="目标描述" value={objective} onChange={e => setObjective(e.target.value)} rows={2} />
        <button onClick={handleCreate} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">创建</button>
      </Modal>
      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="编辑任务">
        <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={title} onChange={e => setTitle(e.target.value)} />
        <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" value={objective} onChange={e => setObjective(e.target.value)} rows={2} />
        <select className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-3 text-sm" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="not_started">未开始</option>
          <option value="active">进行中</option>
          <option value="completed">已完成</option>
          <option value="failed">失败</option>
          <option value="on_hold">搁置</option>
          <option value="abandoned">放弃</option>
        </select>
        <button onClick={handleSaveEdit} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">保存</button>
      </Modal>
      {items.length === 0 ? <p className="text-gray-500 text-sm">暂无任务</p> : (
        <div className="space-y-1">
          {items.map(item => (
            <div key={item.id} className="flex items-center justify-between bg-gray-800 rounded px-3 py-2">
              <div>
                <span className="font-medium text-sm">{item.title}</span>
                <span className="text-xs text-gray-500 ml-2">{statusLabel(item.quest_status)}</span>
                {item.objective_text && <p className="text-xs text-gray-500 truncate max-w-xs">{item.objective_text}</p>}
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleEdit(item)} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">编辑</button>
                <button onClick={() => handleDelete(item.id)} className="bg-red-800 hover:bg-red-700 px-2 py-0.5 rounded text-xs">删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========== Main WorldDatabasePage ==========
export function WorldDatabasePage({ campaign, onBack }: Props) {
  const [tab, setTab] = useState<Tab>('npc');

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-200 mb-1">&larr; 返回 {campaign.name}</button>
            <h1 className="text-2xl font-bold">世界观资料库</h1>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 border-b border-gray-700">
          {(['npc', 'location', 'quest'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm rounded-t ${tab === t ? 'bg-gray-800 border border-gray-700 border-b-gray-800 text-gray-100' : 'text-gray-500 hover:text-gray-300'}`}
            >
              {t === 'npc' ? 'NPC' : t === 'location' ? '地点' : '任务'}
            </button>
          ))}
        </div>

        {tab === 'npc' && <NpcSection campaignId={campaign.id} />}
        {tab === 'location' && <LocationSection campaignId={campaign.id} />}
        {tab === 'quest' && <QuestSection campaignId={campaign.id} />}
      </div>
    </div>
  );
}
