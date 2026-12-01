'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Anchor,
  Compass,
  Coins,
  Shield,
  Users,
  Skull,
  Dices,
  BookOpen,
  ChevronRight,
  RotateCcw,
  Copy,
  Check,
  Award,
  AlertTriangle,
  Sparkles,
  User,
} from 'lucide-react';
import PirateSceneSVG from './PirateSceneSVG';
import {
  SEA_REGIONS,
  PIRATE_BACKGROUNDS,
  clampPct,
  generateInitialSetup,
  pickNextPirateEvent,
  rollChoiceOutcome,
  evaluatePirateEnding,
  type SeaRegionSpec,
  type PirateBackgroundSpec,
  type PirateEvent,
  type OutcomeTier,
  type EventOutcomeDetail,
  type PirateEndingResult,
} from './pirateData';

type Phase = 'idle' | 'rolling' | 'ready' | 'playing' | 'ending';

interface LogEntry {
  age: number;
  title: string;
  tierLabel: string;
  text: string;
}

const RISK_BADGE_STYLES: Record<string, string> = {
  낮음: 'bg-emerald-100 text-emerald-700',
  보통: 'bg-sky-100 text-sky-700',
  높음: 'bg-amber-100 text-amber-800',
  도박수: 'bg-rose-100 text-rose-700',
};

const TIER_STYLES: Record<OutcomeTier, string> = {
  great_success: 'bg-emerald-600 text-white',
  success: 'bg-indigo-600 text-white',
  fail: 'bg-amber-600 text-white',
  critical_fail: 'bg-rose-600 text-white',
};

function DeltaChip({ label, val }: { label: string; val: number }) {
  if (val === 0) return null;
  const pos = val > 0;
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
        pos ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
      }`}
    >
      {label} {pos ? `+${val}` : val}
    </span>
  );
}

export default function PirateSurvivalGame() {
  const [phase, setPhase] = useState<Phase>('idle');

  // 초기 출항 정보
  const [age, setAge] = useState(22);
  const [startAge, setStartAge] = useState(22);
  const [region, setRegion] = useState<SeaRegionSpec>(SEA_REGIONS[0]);
  const [background, setBackground] = useState<PirateBackgroundSpec>(
    PIRATE_BACKGROUNDS[0]
  );
  const [slotStep, setSlotStep] = useState(0);

  // 스탯
  const [gold, setGold] = useState(120);
  const [hull, setHull] = useState(80);
  const [loyalty, setLoyalty] = useState(70);
  const [infamy, setInfamy] = useState(20);

  // 턴 진행
  const [turn, setTurn] = useState(1);
  const [currentEvent, setCurrentEvent] = useState<PirateEvent | null>(null);
  const [isRollingDice, setIsRollingDice] = useState(false);
  const [selectedChoiceText, setSelectedChoiceText] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<{
    tier: OutcomeTier;
    tierLabel: string;
    finalChance: number;
    rollNumber: number;
    detail: EventOutcomeDetail;
  } | null>(null);
  const [deathReason, setDeathReason] = useState<'hull' | 'loyalty' | 'gold' | null>(
    null
  );
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [ending, setEnding] = useState<PirateEndingResult | null>(null);

  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const usedIdsRef = useRef<Set<string>>(new Set());
  const rollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAllTimers = useCallback(() => {
    if (rollIntervalRef.current) {
      clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
    }
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [clearAllTimers]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  };

  // 출항 슬롯머신 뽑기
  const startVoyageRoll = () => {
    clearAllTimers();
    const setup = generateInitialSetup();

    setPhase('rolling');
    setSlotStep(0);
    setLogs([]);
    setOutcome(null);
    setDeathReason(null);
    setEnding(null);
    setCopied(false);
    usedIdsRef.current = new Set();

    let locked = 0;
    rollIntervalRef.current = setInterval(() => {
      if (locked < 1) {
        setAge(15 + Math.floor(Math.random() * 31));
      }
      if (locked < 2) {
        setRegion(SEA_REGIONS[Math.floor(Math.random() * SEA_REGIONS.length)]);
      }
      if (locked < 3) {
        setBackground(
          PIRATE_BACKGROUNDS[
            Math.floor(Math.random() * PIRATE_BACKGROUNDS.length)
          ]
        );
      }
    }, 65);

    const t1 = setTimeout(() => {
      locked = 1;
      setAge(setup.age);
      setStartAge(setup.age);
      setSlotStep(1);
    }, 320);

    const t2 = setTimeout(() => {
      locked = 2;
      setRegion(setup.region);
      setSlotStep(2);
    }, 660);

    const t3 = setTimeout(() => {
      locked = 3;
      setBackground(setup.background);
      setSlotStep(3);
    }, 980);

    const t4 = setTimeout(() => {
      clearAllTimers();
      setAge(setup.age);
      setStartAge(setup.age);
      setRegion(setup.region);
      setBackground(setup.background);
      setGold(setup.gold);
      setHull(setup.hull);
      setLoyalty(setup.loyalty);
      setInfamy(setup.infamy);
      setSlotStep(4);
      setPhase('ready');
    }, 1260);

    timersRef.current = [t1, t2, t3, t4];
  };

  const beginFirstTurn = () => {
    const first = pickNextPirateEvent({
      regionId: region.id,
      usedIds: usedIdsRef.current,
      loyalty,
      infamy,
    });
    usedIdsRef.current.add(first.id);

    setTurn(1);
    setCurrentEvent(first);
    setOutcome(null);
    setSelectedChoiceText(null);
    setDeathReason(null);
    setPhase('playing');
  };

  const handleChoose = (choiceIndex: number) => {
    if (!currentEvent || isRollingDice || outcome) return;
    const choice = currentEvent.choices[choiceIndex];
    setSelectedChoiceText(choice.text);
    setIsRollingDice(true);

    const rollTimer = setTimeout(() => {
      const rolled = rollChoiceOutcome(choice, { gold, hull, loyalty, infamy });
      const eff = rolled.detail.effects;

      const nextGold = gold + eff.gold;
      const nextHull = clampPct(hull + eff.hull);
      const nextLoyalty = clampPct(loyalty + eff.loyalty);
      const nextInfamy = Math.max(0, infamy + eff.infamy);
      const nextAge = age + eff.ageDelta;

      setGold(nextGold);
      setHull(nextHull);
      setLoyalty(nextLoyalty);
      setInfamy(nextInfamy);
      setAge(nextAge);
      setOutcome(rolled);
      setIsRollingDice(false);

      setLogs((prev) => [
        ...prev,
        {
          age,
          title: currentEvent.title,
          tierLabel: rolled.tierLabel,
          text: rolled.detail.text,
        },
      ]);

      if (nextHull <= 0) {
        setDeathReason('hull');
      } else if (nextLoyalty <= 0) {
        setDeathReason('loyalty');
      } else if (nextGold <= 0) {
        setDeathReason('gold');
      }
    }, 420);

    timersRef.current.push(rollTimer);
  };

  const finishWithReason = (reason: 'hull' | 'loyalty' | 'gold' | 'retired') => {
    const res = evaluatePirateEnding({
      reason,
      gold,
      infamy,
      age,
      regionName: region.name,
    });
    setEnding(res);
    setPhase('ending');
  };

  const handleNextTurn = () => {
    if (deathReason) {
      finishWithReason(deathReason);
      return;
    }
    if (age >= 65) {
      finishWithReason('retired');
      return;
    }

    const nextEvt = pickNextPirateEvent({
      regionId: region.id,
      usedIds: usedIdsRef.current,
      loyalty,
      infamy,
    });
    usedIdsRef.current.add(nextEvt.id);
    setTurn((t) => t + 1);
    setCurrentEvent(nextEvt);
    setOutcome(null);
    setSelectedChoiceText(null);
  };

  const handleCopyResult = async () => {
    if (!ending) return;
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = [
      '[브레인픽 해적으로 살아남기 항해 결산]',
      '',
      `출항: ${startAge}세 · ${region.name} (${background.name})`,
      `엔딩: ${ending.title} (${ending.subtitle})`,
      `최종 스탯: 은화 ${gold}냥 / 내구도 ${hull}% / 충성도 ${loyalty}% / 악명 ${infamy}`,
      `총 항해: ${age - startAge}년 (${logs.length}개 사건 돌파)`,
      '',
      `나도 출항하기: ${url}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    showToast('항해 결과가 복사되었어요!');
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className="max-w-xl mx-auto min-h-[calc(100dvh-230px)] flex flex-col justify-between pb-4">
      {/* ===== 1. 시작 화면 ===== */}
      {phase === 'idle' && (
        <div className="py-4 text-center animate-fade-in-up">
          <PirateSceneSVG sceneType="voyage" regionId="ea" />

          <div className="mt-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold mb-2.5">
              <Anchor className="w-3.5 h-3.5" />
              동서양 실제 세계사 기반 해양 생존 게임
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2.5 tracking-tight">
              당신은 거친 바다에서 살아남을 수 있을까?
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6">
              1550년 조선 남해안 거북선 앞바다부터 1715년 카리브해, 1805년 정일수 대함대까지!
              <br />
              출항 나이와 해역, 출신 배경이 랜덤으로 정해지며 매 턴 주사위 확률로 운명이 갈립니다.
            </p>

            <button
              type="button"
              onClick={startVoyageRoll}
              className="px-9 py-4 bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 text-white rounded-2xl font-extrabold text-base hover:opacity-95 active:scale-[0.98] transition-all shadow-lg shadow-indigo-200 inline-flex items-center gap-2 cursor-pointer"
            >
              <Compass className="w-5 h-5" />
              출항하기
            </button>
          </div>
        </div>
      )}

      {/* ===== 2. 출항 슬롯머신 & 출발 준비 ===== */}
      {(phase === 'rolling' || phase === 'ready') && (
        <div className="py-2 space-y-4 animate-fade-in-up">
          <PirateSceneSVG
            sceneType={region.id === 'ea' ? 'eastern_fleet' : 'voyage'}
            regionId={region.id}
          />

          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-extrabold">
              <Dices className="w-3.5 h-3.5" />
              {phase === 'rolling'
                ? '운명의 뱃길을 추첨하는 중...'
                : '출항 준비 완료!'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div
              className={`rounded-2xl border p-3.5 transition-all ${
                slotStep >= 1
                  ? 'bg-indigo-50/70 border-indigo-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 mb-1">
                <User className="w-3.5 h-3.5" />
                출항 나이
              </div>
              <div className="text-lg font-black text-slate-800">{age}세</div>
              <div className="text-[11px] text-slate-500">
                {age <= 24 ? '젊은 패기 (내구도 유리)' : '노련한 뱃사람 (은화·악명 유리)'}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-3.5 transition-all ${
                slotStep >= 2
                  ? 'bg-amber-50/70 border-amber-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700 mb-1">
                <Compass className="w-3.5 h-3.5" />
                출항 해역
              </div>
              <div className="text-sm font-black text-slate-800 leading-snug">
                {region.name}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                {region.eraLabel}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-3.5 transition-all ${
                slotStep >= 3
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 mb-1">
                <Anchor className="w-3.5 h-3.5" />
                출신 배경
              </div>
              <div className="text-sm font-black text-slate-800 leading-snug">
                {background.name}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                {slotStep >= 3 ? background.desc : '추첨 중...'}
              </div>
            </div>
          </div>

          {phase === 'ready' && (
            <div className="space-y-3 animate-fade-in-up">
              <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3 text-xs text-slate-600 leading-relaxed">
                <strong>{region.eraLabel}</strong> — {region.desc}
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-amber-700">은화</div>
                  <div className="text-sm font-black text-amber-950">{gold}</div>
                </div>
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-sky-700">내구도</div>
                  <div className="text-sm font-black text-sky-950">{hull}%</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-emerald-700">충성도</div>
                  <div className="text-sm font-black text-emerald-950">{loyalty}%</div>
                </div>
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-rose-700">악명</div>
                  <div className="text-sm font-black text-rose-950">{infamy}</div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={beginFirstTurn}
                  className="flex-1 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-indigo-200 active:scale-[0.98] transition-all cursor-pointer"
                >
                  돛을 올려라! 항해 시작
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={startVoyageRoll}
                  className="py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  다시 뽑기
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== 3. 본 게임 항해 진행 ===== */}
      {phase === 'playing' && currentEvent && (
        <div className="space-y-3">
          {/* 상단 16:9 SVG 장면 뷰어 */}
          <div className="relative">
            <PirateSceneSVG
              sceneType={currentEvent.sceneType}
              regionId={region.id}
            />
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[10px] font-extrabold">
                {turn}번째 항해 · {age}세
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-amber-200 text-[10px] font-bold">
                {currentEvent.era}
              </span>
            </div>
          </div>

          {/* 4대 스탯 바 */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            <div className="bg-amber-50 border border-amber-200/80 rounded-xl px-2 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-amber-700">
                <Coins className="w-3 h-3" />
                은화
              </div>
              <div className="text-xs sm:text-sm font-black text-amber-950 tabular-nums">
                {gold}
              </div>
            </div>

            <div className="bg-sky-50 border border-sky-200/80 rounded-xl px-2 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-sky-700">
                <Shield className="w-3 h-3" />
                내구도
              </div>
              <div
                className={`text-xs sm:text-sm font-black tabular-nums ${
                  hull <= 25 ? 'text-rose-600' : 'text-sky-950'
                }`}
              >
                {hull}%
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl px-2 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-emerald-700">
                <Users className="w-3 h-3" />
                충성도
              </div>
              <div
                className={`text-xs sm:text-sm font-black tabular-nums ${
                  loyalty <= 25 ? 'text-rose-600' : 'text-emerald-950'
                }`}
              >
                {loyalty}%
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-200/80 rounded-xl px-2 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-rose-700">
                <Skull className="w-3 h-3" />
                악명
              </div>
              <div className="text-xs sm:text-sm font-black text-rose-950 tabular-nums">
                {infamy}
              </div>
            </div>
          </div>

          {/* 이벤트 본문 & 선택지 카드 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
            <div>
              <div className="text-[11px] font-bold text-indigo-600 mb-0.5">
                {currentEvent.region}
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-800 leading-snug mb-1.5">
                {currentEvent.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {currentEvent.description}
              </p>
            </div>

            {/* 실제 역사 기록 노트 */}
            <div className="bg-amber-50/60 border border-amber-200/70 rounded-xl p-2.5 text-[11px] text-amber-950 leading-relaxed flex items-start gap-2">
              <BookOpen className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
              <span>{currentEvent.historyNote}</span>
            </div>

            {/* 주사위 굴림 중 */}
            {isRollingDice && (
              <div className="py-5 text-center animate-pulse">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-xs sm:text-sm font-extrabold">
                  <Dices className="w-4 h-4 animate-spin" />
                  주사위 판정 중... ({selectedChoiceText})
                </div>
              </div>
            )}

            {/* 선택지 버튼 (아직 미선택 시) */}
            {!isRollingDice && !outcome && (
              <div className="space-y-2 pt-1">
                {currentEvent.choices.map((c, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChoose(idx)}
                    className="w-full text-left px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 transition-all active:scale-[0.99] flex items-center justify-between gap-2.5 cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                      {c.text}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        RISK_BADGE_STYLES[c.riskLevel] ?? 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      위험: {c.riskLevel}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* 판정 결과 표시 */}
            {outcome && (
              <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 space-y-2.5 animate-scale-in">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black ${
                      TIER_STYLES[outcome.tier]
                    }`}
                  >
                    {outcome.tierLabel}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                    성공률 {outcome.finalChance}% · 주사위 {outcome.rollNumber}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                  {outcome.detail.text}
                </p>

                <div className="flex items-center flex-wrap gap-1.5">
                  <DeltaChip label="은화" val={outcome.detail.effects.gold} />
                  <DeltaChip label="내구도" val={outcome.detail.effects.hull} />
                  <DeltaChip label="충성도" val={outcome.detail.effects.loyalty} />
                  <DeltaChip label="악명" val={outcome.detail.effects.infamy} />
                  <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold">
                    +{outcome.detail.effects.ageDelta}년 경과
                  </span>
                </div>

                {deathReason && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {deathReason === 'hull'
                        ? '함선 내구도가 0%가 되어 배가 가라앉고 있습니다!'
                        : deathReason === 'loyalty'
                        ? '선원 충성도가 0%가 되어 반란이 일어났습니다!'
                        : '은화가 바닥나 파산했습니다!'}
                    </span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleNextTurn}
                    className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
                  >
                    {deathReason
                      ? '최후 결산 보기'
                      : age >= 65
                      ? '명예로운 은퇴 결산 보기'
                      : '다음 해역으로 항해 계속'}
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {!deathReason && age >= 55 && age < 65 && (
                    <button
                      type="button"
                      onClick={() => finishWithReason('retired')}
                      className="py-3 px-4 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Award className="w-4 h-4" />
                      지금 은퇴하기
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 항해 연대기 요약 */}
          {logs.length > 0 && (
            <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3">
              <div className="text-[11px] font-extrabold text-slate-400 mb-1.5">
                항해 일지 ({logs.length}건)
              </div>
              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {[...logs].reverse().map((l, idx) => (
                  <div
                    key={idx}
                    className="text-[11px] border-l-2 border-indigo-300 pl-2"
                  >
                    <span className="font-bold text-slate-700">
                      {l.age}세 · [{l.tierLabel}] {l.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== 4. 엔딩 결산 화면 ===== */}
      {phase === 'ending' && ending && (
        <div className="space-y-4 py-2 animate-scale-in">
          <PirateSceneSVG sceneType={ending.sceneType} regionId={region.id} />

          <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 p-5 sm:p-6 text-center space-y-4">
            <div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold mb-2 ${
                  ending.isGlory
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {ending.isGlory ? (
                  <Sparkles className="w-3.5 h-3.5" />
                ) : (
                  <Skull className="w-3.5 h-3.5" />
                )}
                {ending.subtitle}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
                {ending.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {ending.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-amber-50 rounded-xl p-2.5 border border-amber-200/70">
                <div className="text-[10px] font-bold text-amber-700">최종 은화</div>
                <div className="text-sm font-black text-amber-950">{gold}냥</div>
              </div>
              <div className="bg-sky-50 rounded-xl p-2.5 border border-sky-200/70">
                <div className="text-[10px] font-bold text-sky-700">함선 내구도</div>
                <div className="text-sm font-black text-sky-950">{hull}%</div>
              </div>
              <div className="bg-emerald-50 rounded-xl p-2.5 border border-emerald-200/70">
                <div className="text-[10px] font-bold text-emerald-700">선원 충성도</div>
                <div className="text-sm font-black text-emerald-950">{loyalty}%</div>
              </div>
              <div className="bg-rose-50 rounded-xl p-2.5 border border-rose-200/70">
                <div className="text-[10px] font-bold text-rose-700">최종 악명</div>
                <div className="text-sm font-black text-rose-950">{infamy}</div>
              </div>
            </div>

            <div className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              출항 기록: <strong>{startAge}세</strong> · {region.name} ·{' '}
              {background.name} ({age - startAge}년 항해, {logs.length}개 사건)
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleCopyResult}
                className="flex-1 py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? '복사 완료!' : '결과 복사하기'}
              </button>
              <button
                type="button"
                onClick={startVoyageRoll}
                className="py-3.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                새 항해 출항하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 토스트 알림 */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 animate-toast pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur-sm text-white px-5 py-2.5 rounded-full shadow-lg text-xs sm:text-sm font-bold whitespace-nowrap">
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}
