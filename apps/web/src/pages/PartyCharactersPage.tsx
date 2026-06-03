import { useState, useEffect } from 'react';
import type { Character, Campaign } from '../types';
import { api } from '../api';
import { Modal } from '../components/Modal';

const ABILITIES = [
  { key: 'str_score', label: '力量' },
  { key: 'dex_score', label: '敏捷' },
  { key: 'con_score', label: '体质' },
  { key: 'int_score', label: '智力' },
  { key: 'wis_score', label: '感知' },
  { key: 'cha_score', label: '魅力' },
] as const;

interface Props {
  campaign: Campaign;
  onBack: () => void;
}

export function PartyCharactersPage({ campaign, onBack }: Props) {
  const [chars, setChars] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<Character | null>(null);
  const [editingStats, setEditingStats] = useState<Character | null>(null);

  // Create form
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [level, setLevel] = useState('1');
  const [race, setRace] = useState('');

  // Edit form
  const [editName, setEditName] = useState('');
  const [editClass, setEditClass] = useState('');
  const [editLevel, setEditLevel] = useState('1');
  const [editRace, setEditRace] = useState('');

  // Stats form
  const [statsForm, setStatsForm] = useState<Record<string, string>>({});

  const load = () => {
    setLoading(true);
    api.listCharacters(campaign.id).then(setChars).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(load, [campaign.id]);

  const handleCreate = async () => {
    if (!name.trim()) return;
    await api.createCharacter(campaign.id, {
      name: name.trim(),
      class_name: className.trim() || undefined,
      level: parseInt(level) || 1,
      race_or_species: race.trim() || undefined,
    });
    setName('');
    setClassName('');
    setLevel('1');
    setRace('');
    setShowCreate(false);
    load();
  };

  const handleEdit = (char: Character) => {
    setEditing(char);
    setEditName(char.name);
    setEditClass(char.class_name || '');
    setEditLevel(String(char.level));
    setEditRace(char.race_or_species || '');
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    await api.updateCharacter(editing.id, {
      name: editName,
      class_name: editClass || null,
      level: parseInt(editLevel) || 1,
      race_or_species: editRace || null,
    } as Partial<Character>);
    setEditing(null);
    load();
  };

  const handleEditStats = (char: Character) => {
    setEditingStats(char);
    const s = char.stats;
    const form: Record<string, string> = {};
    for (const { key } of ABILITIES) form[key] = String((s as unknown as Record<string, number>)?.[key] || 10);
    form.max_hp = String(s?.max_hp ?? 10);
    form.current_hp = String(s?.current_hp ?? 10);
    form.armor_class = String(s?.armor_class ?? 10);
    setStatsForm(form);
  };

  const handleSaveStats = async () => {
    if (!editingStats) return;
    const data: Record<string, number> = {};
    for (const { key } of ABILITIES) data[key] = parseInt(statsForm[key]) || 10;
    data.max_hp = parseInt(statsForm.max_hp) || 10;
    data.current_hp = parseInt(statsForm.current_hp) || 10;
    data.armor_class = parseInt(statsForm.armor_class) || 10;
    await api.updateCharacterStats(editingStats.id, data);
    setEditingStats(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定软删除这个角色？')) return;
    await api.softDeleteCharacter(id);
    load();
  };

  const abilityLabel = (key: string) => ABILITIES.find(a => a.key === key)?.label || key;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-200 mb-1">&larr; 返回 {campaign.name}</button>
            <h1 className="text-2xl font-bold">角色管理</h1>
          </div>
          <button onClick={() => setShowCreate(true)} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded text-sm">+ 创建角色</button>
        </div>

        {/* Create Modal */}
        <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="创建角色">
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="名称 *" value={name} onChange={e => setName(e.target.value)} autoFocus />
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="职业" value={className} onChange={e => setClassName(e.target.value)} />
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="等级" type="number" min={1} value={level} onChange={e => setLevel(e.target.value)} />
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-3 text-sm" placeholder="种族" value={race} onChange={e => setRace(e.target.value)} />
          <button onClick={handleCreate} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">创建</button>
        </Modal>

        {/* Edit Modal */}
        <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="编辑角色">
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="名称" value={editName} onChange={e => setEditName(e.target.value)} />
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="职业" value={editClass} onChange={e => setEditClass(e.target.value)} />
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-2 text-sm" placeholder="等级" type="number" min={1} value={editLevel} onChange={e => setEditLevel(e.target.value)} />
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 mb-3 text-sm" placeholder="种族" value={editRace} onChange={e => setEditRace(e.target.value)} />
          <button onClick={handleSaveEdit} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">保存</button>
        </Modal>

        {/* Stats Modal */}
        <Modal isOpen={!!editingStats} onClose={() => setEditingStats(null)} title="编辑属性">
          <div className="grid grid-cols-2 gap-2 mb-3">
            {ABILITIES.map(({ key, label }) => (
              <div key={key}>
                <label className="text-xs text-gray-400">{label}</label>
                <input className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm" type="number" value={statsForm[key] || '10'} onChange={e => setStatsForm({ ...statsForm, [key]: e.target.value })} />
              </div>
            ))}
            <div>
              <label className="text-xs text-gray-400">最大 HP</label>
              <input className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm" type="number" value={statsForm.max_hp || '10'} onChange={e => setStatsForm({ ...statsForm, max_hp: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-gray-400">当前 HP</label>
              <input className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm" type="number" value={statsForm.current_hp || '10'} onChange={e => setStatsForm({ ...statsForm, current_hp: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-gray-400">AC</label>
              <input className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm" type="number" value={statsForm.armor_class || '10'} onChange={e => setStatsForm({ ...statsForm, armor_class: e.target.value })} />
            </div>
          </div>
          <button onClick={handleSaveStats} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm w-full">保存属性</button>
        </Modal>

        {/* Character List */}
        {loading ? (
          <p className="text-gray-400">加载中...</p>
        ) : chars.length === 0 ? (
          <p className="text-gray-500">暂无角色，请创建一个。</p>
        ) : (
          <div className="space-y-2">
            {chars.map((char) => (
              <div key={char.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium">{char.name}</p>
                    <p className="text-sm text-gray-400">
                      {[char.race_or_species, char.class_name].filter(Boolean).join(' · ')}
                      {char.level ? ` · Lv.${char.level}` : ''}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(char)} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">编辑</button>
                    <button onClick={() => handleEditStats(char)} className="bg-gray-700 hover:bg-gray-600 px-2 py-0.5 rounded text-xs">属性</button>
                    <button onClick={() => handleDelete(char.id)} className="bg-red-800 hover:bg-red-700 px-2 py-0.5 rounded text-xs">删除</button>
                  </div>
                </div>
                {char.stats && (
                  <div className="grid grid-cols-6 gap-2 text-center text-xs bg-gray-900 rounded p-2">
                    {ABILITIES.map(({ key, label }) => (
                      <div key={key}>
                        <span className="text-gray-500">{label}</span>
                        <p>{String((char.stats as unknown as Record<string, number>)?.[key] ?? 10)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
