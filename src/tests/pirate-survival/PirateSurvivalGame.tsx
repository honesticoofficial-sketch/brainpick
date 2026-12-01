'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Anchor,
  Compass,
  Coins,
  HeartPulse,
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
  Wrench,
  ArrowUpCircle,
} from 'lucide-react';
import PirateSceneSVG from './PirateSceneSVG';
import {
  SEA_REGIONS,
  PIRATE_BACKGROUNDS,
  SHIP_UPGRADES,
  clampStat,
  generateInitialSetup,
  pickNextPirateEvent,
  rollChoiceOutcome,
  evaluatePirateEnding,
  type SeaRegionSpec,
  type PirateBackgroundSpec,
  type PirateEvent,
  type OutcomeTier,
  type RolledChoiceResult,
  type PirateEndingResult,
} from './pirateData';

type Phase = 'idle' | 'rolling' | 'ready' | 'playing' | 'ending';

interface LogEntry {
  age: number;
  title: string;
  tierLabel: string;
  text: string;
}

const TIER_STYLES: Record<OutcomeTier, string> = {
  great_success: 'bg-amber-500 text-amber-950',
  success: 'bg-indigo-600 text-white',
  heavy_damage: 'bg-orange-600 text-white',
  instant_death: 'bg-rose-700 text-white',
};

function getRiskBadgeClass(risk: string): string {
  if (risk.includes('극한')) return 'bg-rose-600 text-white';
  if (risk.includes('높음')) return 'bg-rose-100 text-rose-700 border border-rose-200';
  if (risk.includes('보통')) return 'bg-sky-100 text-sky-700';
  return 'bg-emerald-100 text-emerald-700';
}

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

  // 5대 스탯 + 함선 등급
  const [gold, setGold] = useState(140);
  const [hp, setHp] = useState(85);
  const [hull, setHull] = useState(85);
  const [shipLevel, setShipLevel] = useState<1 | 2 | 3>(1);
  const [loyalty, setLoyalty] = useState(70);
  const [infamy, setInfamy] = useState(20);

  // 턴 진행 & 연출
  const [turn, setTurn] = useState(1);
  const [currentEvent, setCurrentEvent] = useState<PirateEvent | null>(null);
  const [isRollingDice, setIsRollingDice] = useState(false);
  const [selectedChoiceText, setSelectedChoiceText] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<RolledChoiceResult | null>(null);
  const [deathReason, setDeathReason] = useState<{
    type: 'hp' | 'hull' | 'loyalty' | 'gold' | 'instant_death';
    text?: string;
  } | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [ending, setEnding] = useState<PirateEndingResult | null>(null);

  // 타격감(Juice) 연출 상태
  const [screenShake, setScreenShake] = useState(false);
  const [bloodVignette, setBloodVignette] = useState(false);
  const [goldGlow, setGoldGlow] = useState(false);

  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const usedIdsRef = useRef<Set<string>>(new Set());
  const rollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const maxHull = SHIP_UPGRADES[shipLevel].maxHull;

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

  const triggerJuice = (kind: 'damage' | 'gold') => {
    if (kind === 'damage') {
      setScreenShake(true);
      setBloodVignette(true);
      const t = setTimeout(() => {
        setScreenShake(false);
        setBloodVignette(false);
      }, 650);
      timersRef.current.push(t);
    } else {
      setGoldGlow(true);
      const t = setTimeout(() => setGoldGlow(false), 1100);
      timersRef.current.push(t);
    }
  };

  // 출항 슬롯머신 뽑기
  const startVoyageRoll = () => {
    clearAllTimers();
    const setup = generateInitialSetup();

    setPhase('rolling');
    setSlotStep(0);
    setShipLevel(1);
    setLogs([]);
    setOutcome(null);
    setDeathReason(null);
    setEnding(null);
    setCopied(false);
    setScreenShake(false);
    setBloodVignette(false);
    setGoldGlow(false);
    usedIdsRef.current = new Set();

    let locked = 0;
    rollIntervalRef.current = setInterval(() => {
      if (locked < 1) setAge(15 + Math.floor(Math.random() * 31));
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
      setHp(setup.hp);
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

  // 선단 정비 & 육성 액션 3종
  const handleRepairHull = () => {
    if (gold < 30 || hull >= maxHull || isRollingDice || deathReason) return;
    setGold((g) => g - 30);
    setHull((h) => clampStat(h + 25, maxHull));
    showToast('선체 수리 완료! 내구도 +25');
  };

  const handleRewardCrew = () => {
    if (
      gold < 25 ||
      (loyalty >= 100 && hp >= 100) ||
      isRollingDice ||
      deathReason
    ) {
      return;
    }
    setGold((g) => g - 25);
    setLoyalty((l) => clampStat(l + 20, 100));
    setHp((p) => clampStat(p + 15, 100));
    showToast('선원 포상 및 휴식! 충성도 +20 · 체력 +15');
  };

  const handleUpgradeShip = () => {
    if (gold < 120 || shipLevel >= 3 || isRollingDice || deathReason) return;
    const nextLvl = (shipLevel + 1) as 2 | 3;
    const nextMaxHull = SHIP_UPGRADES[nextLvl].maxHull;
    setGold((g) => g - 120);
    setShipLevel(nextLvl);
    setHull((h) => clampStat(h + 20, nextMaxHull));
    triggerJuice('gold');
    showToast(`${SHIP_UPGRADES[nextLvl].name} 개조 완료!`);
  };

  // 선택지 주사위 판정 (0.6초 긴장 연출)
  const handleChoose = (choiceIndex: number) => {
    if (!currentEvent || isRollingDice || outcome) return;
    const choice = currentEvent.choices[choiceIndex];
    setSelectedChoiceText(choice.text);
    setIsRollingDice(true);

    const rollTimer = setTimeout(() => {
      const rolled = rollChoiceOutcome(choice, {
        gold,
        hp,
        hull,
        loyalty,
        infamy,
        shipLevel,
        turn,
      });

      setOutcome(rolled);
      setIsRollingDice(false);

      if (rolled.tier === 'instant_death' && rolled.deathDetail) {
        triggerJuice('damage');
        setDeathReason({
          type: 'instant_death',
          text: rolled.deathDetail.deathReason,
        });
        setLogs((prev) => [
          ...prev,
          {
            age,
            title: currentEvent.title,
            tierLabel: rolled.tierLabel,
            text: rolled.deathDetail?.text || '',
          },
        ]);
        return;
      }

      if (rolled.survivalDetail) {
        const eff = rolled.survivalDetail.effects;
        const nextGold = gold + eff.gold;
        const nextHp = clampStat(hp + eff.hp, 100);
        const nextHull = clampStat(hull + eff.hull, maxHull);
        const nextLoyalty = clampStat(loyalty + eff.loyalty, 100);
        const nextInfamy = Math.max(0, infamy + eff.infamy);
        const nextAge = age + eff.ageDelta;

        setGold(nextGold);
        setHp(nextHp);
        setHull(nextHull);
        setLoyalty(nextLoyalty);
        setInfamy(nextInfamy);
        setAge(nextAge);

        if (rolled.tier === 'great_success') triggerJuice('gold');
        if (rolled.tier === 'heavy_damage') triggerJuice('damage');

        setLogs((prev) => [
          ...prev,
          {
            age,
            title: currentEvent.title,
            tierLabel: rolled.tierLabel,
            text: rolled.survivalDetail?.text || '',
          },
        ]);

        if (nextHp <= 0) {
          triggerJuice('damage');
          setDeathReason({ type: 'hp' });
        } else if (nextHull <= 0) {
          triggerJuice('damage');
          setDeathReason({ type: 'hull' });
        } else if (nextLoyalty <= 0) {
          triggerJuice('damage');
          setDeathReason({ type: 'loyalty' });
        } else if (nextGold <= 0) {
          triggerJuice('damage');
          setDeathReason({ type: 'gold' });
        }
      }
    }, 600);

    timersRef.current.push(rollTimer);
  };

  const finishWithReason = (
    reason: 'hp' | 'hull' | 'loyalty' | 'gold' | 'instant_death' | 'retired',
    deathReasonText?: string
  ) => {
    const res = evaluatePirateEnding({
      reason,
      deathReasonText,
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
      finishWithReason(deathReason.type, deathReason.text);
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
    const shipName = SHIP_UPGRADES[shipLevel].name;

    // 이모지 없이 깔끔한 줄바꿈 텍스트 포맷
    const lines = [
      '[브레인픽 해적으로 살아남기 항해 결산]',
      '',
      `출항: ${startAge}세 · ${region.name} (${background.name})`,
      `결과: ${ending.title} (${ending.subtitle})`,
    ];

    if (ending.deathReason) {
      lines.push(`사망 원인: ${ending.deathReason}`);
    }

    lines.push(
      `최종 함선 등급: ${shipName}`,
      `생존 기록: ${turn}턴 생존 (${age - startAge}년 항해)`,
      `최종 스탯: 은화 ${gold}냥 / 체력 ${hp}% / 내구도 ${hull}% / 충성도 ${loyalty}% / 악명 ${infamy}`,
      '',
      `나도 출항하기: ${url}`
    );

    const text = lines.join('\n');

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
    <div
      className={`max-w-xl mx-auto min-h-[calc(100dvh-230px)] flex flex-col justify-between pb-4 ${
        screenShake ? 'animate-shake' : ''
      }`}
    >
      {/* 피격 붉은 핏빛 비네트 오버레이 */}
      {bloodVignette && (
        <div
          className="fixed inset-0 pointer-events-none z-50 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle, rgba(225,29,72,0) 45%, rgba(225,29,72,0.58) 100%)',
          }}
        />
      )}

      {/* ===== 1. 시작 화면 ===== */}
      {phase === 'idle' && (
        <div className="py-3 text-center animate-fade-in-up">
          <PirateSceneSVG sceneType="voyage" regionId="ea" shipLevel={1} />

          <div className="mt-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold mb-2.5">
              <Anchor className="w-3.5 h-3.5" />
              하드코어 세계사 해양 생존 · 육성 RPG
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2.5 tracking-tight">
              살아남고 배를 키워 전설이 되어라
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6">
              한 번의 잘못된 주사위로 즉사할 수 있는 16~19세기 거친 바다!
              <br />
              은화를 모아 선체를 수리하고 대형 전함으로 개조해 끝까지 살아남으세요.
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
        <div className="py-2 space-y-3.5 animate-fade-in-up">
          <PirateSceneSVG
            sceneType={region.id === 'ea' ? 'eastern_fleet' : 'voyage'}
            regionId={region.id}
            shipLevel={1}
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
              className={`rounded-2xl border p-3 transition-all ${
                slotStep >= 1
                  ? 'bg-indigo-50/70 border-indigo-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 mb-0.5">
                <User className="w-3.5 h-3.5" />
                출항 나이
              </div>
              <div className="text-lg font-black text-slate-800">{age}세</div>
              <div className="text-[11px] text-slate-500">
                {age <= 24 ? '젊은 패기 (체력 유리)' : '노련한 뱃사람 (은화·악명 유리)'}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-3 transition-all ${
                slotStep >= 2
                  ? 'bg-amber-50/70 border-amber-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700 mb-0.5">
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
              className={`rounded-2xl border p-3 transition-all ${
                slotStep >= 3
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 mb-0.5">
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

              <div className="grid grid-cols-5 gap-1.5">
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-rose-700">체력</div>
                  <div className="text-xs sm:text-sm font-black text-rose-950">{hp}</div>
                </div>
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-sky-700">내구도</div>
                  <div className="text-xs sm:text-sm font-black text-sky-950">{hull}</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-emerald-700">충성도</div>
                  <div className="text-xs sm:text-sm font-black text-emerald-950">{loyalty}</div>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-amber-700">은화</div>
                  <div className="text-xs sm:text-sm font-black text-amber-950">{gold}</div>
                </div>
                <div className="bg-slate-100 border border-slate-200 rounded-xl p-2 text-center">
                  <div className="text-[10px] font-bold text-slate-600">악명</div>
                  <div className="text-xs sm:text-sm font-black text-slate-900">{infamy}</div>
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
          {/* 상단 16:9 HTML5 Canvas 실시간 장면 뷰어 */}
          <div className="relative">
            <PirateSceneSVG
              sceneType={currentEvent.sceneType}
              regionId={region.id}
              shipLevel={shipLevel}
            />
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[10px] font-extrabold">
                {turn}턴 · {age}세
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-amber-200 text-[10px] font-bold">
                {currentEvent.era}
              </span>
            </div>
          </div>

          {/* 5대 하드코어 생존 스탯 바 */}
          <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
            <div className="bg-rose-50 border border-rose-200/80 rounded-xl px-1.5 py-1.5 text-center">
              <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-rose-700">
                <HeartPulse className="w-3 h-3 shrink-0" />
                체력
              </div>
              <div
                className={`text-xs sm:text-sm font-black tabular-nums ${
                  hp <= 30 ? 'text-rose-600 animate-pulse' : 'text-rose-950'
                }`}
              >
                {hp}
              </div>
            </div>

            <div className="bg-sky-50 border border-sky-200/80 rounded-xl px-1.5 py-1.5 text-center">
              <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-sky-700">
                <Shield className="w-3 h-3 shrink-0" />
                내구
              </div>
              <div
                className={`text-xs sm:text-sm font-black tabular-nums ${
                  hull <= 30 ? 'text-rose-600 animate-pulse' : 'text-sky-950'
                }`}
              >
                {hull}/{maxHull}
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl px-1.5 py-1.5 text-center">
              <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-emerald-700">
                <Users className="w-3 h-3 shrink-0" />
                충성
              </div>
              <div
                className={`text-xs sm:text-sm font-black tabular-nums ${
                  loyalty <= 30 ? 'text-rose-600 animate-pulse' : 'text-emerald-950'
                }`}
              >
                {loyalty}
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200/80 rounded-xl px-1.5 py-1.5 text-center">
              <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-amber-700">
                <Coins className="w-3 h-3 shrink-0" />
                은화
              </div>
              <div className="text-xs sm:text-sm font-black text-amber-950 tabular-nums">
                {gold}
              </div>
            </div>

            <div className="bg-slate-100 border border-slate-200/80 rounded-xl px-1.5 py-1.5 text-center">
              <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-slate-600">
                <Skull className="w-3 h-3 shrink-0" />
                악명
              </div>
              <div className="text-xs sm:text-sm font-black text-slate-900 tabular-nums">
                {infamy}
              </div>
            </div>
          </div>

          {/* 이벤트 본문 & 선택지 카드 */}
          <div
            className={`bg-white rounded-2xl border p-4 space-y-3 transition-all duration-300 ${
              goldGlow
                ? 'border-amber-400 ring-4 ring-amber-300/60 shadow-[0_0_28px_rgba(251,191,36,0.45)]'
                : 'border-slate-200 shadow-xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="text-[11px] font-bold text-indigo-600">
                  {currentEvent.region}
                </span>
                {turn >= 3 && (
                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                    해역 위협 -{Math.min(24, (turn - 2) * 3)}%
                  </span>
                )}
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

            {/* 0.6초 나침반/주사위 회전 긴장 연출 */}
            {isRollingDice && (
              <div className="py-5 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 text-amber-300 text-xs sm:text-sm font-extrabold shadow-md">
                  <Compass className="w-4 h-4 animate-spin" />
                  운명의 주사위 판정 중...
                </div>
                <div className="text-[11px] text-slate-400 mt-1.5">
                  {selectedChoiceText}
                </div>
              </div>
            )}

            {/* 선택지 버튼 */}
            {!isRollingDice && !outcome && (
              <div className="space-y-2 pt-0.5">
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
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${getRiskBadgeClass(
                        c.riskLevel
                      )}`}
                    >
                      위험도: {c.riskLevel}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* 판정 결과 표시 */}
            {outcome && (
              <div
                className={`rounded-xl border p-3.5 space-y-2.5 animate-scale-in ${
                  outcome.tier === 'instant_death'
                    ? 'bg-rose-50 border-rose-300'
                    : outcome.tier === 'great_success'
                    ? 'bg-amber-50/70 border-amber-300'
                    : 'bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black ${
                      TIER_STYLES[outcome.tier]
                    }`}
                  >
                    {outcome.tierLabel}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                    생존 확률 {outcome.finalChance}% · 주사위 {outcome.rollNumber}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                  {outcome.survivalDetail?.text || outcome.deathDetail?.text}
                </p>

                {outcome.survivalDetail && (
                  <div className="flex items-center flex-wrap gap-1.5">
                    <DeltaChip label="은화" val={outcome.survivalDetail.effects.gold} />
                    <DeltaChip label="체력" val={outcome.survivalDetail.effects.hp} />
                    <DeltaChip label="내구도" val={outcome.survivalDetail.effects.hull} />
                    <DeltaChip label="충성도" val={outcome.survivalDetail.effects.loyalty} />
                    <DeltaChip label="악명" val={outcome.survivalDetail.effects.infamy} />
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold">
                      +{outcome.survivalDetail.effects.ageDelta}년 경과
                    </span>
                  </div>
                )}

                {deathReason && (
                  <div className="p-2.5 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-xs font-extrabold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                    <span>
                      {deathReason.type === 'instant_death'
                        ? `즉사 판정: ${deathReason.text}`
                        : deathReason.type === 'hp'
                        ? '선장 체력(HP)이 0이 되어 쓰러졌습니다!'
                        : deathReason.type === 'hull'
                        ? '함선 내구도가 0이 되어 침몰했습니다!'
                        : deathReason.type === 'loyalty'
                        ? '선원 충성도가 0이 되어 반란으로 처형되었습니다!'
                        : '은화가 바닥나 파산 체포되었습니다!'}
                    </span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleNextTurn}
                    className={`flex-1 py-3 px-4 rounded-xl text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition-all cursor-pointer ${
                      deathReason
                        ? 'bg-rose-700 hover:bg-rose-800'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {deathReason
                      ? '사망 결산 및 묘비명 보기'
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

          {/* 선단 정비 & 육성 패널 (사망 상태가 아닐 때 상시 활용 가능) */}
          {!deathReason && (
            <div className="bg-slate-50 rounded-2xl border border-slate-200/90 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold text-slate-600 flex items-center gap-1">
                  <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                  선단 정비 및 함선 육성 ({SHIP_UPGRADES[shipLevel].name})
                </span>
                <span className="text-[10px] font-bold text-slate-400">
                  전투·도주 +{SHIP_UPGRADES[shipLevel].chanceBonus}%
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={handleRepairHull}
                  disabled={gold < 30 || hull >= maxHull || isRollingDice}
                  className="p-2 rounded-xl border border-sky-200 bg-white hover:bg-sky-50 disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
                >
                  <div className="text-[11px] font-extrabold text-sky-800 flex items-center gap-1">
                    <Shield className="w-3 h-3 shrink-0" />
                    선체 수리
                  </div>
                  <div className="text-[10px] font-bold text-slate-500 mt-0.5">
                    -30은화 → 내구 +25
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleRewardCrew}
                  disabled={
                    gold < 25 || (loyalty >= 100 && hp >= 100) || isRollingDice
                  }
                  className="p-2 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
                >
                  <div className="text-[11px] font-extrabold text-emerald-800 flex items-center gap-1">
                    <Users className="w-3 h-3 shrink-0" />
                    포상·휴식
                  </div>
                  <div className="text-[10px] font-bold text-slate-500 mt-0.5">
                    -25은화 → 충성+20·HP+15
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleUpgradeShip}
                  disabled={gold < 120 || shipLevel >= 3 || isRollingDice}
                  className="p-2 rounded-xl border border-amber-300 bg-amber-50/70 hover:bg-amber-100 disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
                >
                  <div className="text-[11px] font-extrabold text-amber-900 flex items-center gap-1">
                    <ArrowUpCircle className="w-3 h-3 shrink-0" />
                    {shipLevel >= 3 ? '개조 완료' : '함선 개조'}
                  </div>
                  <div className="text-[10px] font-bold text-amber-800/80 mt-0.5">
                    {shipLevel >= 3
                      ? 'Lv.3 최고 등급'
                      : `-120은화 → Lv.${shipLevel + 1}`}
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* 항해 연대기 요약 */}
          {logs.length > 0 && (
            <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3">
              <div className="text-[11px] font-extrabold text-slate-400 mb-1.5">
                항해 일지 ({logs.length}건)
              </div>
              <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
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

      {/* ===== 4. 엔딩 결산 & 사망 묘비명 카드 ===== */}
      {phase === 'ending' && ending && (
        <div className="space-y-4 py-2 animate-scale-in">
          <PirateSceneSVG
            sceneType={ending.sceneType}
            regionId={region.id}
            shipLevel={shipLevel}
          />

          <div
            className={`rounded-3xl shadow-xl p-5 sm:p-6 text-center space-y-4 ${
              ending.isGlory
                ? 'bg-white border-2 border-amber-300 ring-4 ring-amber-200/50'
                : 'bg-slate-950 text-white border-2 border-rose-600 ring-4 ring-rose-600/30'
            }`}
          >
            <div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold mb-2 ${
                  ending.isGlory
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-rose-600/25 border border-rose-500 text-rose-200'
                }`}
              >
                {ending.isGlory ? (
                  <Sparkles className="w-3.5 h-3.5" />
                ) : (
                  <Skull className="w-3.5 h-3.5" />
                )}
                {ending.subtitle}
              </div>

              <h2
                className={`text-xl sm:text-2xl font-black mb-2 ${
                  ending.isGlory ? 'text-slate-900' : 'text-white'
                }`}
              >
                {ending.title}
              </h2>

              {ending.deathReason && (
                <div className="mb-3 p-3 rounded-2xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs sm:text-sm font-extrabold">
                  사망 원인: {ending.deathReason}
                </div>
              )}

              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  ending.isGlory ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                {ending.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
              <div
                className={`rounded-xl p-2.5 border ${
                  ending.isGlory
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="text-[10px] font-bold opacity-70">최종 함선 등급</div>
                <div className="text-xs font-black mt-0.5">
                  {SHIP_UPGRADES[shipLevel].name}
                </div>
              </div>

              <div
                className={`rounded-xl p-2.5 border ${
                  ending.isGlory
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="text-[10px] font-bold opacity-70">생존 턴 수</div>
                <div className="text-xs font-black mt-0.5">
                  {turn}턴 ({age - startAge}년 항해)
                </div>
              </div>

              <div
                className={`rounded-xl p-2.5 border col-span-2 sm:col-span-1 ${
                  ending.isGlory
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="text-[10px] font-bold opacity-70">최종 은화 · 악명</div>
                <div className="text-xs font-black mt-0.5">
                  {gold}냥 · 악명 {infamy}
                </div>
              </div>
            </div>

            <div
              className={`text-xs rounded-xl p-3 border ${
                ending.isGlory
                  ? 'text-slate-500 bg-slate-50 border-slate-200/70'
                  : 'text-slate-300 bg-slate-900/90 border-slate-800'
              }`}
            >
              출항 기록: <strong>{startAge}세</strong> · {region.name} ·{' '}
              {background.name}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleCopyResult}
                className={`flex-1 py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all cursor-pointer ${
                  ending.isGlory
                    ? 'bg-slate-900 hover:bg-slate-800 text-white'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-300" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? '복사 완료!' : '결과 복사하기'}
              </button>
              <button
                type="button"
                onClick={startVoyageRoll}
                className={`py-3.5 px-5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer ${
                  ending.isGlory
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
                }`}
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
