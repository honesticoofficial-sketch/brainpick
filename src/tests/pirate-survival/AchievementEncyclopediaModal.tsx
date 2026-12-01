'use client';

import { useState } from 'react';
import {
  X,
  Trophy,
  Crown,
  Skull,
  Lock,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import {
  HIDDEN_MISSIONS,
  CLEAR_ENDINGS,
  DEATH_RECORDS,
  getEncyclopediaProgress,
  type DeathSceneType,
  type PirateEncyclopediaData,
} from './pirateData';

type TabKey = 'missions' | 'clear' | 'death';

function DeathMiniIcon({ type, unlocked }: { type: DeathSceneType; unlocked: boolean }) {
  const stroke = unlocked ? '#fda4af' : '#64748b';
  const accent = unlocked ? '#fbbf24' : '#475569';

  return (
    <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill={unlocked ? '#2a0b16' : '#0f172a'}
        stroke={unlocked ? '#e11d48' : '#334155'}
        strokeWidth="1.5"
      />
      {type === 'sinking_wreck' && (
        <g>
          <path d="M8 26 Q20 22 32 26" stroke="#38bdf8" strokeWidth="2" fill="none" />
          <path d="M12 22 L28 18 L24 27 L13 27 Z" fill={stroke} transform="rotate(18 20 22)" />
          <circle cx="28" cy="14" r="1.6" fill="#7dd3fc" />
        </g>
      )}
      {type === 'execution_gallows' && (
        <g>
          <path d="M12 31 L12 10 L26 10" stroke={stroke} strokeWidth="2.2" fill="none" />
          <line x1="25" y1="10" x2="25" y2="18" stroke={accent} strokeWidth="1.8" />
          <ellipse cx="25" cy="22" rx="3.5" ry="4.5" stroke={accent} strokeWidth="1.8" fill="none" />
        </g>
      )}
      {type === 'mutiny_betrayal' && (
        <g>
          <path d="M11 29 L29 11" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M13 13 L27 27" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="28" r="2.8" fill={unlocked ? '#ef4444' : '#475569'} />
        </g>
      )}
      {type === 'explosion_fire' && (
        <g>
          <rect x="13" y="21" width="14" height="11" rx="2" fill={stroke} />
          <path d="M20 8 Q26 14 23 20 Q20 17 17 20 Q14 14 20 8 Z" fill={unlocked ? '#fb923c' : '#64748b'} />
        </g>
      )}
      {type === 'disease_starvation' && (
        <g>
          <path
            d="M14 10 L26 10 L15 30 L25 30 Z"
            stroke={accent}
            strokeWidth="2"
            fill="none"
          />
          <line x1="17" y1="27" x2="23" y2="27" stroke={stroke} strokeWidth="2" />
        </g>
      )}
      {type === 'poison_trap' && (
        <g>
          <path d="M13 14 L27 14 L23 23 L17 23 Z" fill={accent} />
          <line x1="20" y1="23" x2="20" y2="30" stroke={accent} strokeWidth="2" />
          <line x1="15" y1="30" x2="25" y2="30" stroke={accent} strokeWidth="2" />
          <circle cx="26" cy="27" r="3" fill={unlocked ? '#a855f7' : '#475569'} />
        </g>
      )}
      {type === 'tavern_gunfight' && (
        <g>
          <rect x="10" y="18" width="18" height="4.5" rx="1" fill={stroke} />
          <path d="M11 22 L9 29 L14 29 L16 22 Z" fill={accent} />
          <circle cx="30" cy="14" r="2" fill={unlocked ? '#f97316' : '#475569'} />
        </g>
      )}
    </svg>
  );
}

export default function AchievementEncyclopediaModal({
  isOpen,
  onClose,
  data,
}: {
  isOpen: boolean;
  onClose: () => void;
  data: PirateEncyclopediaData;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>('missions');

  if (!isOpen) return null;

  const progress = getEncyclopediaProgress(data);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="해적 연대기 전체 업적 도감"
    >
      <div className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-3xl bg-[#0B1120] border border-amber-500/45 text-[#F8FAFC] shadow-2xl overflow-hidden animate-scale-in">
        {/* 헤더 + 전체 수집률 바 */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/90 space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#FFFFFF]">
                  해적 연대기 · 전체 업적 & 엔딩 도감
                </h2>
                <p className="text-[11px] text-slate-400">
                  달성한 미션·엔딩·사망 기록은 도감에 수집되며, 매 항해는 공정하게 초기화됩니다.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="도감 닫기"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 전체 수집률 프로그레스 바 (21종) */}
          <div className="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
            <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
              <span className="text-amber-300">
                전체 도감 수집률 ({progress.unlocked} / {progress.total}종)
              </span>
              <span className="text-[#FFFFFF] tabular-nums">{progress.percent}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>

          {/* 3개 탭 */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('missions')}
              className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activeTab === 'missions'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>히든 미션 ({progress.mCount}/10)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('clear')}
              className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activeTab === 'clear'
                  ? 'bg-emerald-400 text-slate-950 shadow-sm'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>승리 엔딩 ({progress.cCount}/4)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('death')}
              className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activeTab === 'death'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Skull className="w-3.5 h-3.5 shrink-0" />
              <span>사망 기록 ({progress.dCount}/7)</span>
            </button>
          </div>
        </div>

        {/* 탭 본문 */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 flex-1">
          {activeTab === 'missions' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {HIDDEN_MISSIONS.map((m) => {
                const unlocked = Boolean(data.missions[m.id]);
                return (
                  <div
                    key={m.id}
                    className={`rounded-2xl p-3.5 border transition-all ${
                      unlocked
                        ? 'bg-slate-900 border-amber-400/70 shadow-sm shadow-amber-500/10'
                        : 'bg-slate-950 border-slate-800 opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="font-black text-sm text-[#FFFFFF] flex items-center gap-1.5">
                        {unlocked ? (
                          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        )}
                        {m.title}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                          unlocked
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {unlocked ? '달성 완료' : '미달성'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-1.5">
                      조건: {m.conditionText}
                    </p>
                    <div
                      className={`text-[11px] font-bold px-2 py-1 rounded-lg ${
                        unlocked
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      즉시 보상: {m.rewardText}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'clear' && (
            <div className="space-y-2.5">
              {CLEAR_ENDINGS.map((c) => {
                const unlocked = Boolean(data.clearEndings[c.id]);
                return (
                  <div
                    key={c.id}
                    className={`rounded-2xl p-4 border transition-all ${
                      unlocked
                        ? 'bg-slate-900 border-emerald-400/70 shadow-sm shadow-emerald-500/10'
                        : 'bg-slate-950 border-slate-800 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="font-black text-sm sm:text-base text-[#FFFFFF] flex items-center gap-1.5">
                        {unlocked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                        {c.title}
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                          unlocked
                            ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/40'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {unlocked ? '해금 완료' : '미해금'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-amber-300 mb-1">
                      달성 조건: {c.conditionText}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {unlocked ? c.summary : '항해에서 조건을 충족하면 엔딩 기록이 해금됩니다.'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'death' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEATH_RECORDS.map((d) => {
                const unlocked = Boolean(data.deathEndings[d.sceneType]);
                return (
                  <div
                    key={d.sceneType}
                    className={`rounded-2xl p-3.5 border flex items-start gap-3 transition-all ${
                      unlocked
                        ? 'bg-slate-900 border-rose-500/60 shadow-sm shadow-rose-500/10'
                        : 'bg-slate-950 border-slate-800 opacity-80'
                    }`}
                  >
                    <DeathMiniIcon type={d.sceneType} unlocked={unlocked} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5 mb-1">
                        <span className="font-black text-xs sm:text-sm text-[#FFFFFF] truncate">
                          {d.label}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                            unlocked
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {unlocked ? '수집됨' : '미수집'}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-slate-400 mb-0.5">
                        장소: {d.location}
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {d.hint}
                      </p>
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
