'use client';

import { useState, useEffect, useRef, type MouseEvent } from 'react';
import {
  X,
  Pause,
  Play,
  RotateCcw,
  Compass,
  Flame,
  Skull,
  Crown,
  Sparkles,
} from 'lucide-react';
import PirateSceneSVG from './PirateSceneSVG';
import type {
  SceneType,
  SeaRegionId,
  OutcomeTier,
  PirateEndingResult,
} from './pirateData';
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

const SLIDE_DURATION_MS = 3800;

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
  ending?: PirateEndingResult | null;
  finalAge?: number;
  finalShipLevel?: number;
}

export default function VoyageReplayModal({
  isOpen,
  onClose,
  logs,
  regionId,
  sailStyle,
  pirateFullName,
  endingTitle,
  ending,
  finalAge,
  finalShipLevel = 1,
}: VoyageReplayModalProps) {
  const totalSlides = logs.length + 1;
  const [idx, setIdx] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const idxRef = useRef(0);

  useEffect(() => {
    if (!isOpen) {
      lastFrameRef.current = null;
      return;
    }
    queueMicrotask(() => {
      idxRef.current = 0;
      elapsedRef.current = 0;
      lastFrameRef.current = null;
      setIdx(0);
      setElapsedMs(0);
      setIsPaused(false);
    });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || logs.length === 0 || isPaused) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const finaleIndex = logs.length;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(80, Math.max(0, now - lastFrameRef.current));
      lastFrameRef.current = now;

      let nextElapsed = elapsedRef.current + dt;
      let curIdx = idxRef.current;

      if (nextElapsed >= SLIDE_DURATION_MS) {
        if (curIdx < finaleIndex) {
          curIdx += 1;
          idxRef.current = curIdx;
          nextElapsed = 0;
          elapsedRef.current = 0;
          setIdx(curIdx);
          setElapsedMs(0);
        } else {
          // 피날레 슬라이드 완료 시 자동 정지
          nextElapsed = SLIDE_DURATION_MS;
          elapsedRef.current = SLIDE_DURATION_MS;
          setElapsedMs(SLIDE_DURATION_MS);
          return;
        }
      } else {
        elapsedRef.current = nextElapsed;
        setElapsedMs(nextElapsed);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isOpen, logs.length, isPaused]);

  if (!isOpen || logs.length === 0) return null;

  const safeIdx = Math.min(idx, totalSlides - 1);
  const isFinale = safeIdx === logs.length;
  const entry = !isFinale ? logs[safeIdx] : null;
  const progressRatio = Math.min(1, Math.max(0, elapsedMs / SLIDE_DURATION_MS));
  const finaleFinished = isFinale && elapsedMs >= SLIDE_DURATION_MS;

  // Ken Burns 줌(1.0 -> 1.07) & 장면 전환 암전 페이드
  const kenBurnsScale = (1 + progressRatio * 0.07).toFixed(4);
  const fadeBlackOpacity =
    elapsedMs < 380 ? Math.max(0, 0.85 * (1 - elapsedMs / 380)) : 0;

  // 순차 자막 타이밍 (0.0s / 0.4s / 0.9s / 1.5s)
  const showTitle = elapsedMs >= 400;
  const showChoice = elapsedMs >= 900;
  const showOutcome = elapsedMs >= 1500;

  const isBloodImpact =
    !isFinale &&
    showOutcome &&
    (entry?.tier === 'heavy_damage' || entry?.tier === 'instant_death');
  const isGoldImpact =
    !isFinale && showOutcome && entry?.tier === 'great_success';

  const jumpToSlide = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(totalSlides - 1, targetIdx));
    idxRef.current = clamped;
    elapsedRef.current = 0;
    lastFrameRef.current = null;
    setIdx(clamped);
    setElapsedMs(0);
  };

  const handleReplayRestart = () => {
    idxRef.current = 0;
    elapsedRef.current = 0;
    lastFrameRef.current = null;
    setIdx(0);
    setElapsedMs(0);
    setIsPaused(false);
  };

  const handleStageTap = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = (e.clientX - rect.left) / Math.max(1, rect.width);
    if (clickRatio <= 0.3) {
      jumpToSlide(safeIdx - 1);
    } else {
      if (safeIdx < totalSlides - 1) {
        jumpToSlide(safeIdx + 1);
      } else {
        // 피날레에서 우측 탭 시 즉시 엔딩 완료 상태 표시
        elapsedRef.current = SLIDE_DURATION_MS;
        setElapsedMs(SLIDE_DURATION_MS);
      }
    }
  };

  const resolvedAge = finalAge ?? logs[logs.length - 1]?.age ?? 20;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/85 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="시네마틱 항해 회상"
    >
      <div
        className={`relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#070B14] border text-[#F8FAFC] shadow-2xl overflow-hidden transition-shadow duration-500 ${
          isBloodImpact
            ? 'border-rose-500/80 shadow-[0_0_45px_rgba(225,29,72,0.45)]'
            : isGoldImpact
            ? 'border-amber-400/90 shadow-[0_0_45px_rgba(251,191,36,0.4)]'
            : 'border-amber-500/45'
        }`}
      >
        {/* 판정 임팩트 비네트 (치명상/사망: 핏빛, 대성공: 황금빛) */}
        {isBloodImpact && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle, rgba(225,29,72,0) 48%, rgba(225,29,72,0.5) 100%)',
            }}
          />
        )}
        {isGoldImpact && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle, rgba(251,191,36,0) 52%, rgba(251,191,36,0.28) 100%)',
            }}
          />
        )}

        {/* 상단 스토리형 분할 프로그레스 바 ([총 턴 + 1 피날레]) */}
        <div className="px-3.5 sm:px-5 pt-3 pb-2 bg-slate-950/95 border-b border-slate-800/80 shrink-0 z-30">
          <div
            className="flex items-center gap-1 mb-2.5"
            aria-label={`회상 타임라인 ${safeIdx + 1} / ${totalSlides}`}
          >
            {Array.from({ length: totalSlides }).map((_, i) => {
              const fillPct =
                i < safeIdx ? 100 : i > safeIdx ? 0 : progressRatio * 100;
              return (
                <div
                  key={i}
                  className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300"
                    style={{ width: `${fillPct.toFixed(1)}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-[#FFFFFF] truncate">
                {pirateFullName} · 항해 회상록
              </div>
              <div className="text-[11px] font-bold text-amber-300/90 truncate">
                {isFinale
                  ? `FINALE · ${endingTitle}`
                  : `CHAPTER ${entry?.turn} / ${logs.length} · ${endingTitle}`}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? '회상 재생' : '회상 일시정지'}
                title={isPaused ? '재생' : '일시정지'}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 hover:text-amber-200 transition-colors cursor-pointer"
              >
                {isPaused ? (
                  <Play className="w-4 h-4 fill-current" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="회상 모달 닫기"
                title="닫기"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 시네마틱 릴 스테이지 (좌측 30% 이전 / 우측 70% 다음 탭 제스처) */}
        <div
          onClick={handleStageTap}
          className="relative flex-1 overflow-y-auto select-none cursor-pointer bg-[#070B14]"
        >
          {/* 암전 전환 오버레이 */}
          {fadeBlackOpacity > 0.01 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black z-30"
              style={{ opacity: fadeBlackOpacity }}
            />
          )}

          {!isFinale && entry ? (
            <div className="p-3.5 sm:p-5 space-y-3">
              {/* 켄 번즈 줌인 일러스트 뷰어 */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-lg bg-slate-950">
                <div
                  className="w-full will-change-transform"
                  style={{ transform: `scale(${kenBurnsScale})` }}
                >
                  <PirateSceneSVG
                    sceneType={entry.sceneType}
                    regionId={regionId}
                    shipLevel={entry.shipLevel}
                    sailStyle={sailStyle}
                    isBoss={entry.isBoss}
                    eventId={entry.eventId}
                    noFrame
                    className="w-full aspect-video"
                  />
                </div>

                {/* 하단 자막 대비용 시네마틱 비네트 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/35 z-20"
                />

                {/* 0.0초: 상단 턴 · 나이 · 시대 배지 즉시 등장 */}
                <div className="absolute top-2.5 left-2.5 right-2.5 z-30 flex items-center justify-between gap-1.5 pointer-events-none">
                  <span className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-xs text-white text-[11px] font-extrabold inline-flex items-center gap-1 border border-white/10">
                    <Compass className="w-3 h-3 text-amber-300" />
                    {entry.turn}턴 · {entry.age}세
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-xs text-amber-300 text-[11px] font-bold border border-amber-400/20">
                    {entry.era}
                  </span>
                </div>

                {/* 좌/우 제스처 힌트 */}
                <div className="pointer-events-none absolute bottom-2 left-3 right-3 z-30 flex items-center justify-between text-[10px] font-semibold text-white/45">
                  <span>← 이전 장면</span>
                  <span>{isPaused ? '일시정지됨' : '다음 장면 →'}</span>
                </div>
              </div>

              {/* 영화 자막식 순차 텍스트 (0.4초 제목 -> 0.9초 선택 -> 1.5초 결과/스탯) */}
              <div className="rounded-2xl bg-[#111827]/95 border border-slate-800 p-4 space-y-2.5 min-h-[188px]">
                {/* 0.4초: 사건 제목 */}
                <div
                  className={`transition-all duration-500 ${
                    showTitle
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-black text-[#FFFFFF] leading-snug flex items-center gap-1.5">
                      {entry.isBoss && (
                        <Flame className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      {entry.title}
                    </h3>
                    {showOutcome && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-black shrink-0 animate-scale-in ${REPLAY_TIER_BADGES[entry.tier]}`}
                      >
                        {entry.tierLabel}
                      </span>
                    )}
                  </div>
                </div>

                {/* 0.9초: [나의 선택] 하이라이트 */}
                <div
                  className={`rounded-xl bg-[#1E293B] border border-amber-400/35 px-3 py-2 text-xs sm:text-sm text-slate-100 transition-all duration-500 ${
                    showChoice
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <span className="font-extrabold text-amber-300 mr-1.5">
                    [나의 선택]
                  </span>
                  <span className="font-bold">{entry.choiceText}</span>
                </div>

                {/* 1.5초: 결과 스토리 + 스탯 증감 배지 */}
                <div
                  className={`space-y-2 transition-all duration-500 ${
                    showOutcome
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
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
            </div>
          ) : (
            /* ===== 최종 최후 / 엔딩 클라이맥스 피날레 슬라이드 ===== */
            <div className="p-3.5 sm:p-5 space-y-3.5">
              <div className="relative rounded-2xl overflow-hidden border border-amber-500/50 shadow-2xl bg-slate-950">
                <div
                  className="w-full will-change-transform"
                  style={{ transform: `scale(${kenBurnsScale})` }}
                >
                  <PirateSceneSVG
                    sceneType={ending?.sceneType ?? 'ending_glory'}
                    regionId={regionId}
                    shipLevel={finalShipLevel}
                    sailStyle={sailStyle}
                    locationBadge={ending?.locationBadge}
                    hideShipBadge={Boolean(ending?.isLandDeath)}
                    noFrame
                    className="w-full aspect-video"
                  />
                </div>

                {/* 비장한 영화 엔딩 암막 비네트 + 중앙 타이포그래피 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B14] via-black/45 to-black/55 z-20"
                />

                <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center text-center px-4 sm:px-6">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase mb-2.5 border ${
                      ending?.isGlory
                        ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                        : 'bg-rose-600/25 border-rose-400/60 text-rose-200'
                    }`}
                  >
                    {ending?.isGlory ? (
                      <Crown className="w-3.5 h-3.5" />
                    ) : (
                      <Skull className="w-3.5 h-3.5" />
                    )}
                    {ending?.isGlory ? 'GRAND FINALE · 전설의 완주' : 'FINAL EPITAPH · 비극의 종착'}
                  </span>

                  <div
                    className={`transition-all duration-500 ${
                      showTitle
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-2'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-bold text-amber-300 mb-1">
                      {pirateFullName} · {resolvedAge}세 ({logs.length}턴 생존)
                    </div>
                    <h3 className="text-lg sm:text-2xl font-black text-[#FFFFFF] drop-shadow-md leading-snug">
                      {endingTitle}
                    </h3>
                  </div>

                  {ending?.deathReason && (
                    <div
                      className={`mt-2.5 px-3.5 py-1.5 rounded-xl bg-rose-950/85 border border-rose-500/60 text-rose-200 text-xs sm:text-sm font-extrabold transition-all duration-500 ${
                        showChoice
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-2'
                      }`}
                    >
                      사망 원인: {ending.deathReason}
                    </div>
                  )}

                  {!ending?.deathReason && (
                    <div
                      className={`mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-amber-200 transition-all duration-500 ${
                        showChoice
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-2'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {ending?.subtitle}
                    </div>
                  )}
                </div>
              </div>

              {ending?.summary && (
                <p
                  className={`text-center text-xs sm:text-sm text-slate-300 leading-relaxed px-2 transition-all duration-500 ${
                    showOutcome
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  {ending.summary}
                </p>
              )}

              {/* 피날레 재생 완료 시 [회상 다시 재생] & [닫기] 버튼 등장 */}
              <div
                onClick={(e) => e.stopPropagation()}
                className={`flex items-center justify-center gap-2.5 pt-1 transition-all duration-500 ${
                  finaleFinished || isPaused
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2 pointer-events-none'
                }`}
              >
                <button
                  type="button"
                  onClick={handleReplayRestart}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-105 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  회상 다시 재생
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-2xl bg-[#1E293B] hover:bg-slate-700 border border-slate-600 text-[#F1F5F9] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  닫기
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
