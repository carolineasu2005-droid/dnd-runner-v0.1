import { useState, useEffect, useCallback } from 'react';
import type { Campaign, DiceRoll } from '../types';
import { api } from '../api';

interface Props {
  campaign: Campaign;
  onBack: () => void;
}

const ROLL_TYPES = [
  { value: 'custom', label: '自定义' },
  { value: 'ability_check', label: '属性检定' },
  { value: 'skill_check', label: '技能检定' },
  { value: 'saving_throw', label: '豁免检定' },
  { value: 'initiative', label: '先攻' },
  { value: 'attack', label: '攻击' },
  { value: 'damage', label: '伤害' },
];

const ABILITIES = [
  { value: 'str', label: '力量' },
  { value: 'dex', label: '敏捷' },
  { value: 'con', label: '体质' },
  { value: 'int', label: '智力' },
  { value: 'wis', label: '感知' },
  { value: 'cha', label: '魅力' },
];

export function DiceChecksPage({ campaign, onBack }: Props) {
  const [expression, setExpression] = useState('1d20');
  const [rollType, setRollType] = useState('custom');
  const [advantage, setAdvantage] = useState('normal');
  const [abilityKey, setAbilityKey] = useState('');
  const [reason, setReason] = useState('');
  const [rolling, setRolling] = useState(false);
  const [lastRoll, setLastRoll] = useState<(DiceRoll & { modifier_breakdown?: { expression: string; total: number; parts: { label: string; value: number }[] }; raw_rolls?: number[] }) | null>(null);
  const [history, setHistory] = useState<DiceRoll[]>([]);
  const [error, setError] = useState('');

  const loadHistory = useCallback(() => {
    api.listDiceRolls(campaign.id).then(setHistory).catch(console.error);
  }, [campaign.id]);

  useEffect(loadHistory, [loadHistory]);

  const handleRoll = async () => {
    setRolling(true);
    setError('');
    setLastRoll(null);
    try {
      const data: Record<string, unknown> = {
        dice_expression: expression,
        roll_type: rollType,
        advantage_state: advantage,
        reason: reason || undefined,
      };
      if (abilityKey) data.ability_key = abilityKey;

      const result = await api.rollDice(campaign.id, data);

      // Parse JSON string fields from API response
      const parsed = {
        ...result,
        raw_rolls: typeof result.raw_rolls === 'string' ? JSON.parse(result.raw_rolls) : result.raw_rolls,
        modifier_breakdown: typeof result.modifier_breakdown === 'string' ? JSON.parse(result.modifier_breakdown) : result.modifier_breakdown,
        dropped_rolls: typeof result.dropped_rolls === 'string' ? JSON.parse(result.dropped_rolls) : result.dropped_rolls,
      };
      setLastRoll(parsed as DiceRoll & { modifier_breakdown?: { expression: string; total: number; parts: { label: string; value: number }[] }; raw_rolls?: number[] });
      loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : '投骰失败');
    }
    setRolling(false);
  };

  const modifierBreakdown = lastRoll?.modifier_breakdown as { expression?: string; total?: number; parts?: { label: string; value: number }[] } | undefined;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-200 mb-1">&larr; 返回 {campaign.name}</button>
            <h1 className="text-2xl font-bold">骰子检定</h1>
          </div>
        </div>

        {/* Roll Controls */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
            <div>
              <label className="text-xs text-gray-400 block mb-1">表达式</label>
              <input
                className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm font-mono"
                value={expression}
                onChange={e => setExpression(e.target.value)}
                placeholder="1d20+5"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">类型</label>
              <select className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm" value={rollType} onChange={e => setRollType(e.target.value)}>
                {ROLL_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">优势/劣势</label>
              <select className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm" value={advantage} onChange={e => setAdvantage(e.target.value)}>
                <option value="normal">普通</option>
                <option value="advantage">优势</option>
                <option value="disadvantage">劣势</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">属性</label>
              <select className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm" value={abilityKey} onChange={e => setAbilityKey(e.target.value)}>
                <option value="">无</option>
                {ABILITIES.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>
            </div>
          </div>
          <div className="mb-3">
            <label className="text-xs text-gray-400 block mb-1">原因</label>
            <input
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="可选投骰原因"
            />
          </div>
          <button
            onClick={handleRoll}
            disabled={rolling}
            className="bg-orange-700 hover:bg-orange-600 disabled:bg-gray-600 px-6 py-2 rounded text-sm font-bold"
          >
            {rolling ? '投骰中...' : '投骰'}
          </button>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>

        {/* Last Roll Result */}
        {lastRoll && (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-6">
            <h2 className="text-lg font-semibold mb-2">投骰结果</h2>
            <div className="bg-gray-900 rounded p-4">
              <p className="text-sm text-gray-400">{lastRoll.dice_expression} <span className="text-gray-500">({ROLL_TYPES.find(t => t.value === lastRoll.roll_type)?.label || lastRoll.roll_type})</span></p>
              <p className="text-3xl font-bold mt-1 text-green-400">{lastRoll.total}</p>
              {modifierBreakdown?.parts && (
                <div className="flex gap-3 mt-2 text-sm">
                  {modifierBreakdown.parts.map((p, i) => (
                    <span key={i} className="bg-gray-800 px-2 py-0.5 rounded">{p.label}: {p.value}</span>
                  ))}
                </div>
              )}
              {lastRoll.raw_rolls && Array.isArray(lastRoll.raw_rolls) && (
                <p className="text-xs text-gray-500 mt-1">原始骰面: [{lastRoll.raw_rolls.join(', ')}]</p>
              )}
              {lastRoll.is_critical && <p className="text-yellow-400 font-bold mt-1">自然 20！</p>}
              {lastRoll.reason && <p className="text-xs text-gray-500 mt-1">原因: {lastRoll.reason}</p>}
            </div>
          </div>
        )}

        {/* Roll History */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-2">投骰历史</h2>
          {history.length === 0 ? (
            <p className="text-gray-500 text-sm">暂无投骰记录</p>
          ) : (
            <div className="space-y-1 max-h-80 overflow-y-auto">
              {history.map((roll) => {
                const bd = (() => {
                  try { return JSON.parse(roll.modifier_breakdown) as { total?: number }; } catch { return { total: roll.total }; }
                })();
                return (
                  <div key={roll.id} className="flex items-center justify-between bg-gray-900 rounded px-3 py-2 text-sm">
                    <div>
                      <span className="font-mono">{roll.dice_expression}</span>
                      <span className="text-gray-500 ml-2">{ROLL_TYPES.find(t => t.value === roll.roll_type)?.label || roll.roll_type}</span>
                      {roll.advantage_state !== 'normal' && (
                        <span className="text-gray-500 ml-1">({roll.advantage_state === 'advantage' ? '优势' : '劣势'})</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-400 font-bold">{bd.total ?? roll.total}</span>
                      {roll.is_critical && <span className="text-yellow-400 text-xs">爆击</span>}
                    </div>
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
