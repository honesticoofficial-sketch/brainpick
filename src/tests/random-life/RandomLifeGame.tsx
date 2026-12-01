'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dices,
  Sparkles,
  Globe,
  Home,
  Coins,
  HeartPulse,
  Smile,
  Briefcase,
  Trophy,
  Quote,
  Share2,
  RotateCcw,
  ChevronRight,
  AlertTriangle,
  Check,
  Clock,
} from 'lucide-react';
import {
  LIFE_DATA,
  AGE_STAGES,
  clampStat,
  pickWeighted,
  pickRandomTraits,
  pickEventForAge,
  resolveOutcome,
  formatNetWorth,
  pickFinalJob,
  buildThreadsShareText,
  type CountrySpec,
  type BackgroundSpec,
  type TraitSpec,
  type LifeEventSpec,
  type EventOutcome,
  type JobSpec,
} from './lifeEngine';

type Phase = 'idle' | 'rolling' | 'birth-ready' | 'playing' | 'ending';

interface TimelineEntry {
  age: number;
  title: string;
  choiceLabel?: string;
  resultText: string;
  deltas: { wealth: number; health: number; happiness: number };
}

interface EndingSummary {
  reason: 'retired' | 'health-zero' | 'wealth-zero';
  reasonLabel: string;
  endedAge: number;
  job: JobSpec;
  netWorthText: string;
  bestAchievement: string;
}

function DeltaPill({ label, value }: { label: string; value: number }) {
  if (value === 0) return null;
  const positive = value > 0;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
        positive
          ? 'bg-emerald-100 text-emerald-700'
          : 'bg-rose-100 text-rose-700'
      }`}
    >
      {label} {positive ? `+${value}` : value}
    </span>
  );
}

function StatBar({
  label,
  value,
  icon,
  barColor,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  barColor: string;
}) {
  return (
    <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
      <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
        <span className="inline-flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className="tabular-nums font-black">{value}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function RandomLifeGame() {
  const [phase, setPhase] = useState<Phase>('idle');

  // 출생 정보
  const [country, setCountry] = useState<CountrySpec | null>(null);
  const [background, setBackground] = useState<BackgroundSpec | null>(null);
  const [traits, setTraits] = useState<TraitSpec[]>([]);
  const [slotStep, setSlotStep] = useState(0); // 0~4 슬롯 정지 단계

  // 스탯
  const [wealth, setWealth] = useState(50);
  const [health, setHealth] = useState(50);
  const [happiness, setHappiness] = useState(50);

  // 진행 상태
  const [ageIndex, setAgeIndex] = useState(0);
  const [currentEvent, setCurrentEvent] = useState<LifeEventSpec | null>(null);
  const [resolvedChoiceLabel, setResolvedChoiceLabel] = useState<string | undefined>(
    undefined
  );
  const [resolvedOutcome, setResolvedOutcome] = useState<EventOutcome | null>(null);
  const [earlyStopReason, setEarlyStopReason] = useState<
    'health-zero' | 'wealth-zero' | null
  >(null);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [ending, setEnding] = useState<EndingSummary | null>(null);

  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const usedEventIdsRef = useRef<Set<string>>(new Set());
  const rollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rollTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearRollTimers = useCallback(() => {
    if (rollIntervalRef.current) {
      clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
    }
    for (const t of rollTimersRef.current) clearTimeout(t);
    rollTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearRollTimers();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [clearRollTimers]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2500);
  };

  // 출생 뽑기 (슬롯머신 연출)
  const startBirthRoll = () => {
    clearRollTimers();

    const finalCountry = pickWeighted(LIFE_DATA.countries);
    const finalBackground = pickWeighted(LIFE_DATA.backgrounds);
    const finalTraits = pickRandomTraits(2);

    const initWealth = clampStat(
      finalBackground.wealth +
        finalCountry.wealth +
        finalTraits[0].wealthMod +
        finalTraits[1].wealthMod
    );
    const initHealth = clampStat(
      finalBackground.health +
        finalCountry.health +
        finalTraits[0].healthMod +
        finalTraits[1].healthMod
    );
    const initHappiness = clampStat(
      finalBackground.happiness +
        finalCountry.happiness +
        finalTraits[0].happinessMod +
        finalTraits[1].happinessMod
    );

    setPhase('rolling');
    setSlotStep(0);
    setCopied(false);
    setTimeline([]);
    setAchievements([]);
    setEnding(null);
    setEarlyStopReason(null);
    usedEventIdsRef.current = new Set();

    let locked = 0;
    rollIntervalRef.current = setInterval(() => {
      if (locked < 1) {
        setCountry(
          LIFE_DATA.countries[
            Math.floor(Math.random() * LIFE_DATA.countries.length)
          ]
        );
      }
      if (locked < 2) {
        setBackground(
          LIFE_DATA.backgrounds[
            Math.floor(Math.random() * LIFE_DATA.backgrounds.length)
          ]
        );
      }
      if (locked < 4) {
        const randA =
          LIFE_DATA.traits[Math.floor(Math.random() * LIFE_DATA.traits.length)];
        const randB =
          LIFE_DATA.traits[Math.floor(Math.random() * LIFE_DATA.traits.length)];
        setTraits((prev) => [
          locked >= 3 && prev[0] ? prev[0] : randA,
          randB,
        ]);
      }
    }, 65);

    const t1 = setTimeout(() => {
      locked = 1;
      setCountry(finalCountry);
      setSlotStep(1);
    }, 360);

    const t2 = setTimeout(() => {
      locked = 2;
      setBackground(finalBackground);
      setSlotStep(2);
    }, 700);

    const t3 = setTimeout(() => {
      locked = 3;
      setTraits([finalTraits[0], finalTraits[1]]);
      setSlotStep(3);
    }, 1020);

    const t4 = setTimeout(() => {
      locked = 4;
      clearRollTimers();
      setCountry(finalCountry);
      setBackground(finalBackground);
      setTraits(finalTraits);
      setSlotStep(4);
      setWealth(Math.max(10, initWealth));
      setHealth(Math.max(15, initHealth));
      setHappiness(Math.max(10, initHappiness));
      setPhase('birth-ready');
    }, 1340);

    rollTimersRef.current = [t1, t2, t3, t4];
  };

  const loadAgeStage = (
    idx: number,
    curTraits: TraitSpec[],
    curWealth: number,
    curHealth: number,
    curHappiness: number
  ) => {
    const age = AGE_STAGES[idx];
    const evt = pickEventForAge(age, usedEventIdsRef.current);
    usedEventIdsRef.current.add(evt.id);

    setAgeIndex(idx);
    setCurrentEvent(evt);
    setResolvedChoiceLabel(undefined);
    setResolvedOutcome(null);
    setEarlyStopReason(null);

    // 선택지가 없는 순수 돌발 이벤트는 즉시 결과 적용
    if (evt.choices === null && evt.outcomes) {
      const out = resolveOutcome(evt.outcomes, curTraits);
      applyOutcome(
        age,
        evt.title,
        undefined,
        out,
        curWealth,
        curHealth,
        curHappiness
      );
    }
  };

  const applyOutcome = (
    age: number,
    title: string,
    choiceLabel: string | undefined,
    out: EventOutcome,
    curWealth: number,
    curHealth: number,
    curHappiness: number
  ) => {
    const nextWealth = clampStat(curWealth + out.wealth);
    const nextHealth = clampStat(curHealth + out.health);
    const nextHappiness = clampStat(curHappiness + out.happiness);

    setWealth(nextWealth);
    setHealth(nextHealth);
    setHappiness(nextHappiness);
    setResolvedChoiceLabel(choiceLabel);
    setResolvedOutcome(out);

    setTimeline((prev) => [
      ...prev,
      {
        age,
        title,
        choiceLabel,
        resultText: out.text,
        deltas: {
          wealth: out.wealth,
          health: out.health,
          happiness: out.happiness,
        },
      },
    ]);

    if (out.achievement) {
      setAchievements((prev) => [...prev, out.achievement as string]);
    }

    if (nextHealth <= 0) {
      setEarlyStopReason('health-zero');
    } else if (nextWealth <= 0) {
      setEarlyStopReason('wealth-zero');
    }
  };

  const startLifeJourney = () => {
    setPhase('playing');
    loadAgeStage(0, traits, wealth, health, happiness);
  };

  const handleSelectChoice = (idx: number) => {
    if (!currentEvent || !currentEvent.choices || resolvedOutcome) return;
    const choice = currentEvent.choices[idx];
    const out = resolveOutcome(choice.outcomes, traits);
    applyOutcome(
      currentEvent.age,
      currentEvent.title,
      choice.label,
      out,
      wealth,
      health,
      happiness
    );
  };

  const finalizeEnding = () => {
    const currentAge = AGE_STAGES[ageIndex];
    const reason: EndingSummary['reason'] =
      earlyStopReason === 'health-zero'
        ? 'health-zero'
        : earlyStopReason === 'wealth-zero'
        ? 'wealth-zero'
        : 'retired';

    const reasonLabel =
      reason === 'health-zero'
        ? `${currentAge}세 조기 엔딩 (건강 악화)`
        : reason === 'wealth-zero'
        ? `${currentAge}세 조기 엔딩 (파산)`
        : '60세+ 인생 완주 은퇴';

    const job =
      reason === 'wealth-zero'
        ? LIFE_DATA.jobs.find((j) => j.id === 'nature_hermit') ??
          pickFinalJob(0)
        : pickFinalJob(wealth);

    const fallbackAchievement =
      reason === 'health-zero'
        ? `${currentAge}세까지 치열하게 살아남은 불꽃 인생`
        : reason === 'wealth-zero'
        ? '무일푼에서 다시 꿈꾸는 자유 영혼'
        : happiness >= 80
        ? '평생 웃음을 잃지 않은 행복 마스터'
        : wealth >= 80
        ? '타고난 감각으로 이룬 경제적 자유'
        : `${country?.name ?? '세계'}에서 묵묵히 완주한 인생`;

    const bestAchievement =
      achievements.length > 0
        ? achievements[achievements.length - 1]
        : fallbackAchievement;

    setEnding({
      reason,
      reasonLabel,
      endedAge: currentAge,
      job,
      netWorthText: formatNetWorth(wealth),
      bestAchievement,
    });
    setPhase('ending');
  };

  const handleNextStep = () => {
    if (earlyStopReason || ageIndex >= AGE_STAGES.length - 1) {
      finalizeEnding();
      return;
    }
    loadAgeStage(ageIndex + 1, traits, wealth, health, happiness);
  };

  const handleCopyThreads = async () => {
    if (!country || !background || !ending) return;
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = buildThreadsShareText({
      countryName: country.name,
      backgroundName: background.name,
      traitNames: traits.map((t) => t.name),
      endingReasonLabel: ending.reasonLabel,
      wealth,
      health,
      happiness,
      jobName: ending.job.name,
      netWorthText: ending.netWorthText,
      bestAchievement: ending.bestAchievement,
      epitaph: ending.job.epitaph,
      url,
    });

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
    showToast('쓰레드 공유용 텍스트가 복사되었어요!');
    setTimeout(() => setCopied(false), 2500);
  };

  // ===== 1. 시작 화면 =====
  if (phase === 'idle') {
    return (
      <div className="max-w-lg mx-auto py-6 text-center animate-fade-in-up">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-500 to-rose-500 text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-200 animate-float">
          <Dices className="w-10 h-10" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-3 tracking-tight">
          이번 생엔 어디서 태어날까?
        </h2>
        <p className="text-slate-500 text-sm sm:text-base mb-6 leading-relaxed">
          출생 국가 25개국, 가정환경, 고유 특성 2가지가 랜덤으로 결정됩니다.
          <br />
          10세부터 60세+까지 인생의 갈림길을 선택하고 나만의 묘비명을 받아보세요!
        </p>

        <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto mb-8 text-left">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-indigo-600 font-black text-xs mb-0.5">STEP 1</div>
            <div className="text-xs font-bold text-slate-700">출생·특성 뽑기</div>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-violet-600 font-black text-xs mb-0.5">STEP 2</div>
            <div className="text-xs font-bold text-slate-700">10~60세 선택</div>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-rose-600 font-black text-xs mb-0.5">STEP 3</div>
            <div className="text-xs font-bold text-slate-700">인생 결산 공유</div>
          </div>
        </div>

        <button
          type="button"
          onClick={startBirthRoll}
          className="px-9 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl font-extrabold text-base hover:opacity-95 active:scale-[0.98] transition-all shadow-lg shadow-indigo-200 inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-5 h-5" />
          인생 시작하기
        </button>
      </div>
    );
  }

  // ===== 2. 출생 뽑기 슬롯머신 & 확정 화면 =====
  if (phase === 'rolling' || phase === 'birth-ready') {
    return (
      <div className="max-w-lg mx-auto py-3 animate-fade-in-up">
        <div className="text-center mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold">
            <Dices className="w-3.5 h-3.5" />
            {phase === 'rolling' ? '운명의 주사위를 굴리는 중...' : '당신의 이번 생 프로필 확정!'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4">
          {/* 출생 국가 */}
          <div
            className={`rounded-2xl border p-3.5 transition-all ${
              slotStep >= 1
                ? 'bg-indigo-50/70 border-indigo-300 shadow-xs'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 mb-1">
              <Globe className="w-3.5 h-3.5" />
              출생 국가
            </div>
            <div className="text-base sm:text-lg font-black text-slate-800 truncate">
              {country?.name ?? '...'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 truncate">
              {slotStep >= 1 ? country?.tag : '추첨 중...'}
            </div>
          </div>

          {/* 가정환경 */}
          <div
            className={`rounded-2xl border p-3.5 transition-all ${
              slotStep >= 2
                ? 'bg-amber-50/70 border-amber-300 shadow-xs'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700 mb-1">
              <Home className="w-3.5 h-3.5" />
              가정환경
            </div>
            <div className="text-base sm:text-lg font-black text-slate-800 truncate">
              {background?.name ?? '...'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 truncate">
              {slotStep >= 2 ? background?.tierLabel : '추첨 중...'}
            </div>
          </div>

          {/* 고유 특성 1 */}
          <div
            className={`rounded-2xl border p-3.5 transition-all ${
              slotStep >= 3
                ? 'bg-emerald-50/70 border-emerald-300 shadow-xs'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              고유 특성 1
            </div>
            <div className="text-sm sm:text-base font-black text-slate-800 truncate">
              {traits[0]?.name ?? '...'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
              {slotStep >= 3 ? traits[0]?.desc : '추첨 중...'}
            </div>
          </div>

          {/* 고유 특성 2 */}
          <div
            className={`rounded-2xl border p-3.5 transition-all ${
              slotStep >= 4
                ? 'bg-violet-50/70 border-violet-300 shadow-xs'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-violet-700 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              고유 특성 2
            </div>
            <div className="text-sm sm:text-base font-black text-slate-800 truncate">
              {traits[1]?.name ?? '...'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
              {slotStep >= 4 ? traits[1]?.desc : '추첨 중...'}
            </div>
          </div>
        </div>

        {phase === 'birth-ready' && background && (
          <div className="animate-fade-in-up space-y-4">
            <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5 text-xs text-slate-600 leading-relaxed">
              {background.desc}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <StatBar
                label="부"
                value={wealth}
                icon={<Coins className="w-3.5 h-3.5 text-amber-500" />}
                barColor="bg-amber-400"
              />
              <StatBar
                label="건강"
                value={health}
                icon={<HeartPulse className="w-3.5 h-3.5 text-rose-500" />}
                barColor="bg-rose-500"
              />
              <StatBar
                label="행복"
                value={happiness}
                icon={<Smile className="w-3.5 h-3.5 text-indigo-500" />}
                barColor="bg-indigo-500"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={startLifeJourney}
                className="flex-1 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-indigo-200 active:scale-[0.98] transition-all cursor-pointer"
              >
                10세 인생 시작하기
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={startBirthRoll}
                className="py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                title="다시 뽑기"
              >
                <RotateCcw className="w-4 h-4" />
                리셋
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===== 3. 인생 진행 화면 (10세 ~ 60세+) =====
  if (phase === 'playing' && currentEvent) {
    const currentAge = AGE_STAGES[ageIndex];
    return (
      <div className="max-w-lg mx-auto py-1 space-y-4">
        {/* 출생 요약 배지 */}
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold">
              {country?.name} · {background?.name}
            </span>
            {traits.map((t) => (
              <span
                key={t.id}
                className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 font-semibold"
              >
                #{t.name}
              </span>
            ))}
          </div>
        </div>

        {/* 연령 타임라인 바 */}
        <div className="grid grid-cols-6 gap-1 bg-slate-100 p-1 rounded-xl">
          {AGE_STAGES.map((age, idx) => {
            const isCurrent = idx === ageIndex;
            const isDone = idx < ageIndex;
            return (
              <div
                key={age}
                className={`py-1.5 rounded-lg text-center text-[11px] font-extrabold transition-all ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : isDone
                    ? 'bg-white text-indigo-600'
                    : 'text-slate-400'
                }`}
              >
                {age === 60 ? '60+' : `${age}세`}
              </div>
            );
          })}
        </div>

        {/* 3대 스탯 */}
        <div className="grid grid-cols-3 gap-2">
          <StatBar
            label="부"
            value={wealth}
            icon={<Coins className="w-3.5 h-3.5 text-amber-500" />}
            barColor="bg-amber-400"
          />
          <StatBar
            label="건강"
            value={health}
            icon={<HeartPulse className="w-3.5 h-3.5 text-rose-500" />}
            barColor="bg-rose-500"
          />
          <StatBar
            label="행복"
            value={happiness}
            icon={<Smile className="w-3.5 h-3.5 text-indigo-500" />}
            barColor="bg-indigo-500"
          />
        </div>

        {/* 현재 이벤트 카드 */}
        <div className="bg-white rounded-2xl border-2 border-indigo-100 shadow-sm p-4 sm:p-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-extrabold">
              <Clock className="w-3 h-3" />
              {currentAge === 60 ? '60세+' : `${currentAge}세`}
            </span>
            <span className="text-[11px] font-bold text-slate-400">
              {currentEvent.choices ? '선택 이벤트' : '돌발 이벤트'}
            </span>
          </div>

          <h3 className="text-lg font-black text-slate-800 mb-1.5">
            {currentEvent.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
            {currentEvent.description}
          </p>

          {/* 선택지 버튼 (아직 선택 전일 때) */}
          {currentEvent.choices && !resolvedOutcome && (
            <div className="space-y-2">
              {currentEvent.choices.map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectChoice(idx)}
                  className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-slate-800 text-xs sm:text-sm font-bold transition-all active:scale-[0.99] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span>{c.label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* 이벤트 결과 표시 */}
          {resolvedOutcome && (
            <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 animate-scale-in">
              {resolvedChoiceLabel && (
                <div className="text-[11px] font-bold text-indigo-600 mb-1">
                  선택: {resolvedChoiceLabel}
                </div>
              )}
              <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed mb-2.5">
                {resolvedOutcome.text}
              </p>

              <div className="flex items-center flex-wrap gap-1.5 mb-3">
                <DeltaPill label="부" value={resolvedOutcome.wealth} />
                <DeltaPill label="건강" value={resolvedOutcome.health} />
                <DeltaPill label="행복" value={resolvedOutcome.happiness} />
                {resolvedOutcome.achievement && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">
                    <Trophy className="w-3 h-3" />
                    업적: {resolvedOutcome.achievement}
                  </span>
                )}
              </div>

              {earlyStopReason && (
                <div className="mb-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {earlyStopReason === 'health-zero'
                      ? '건강이 0에 도달해 더 이상 버틸 수 없습니다! 조기 엔딩으로 이동합니다.'
                      : '자산이 0으로 바닥났습니다! 조기 엔딩으로 이동합니다.'}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleNextStep}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
              >
                {earlyStopReason
                  ? '조기 엔딩 결산 보기'
                  : ageIndex >= AGE_STAGES.length - 1
                  ? '최종 인생 성적표 보기'
                  : `다음 나이로 (${
                      AGE_STAGES[ageIndex + 1] === 60
                        ? '60세+'
                        : `${AGE_STAGES[ageIndex + 1]}세`
                    })`}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* 생애 연대기 로그 */}
        {timeline.length > 0 && (
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5">
            <div className="text-[11px] font-extrabold text-slate-400 mb-2">
              나의 인생 연대기
            </div>
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {[...timeline].reverse().map((item, idx) => (
                <div
                  key={idx}
                  className="text-xs border-l-2 border-indigo-300 pl-2.5 py-0.5"
                >
                  <div className="font-bold text-slate-700">
                    {item.age === 60 ? '60세+' : `${item.age}세`} · {item.title}
                  </div>
                  <div className="text-slate-500 text-[11px] leading-snug">
                    {item.resultText}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===== 4. 최종 인생 성적표 (엔딩 카드) =====
  if (phase === 'ending' && ending && country && background) {
    return (
      <div className="max-w-lg mx-auto py-2 animate-scale-in">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
          {/* 상단 결산 헤더 */}
          <div
            className={`px-6 py-5 text-white text-center ${
              ending.reason === 'retired'
                ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600'
                : 'bg-gradient-to-r from-slate-700 via-slate-800 to-rose-900'
            }`}
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold mb-2">
              {ending.reasonLabel}
            </div>
            <div className="flex items-center justify-center gap-2 mb-1">
              <Briefcase className="w-6 h-6 opacity-90" />
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                {ending.job.name}
              </h2>
            </div>
            <p className="text-xs text-white/80">
              {country.name} · {background.name} · {traits.map((t) => t.name).join(' & ')}
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            {/* 총자산 & 최고 업적 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700 mb-1">
                  <Coins className="w-3.5 h-3.5" />
                  최종 총자산
                </div>
                <div className="text-base font-black text-amber-950">
                  {ending.netWorthText}
                </div>
              </div>

              <div className="bg-indigo-50/80 border border-indigo-200/80 rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 mb-1">
                  <Trophy className="w-3.5 h-3.5" />
                  생애 최고 업적
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-indigo-950 leading-snug">
                  {ending.bestAchievement}
                </div>
              </div>
            </div>

            {/* 한 줄 묘비명 */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-center">
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 mb-1.5">
                <Quote className="w-3.5 h-3.5" />
                한 줄 묘비명
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
                &ldquo;{ending.job.epitaph}&rdquo;
              </p>
            </div>

            {/* 최종 스탯 */}
            <div className="grid grid-cols-3 gap-2">
              <StatBar
                label="부"
                value={wealth}
                icon={<Coins className="w-3.5 h-3.5 text-amber-500" />}
                barColor="bg-amber-400"
              />
              <StatBar
                label="건강"
                value={health}
                icon={<HeartPulse className="w-3.5 h-3.5 text-rose-500" />}
                barColor="bg-rose-500"
              />
              <StatBar
                label="행복"
                value={happiness}
                icon={<Smile className="w-3.5 h-3.5 text-indigo-500" />}
                barColor="bg-indigo-500"
              />
            </div>

            {/* 공유 & 다시하기 버튼 */}
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopyThreads}
                className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                {copied ? '쓰레드용 텍스트 복사 완료!' : '쓰레드에 결과 복사하기'}
              </button>

              <button
                type="button"
                onClick={startBirthRoll}
                className="w-full py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                새 인생 다시 뽑기
              </button>
            </div>
          </div>
        </div>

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

  return null;
}
