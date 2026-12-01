'use client';

import { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flame,
  Skull,
  BookOpen,
} from 'lucide-react';
import PirateSceneSVG from './PirateSceneSVG';
import type { SceneType, SeaRegionId, OutcomeTier } from './pirateData';
import type { ShipSailStyle } from './ShipIllustration';

export interface VoyageLogEntry {
  turn: number;
  age: number;
  title: string;
  era: string;
  sceneType: SceneType;
  isBoss: boolean;
  eventId: string;
  shipLevel: number;
  choiceText: string;
  tier: OutcomeTier;
  tierLabel: string;
  outcomeText: string;
  effects?: {
    gold: number;
    hp: number;
    hull: number;
    loyalty: number;
    infamy: number;
    ageDelta: number;
  };
  deathSummary?: string;
}

const REPLAY_TIER_BADGES: Record<OutcomeTier, string> = {
  great_success: 'bg-amber-400 text-slate-950',
  success: 'bg-indigo-500 text-white',
  heavy_damage: 'bg-orange-500 text-white',
  instant_death: 'bg-rose-600 text-white',
};

function ReplayDeltaChip({ label, val }: { label: string; val: number }) {
  if (val === 0) return null;
  const pos = val > 0;
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
        pos
          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
      }`}
    >
      {label} {pos ? `+${val}` : val}
    </span>
  );
}

interface VoyageReplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: VoyageLogEntry[];
  regionId: SeaRegionId;
  sailStyle: ShipSailStyle;
  pirateFullName: string;
  endingTitle: string;
}

export default function VoyageReplayModal({
  isOpen,
  onClose,
  logs,
  regionId,
  sailStyle,
  pirateFullName,
  endingTitle,
}: VoyageReplayModalProps) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (isOpen) {
      queueMicrotask(() => setIdx(0));
    }
  }, [isOpen]);

  if (!isOpen || logs.length === 0) return null;

  const safeIdx = Math.min(idx, logs.length - 1);
  const entry = logs[safeIdx];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="지난 항해 회상하기"
    >
      <div className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-3xl bg-[#0B1120] border border-amber-500/50 text-[#F8FAFC] shadow-2xl overflow-hidden animate-scale-in">
        {/* 헤더 */}
        <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0 flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 shrink-0">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black text-[#FFFFFF] truncate">
                지난 항해 회상하기 · {pirateFullName}
              </div>
              <div className="text-[11px] font-bold text-amber-300/90 truncate">
                최종 결산: {endingTitle} (총 {logs.length}턴)
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="회상 모달 닫기"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 본문: 당시 장면 일러스트 + 턴 기록 */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1">
          <div className="relative">
            <PirateSceneSVG
              sceneType={entry.sceneType}
              regionId={regionId}
              shipLevel={entry.shipLevel}
              sailStyle={sailStyle}
              isBoss={entry.isBoss}
              eventId={entry.eventId}
              className="w-full aspect-video"
            />
            <div className="absolute top-2 left-2 right-2 z-30 flex items-center justify-between gap-1.5 pointer-events-none">
              <span className="px-2.5 py-0.5 rounded-full bg-black/75 text-white text-[11px] font-extrabold inline-flex items-center gap-1">
                <Compass className="w-3 h-3 text-amber-300" />
                {entry.turn}턴 · {entry.age}세
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-black/75 text-amber-300 text-[11px] font-bold">
                {entry.era}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111827] border border-slate-700/90 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-[#FFFFFF] leading-snug flex items-center gap-1.5">
                {entry.isBoss && <Flame className="w-4 h-4 text-rose-400 shrink-0" />}
                {entry.title}
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-black shrink-0 ${REPLAY_TIER_BADGES[entry.tier]}`}
              >
                {entry.tierLabel}
              </span>
            </div>

            <div className="rounded-xl bg-[#1E293B] border border-slate-700 px-3 py-2 text-xs sm:text-sm text-slate-200">
              <span className="font-extrabold text-amber-300 mr-1.5">[나의 선택]</span>
              <span className="font-bold">{entry.choiceText}</span>
            </div>

            <p className="text-[13.5px] sm:text-[14.5px] text-[#F1F5F9] leading-relaxed">
              {entry.outcomeText}
            </p>

            {entry.deathSummary && (
              <div className="p-2.5 rounded-xl bg-rose-950/90 border border-rose-500/70 text-rose-200 text-xs font-extrabold flex items-center gap-1.5">
                <Skull className="w-4 h-4 text-rose-300 shrink-0" />
                <span>{entry.deathSummary}</span>
              </div>
            )}

            {entry.effects && (
              <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
                <ReplayDeltaChip label="은화" val={entry.effects.gold} />
                <ReplayDeltaChip label="체력" val={entry.effects.hp} />
                <ReplayDeltaChip label="내구도" val={entry.effects.hull} />
                <ReplayDeltaChip label="충성도" val={entry.effects.loyalty} />
                <ReplayDeltaChip label="악명" val={entry.effects.infamy} />
                <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-200 text-[11px] font-bold">
                  +{entry.effects.ageDelta}년 경과
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 하단 이전/다음 턴 네비게이션 */}
        <div className="px-4 py-3 sm:px-5 border-t border-slate-800 bg-slate-950/95 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={safeIdx === 0}
            className="px-3.5 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-xs sm:text-sm font-extrabold text-[#F1F5F9] inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            이전
          </button>

          <div className="flex items-center gap-1.5 flex-wrap justify-center">
            <span className="text-xs sm:text-sm font-black text-amber-300 tabular-nums">
              {safeIdx + 1} / {logs.length}턴
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIdx((i) => Math.min(logs.length - 1, i + 1))}
            disabled={safeIdx >= logs.length - 1}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-black text-slate-950 inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            다음
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
