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
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Copy,
  Check,
  Award,
  AlertTriangle,
  Sparkles,
  User,
  Wrench,
  ArrowUpCircle,
  Swords,
  Flame,
  Trophy,
  Lock,
  Crown,
  History,
} from 'lucide-react';
import PirateSceneSVG from './PirateSceneSVG';
import ShipIllustration from './ShipIllustration';
import WeaponIllustration from './WeaponIllustration';
import AchievementEncyclopediaModal from './AchievementEncyclopediaModal';
import VoyageReplayModal, { type VoyageLogEntry } from './VoyageReplayModal';
import {
  SEA_REGIONS,
  PIRATE_BACKGROUNDS,
  REGION_BASE_NAMES,
  HIDDEN_MISSIONS,
  DEFAULT_ENCYCLOPEDIA,
  clampStat,
  getShipSpec,
  getWeaponSpec,
  getChoiceStatPreview,
  checkChoiceRequirement,
  getEligibleCrownEnding,
  getEncyclopediaProgress,
  loadEncyclopedia,
  saveEncyclopedia,
  generatePirateName,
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
  type TreasureArtifact,
  type HiddenMissionId,
  type HiddenMissionSpec,
  type PirateEncyclopediaData,
} from './pirateData';

type Phase = 'idle' | 'rolling' | 'ready' | 'playing' | 'ending';

interface LogEntry {
  age: number;
  title: string;
  tierLabel: string;
  text: string;
}

const TIER_STYLES: Record<OutcomeTier, string> = {
  great_success: 'bg-amber-400 text-slate-950',
  success: 'bg-indigo-500 text-white',
  heavy_damage: 'bg-orange-500 text-white',
  instant_death: 'bg-rose-600 text-white',
};

function getRiskBadgeClass(risk: string): string {
  if (risk.includes('보스')) {
    return 'bg-gradient-to-r from-rose-600 to-amber-600 text-white border border-amber-300/60';
  }
  if (risk.includes('극한')) return 'bg-rose-600 text-white';
  if (risk.includes('높음')) return 'bg-rose-500/20 text-rose-300 border border-rose-500/40';
  if (risk.includes('보통')) return 'bg-sky-500/20 text-sky-300 border border-sky-500/30';
  return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
}

function DeltaChip({ label, val }: { label: string; val: number }) {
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

export default function PirateSurvivalGame() {
  const [phase, setPhase] = useState<Phase>('idle');

  // 초기 출항 정보
  const [age, setAge] = useState(22);
  const [startAge, setStartAge] = useState(22);
  const [region, setRegion] = useState<SeaRegionSpec>(SEA_REGIONS[0]);
  const [background, setBackground] = useState<PirateBackgroundSpec>(
    PIRATE_BACKGROUNDS[0]
  );
  const [pirateName, setPirateName] = useState<{
    epithet: string;
    baseName: string;
    fullName: string;
  }>({
    epithet: PIRATE_BACKGROUNDS[0].epithets[0],
    baseName: REGION_BASE_NAMES.ea[0],
    fullName: `'${PIRATE_BACKGROUNDS[0].epithets[0]}' ${REGION_BASE_NAMES.ea[0]}`,
  });
  const [slotStep, setSlotStep] = useState(0);

  // 5대 스탯 + 20단계 함선 + 10단계 무기 + 보물 장비
  const [gold, setGold] = useState(140);
  const [hp, setHp] = useState(85);
  const [hull, setHull] = useState(72);
  const [shipLevel, setShipLevel] = useState(1);
  const [weaponLevel, setWeaponLevel] = useState(1);
  const [artifacts, setArtifacts] = useState<TreasureArtifact[]>([]);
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
  const [voyageLogs, setVoyageLogs] = useState<VoyageLogEntry[]>([]);
  const [ending, setEnding] = useState<PirateEndingResult | null>(null);

  // 타격감(Juice)
  const [screenShake, setScreenShake] = useState(false);
  const [bloodVignette, setBloodVignette] = useState(false);
  const [goldGlow, setGoldGlow] = useState(false);
  const [shipUpFlash, setShipUpFlash] = useState(false);
  const [weaponUpFlash, setWeaponUpFlash] = useState(false);

  // 히든 미션 & 도감 메타 진행
  const [encyclopedia, setEncyclopedia] =
    useState<PirateEncyclopediaData>(DEFAULT_ENCYCLOPEDIA);
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);
  const [showReplayModal, setShowReplayModal] = useState(false);
  const [showThreatTooltip, setShowThreatTooltip] = useState(false);
  const [mobileUpgradeOpen, setMobileUpgradeOpen] = useState(false);
  const [runMissions, setRunMissions] = useState<HiddenMissionSpec[]>([]);
  const [missionChanceBonus, setMissionChanceBonus] = useState(0);
  const [bossVictories, setBossVictories] = useState(0);
  const [missionBanner, setMissionBanner] = useState<{
    title: string;
    rewardText: string;
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const usedIdsRef = useRef<Set<string>>(new Set());
  const lastBossTurnRef = useRef<number | null>(null);
  const heavyDamageCountRef = useRef(0);
  const highRiskStreakRef = useRef(0);
  const bossVictoriesRef = useRef(0);
  const runMissionsRef = useRef<Set<HiddenMissionId>>(new Set());
  const encyclopediaRef = useRef<PirateEncyclopediaData>(DEFAULT_ENCYCLOPEDIA);
  const rollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const shipSpec = getShipSpec(shipLevel);
  const weaponSpec = getWeaponSpec(weaponLevel);
  const maxHull = shipSpec.maxHull;
  const artifactBonus = artifacts.reduce((sum, a) => sum + a.bonus, 0);
  const encycloProgress = getEncyclopediaProgress(encyclopedia);
  const eligibleCrown = getEligibleCrownEnding({
    shipLevel,
    bossVictories,
    infamy,
    gold,
    turn,
    loyalty,
  });

  useEffect(() => {
    queueMicrotask(() => {
      const loaded = loadEncyclopedia();
      encyclopediaRef.current = loaded;
      setEncyclopedia(loaded);
    });
  }, []);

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
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, [clearAllTimers]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  };

  const showMissionBanner = useCallback(
    (title: string, rewardText: string) => {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      setMissionBanner({ title, rewardText });
      bannerTimerRef.current = setTimeout(() => setMissionBanner(null), 3500);
    },
    []
  );

  const updateEncyclopediaData = useCallback(
    (updater: (prev: PirateEncyclopediaData) => PirateEncyclopediaData) => {
      const next = updater(encyclopediaRef.current);
      encyclopediaRef.current = next;
      setEncyclopedia(next);
      saveEncyclopedia(next);
    },
    []
  );

  const evaluateAndApplyMissions = useCallback(
    (snap: {
      turn: number;
      gold: number;
      hp: number;
      hull: number;
      shipLevel: number;
      weaponLevel: number;
      loyalty: number;
      infamy: number;
      heavyDamageCount: number;
      firstTurnGreatSuccess?: boolean;
      highRiskStreak?: number;
      bossGreatSuccess?: boolean;
      died?: boolean;
      isGloryClear?: boolean;
    }) => {
      if (snap.died || snap.isGloryClear) return;

      let curGold = snap.gold;
      let curHp = snap.hp;
      let curHull = snap.hull;
      let curShip = snap.shipLevel;
      let curWeapon = snap.weaponLevel;
      let curLoyalty = snap.loyalty;
      let curInfamy = snap.infamy;
      let bonusChanceAdded = 0;

      const unlockedNow: HiddenMissionSpec[] = [];
      const checkUnlock = (id: HiddenMissionId): HiddenMissionSpec | null => {
        if (runMissionsRef.current.has(id)) return null;
        const spec = HIDDEN_MISSIONS.find((m) => m.id === id);
        if (!spec) return null;
        runMissionsRef.current.add(id);
        unlockedNow.push(spec);
        return spec;
      };

      const upgradeShipOne = () => {
        if (curShip < 20) {
          const oldMax = getShipSpec(curShip).maxHull;
          curShip += 1;
          const newMax = getShipSpec(curShip).maxHull;
          curHull = clampStat(curHull + (newMax - oldMax), newMax);
        }
      };

      if (snap.firstTurnGreatSuccess) {
        if (checkUnlock('first_miracle')) {
          curGold += 100;
          curLoyalty = clampStat(curLoyalty + 15, 100);
        }
      }
      if (curHp <= 5 || curHull <= 5) {
        if (checkUnlock('close_call')) {
          curGold += 150;
          curHp = clampStat(curHp + 25, 100);
        }
      }
      if (snap.heavyDamageCount >= 3) {
        if (checkUnlock('immortal')) {
          curHp = clampStat(curHp + 35, 100);
          curHull = clampStat(curHull + 20, getShipSpec(curShip).maxHull);
        }
      }
      if (curLoyalty >= 100) {
        if (checkUnlock('saint_captain')) {
          curGold += 120;
          bonusChanceAdded += 5;
        }
      }
      if (snap.turn >= 10 && curInfamy <= 0) {
        if (checkUnlock('pacifist')) {
          curGold += 200;
          curLoyalty = clampStat(curLoyalty + 25, 100);
        }
      }
      if ((snap.highRiskStreak ?? 0) >= 2) {
        if (checkUnlock('gambler_comeback')) {
          upgradeShipOne();
          if (curWeapon < 10) curWeapon += 1;
        }
      }
      if (curGold >= 1000) {
        if (checkUnlock('tycoon')) {
          upgradeShipOne();
          curLoyalty = clampStat(curLoyalty + 20, 100);
        }
      }
      if (curInfamy >= 300) {
        if (checkUnlock('hell_return')) {
          if (curWeapon < 10) curWeapon += 1;
          curGold += 250;
        }
      }
      if (curShip >= 15 && curWeapon >= 7) {
        if (checkUnlock('invincible_fleet')) {
          curHp = 100;
          curHull = getShipSpec(curShip).maxHull;
          curGold += 300;
        }
      }
      if (snap.bossGreatSuccess) {
        if (checkUnlock('boss_slayer')) {
          curWeapon = Math.min(10, curWeapon + 2);
          curInfamy += 50;
        }
      }

      if (unlockedNow.length === 0) return;

      if (curGold !== snap.gold) setGold(curGold);
      if (curHp !== snap.hp) setHp(curHp);
      if (curHull !== snap.hull) setHull(curHull);
      if (curShip !== snap.shipLevel) {
        setShipLevel(curShip);
        setShipUpFlash(true);
        timersRef.current.push(setTimeout(() => setShipUpFlash(false), 900));
      }
      if (curWeapon !== snap.weaponLevel) {
        setWeaponLevel(curWeapon);
        setWeaponUpFlash(true);
        timersRef.current.push(setTimeout(() => setWeaponUpFlash(false), 900));
      }
      if (curLoyalty !== snap.loyalty) setLoyalty(curLoyalty);
      if (curInfamy !== snap.infamy) setInfamy(curInfamy);
      if (bonusChanceAdded > 0) setMissionChanceBonus((prev) => prev + bonusChanceAdded);

      setRunMissions((prev) => [...prev, ...unlockedNow]);
      updateEncyclopediaData((prev) => {
        const nextMissions = { ...prev.missions };
        for (const m of unlockedNow) nextMissions[m.id] = true;
        return { ...prev, missions: nextMissions };
      });

      const lastMission = unlockedNow[unlockedNow.length - 1];
      showMissionBanner(lastMission.title, lastMission.rewardText);
    },
    [showMissionBanner, updateEncyclopediaData]
  );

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
    setShipLevel(setup.shipLevel);
    setWeaponLevel(setup.weaponLevel);
    setArtifacts([]);
    setLogs([]);
    setVoyageLogs([]);
    setShowReplayModal(false);
    setShowThreatTooltip(false);
    setOutcome(null);
    setDeathReason(null);
    setEnding(null);
    setCopied(false);
    setScreenShake(false);
    setBloodVignette(false);
    setGoldGlow(false);
    setShipUpFlash(false);
    setWeaponUpFlash(false);
    setMobileUpgradeOpen(false);
    setRunMissions([]);
    setMissionChanceBonus(0);
    setBossVictories(0);
    setMissionBanner(null);
    usedIdsRef.current = new Set();
    lastBossTurnRef.current = null;
    heavyDamageCountRef.current = 0;
    highRiskStreakRef.current = 0;
    bossVictoriesRef.current = 0;
    runMissionsRef.current = new Set();

    let locked = 0;
    rollIntervalRef.current = setInterval(() => {
      if (locked < 1) setAge(15 + Math.floor(Math.random() * 31));
      const spinRegion =
        locked < 2
          ? SEA_REGIONS[Math.floor(Math.random() * SEA_REGIONS.length)]
          : setup.region;
      const spinBg =
        locked < 3
          ? PIRATE_BACKGROUNDS[
              Math.floor(Math.random() * PIRATE_BACKGROUNDS.length)
            ]
          : setup.background;

      if (locked < 2) setRegion(spinRegion);
      if (locked < 3) setBackground(spinBg);
      if (locked < 4) setPirateName(generatePirateName(spinRegion.id, spinBg));
    }, 65);

    const t1 = setTimeout(() => {
      locked = 1;
      setAge(setup.age);
      setStartAge(setup.age);
      setSlotStep(1);
    }, 280);

    const t2 = setTimeout(() => {
      locked = 2;
      setRegion(setup.region);
      setSlotStep(2);
    }, 580);

    const t3 = setTimeout(() => {
      locked = 3;
      setBackground(setup.background);
      setSlotStep(3);
    }, 880);

    const t4 = setTimeout(() => {
      locked = 4;
      setPirateName(setup.pirateName);
      setSlotStep(4);
    }, 1160);

    const t5 = setTimeout(() => {
      clearAllTimers();
      setAge(setup.age);
      setStartAge(setup.age);
      setRegion(setup.region);
      setBackground(setup.background);
      setPirateName(setup.pirateName);
      setGold(setup.gold);
      setHp(setup.hp);
      setHull(setup.hull);
      setLoyalty(setup.loyalty);
      setInfamy(setup.infamy);
      setShipLevel(setup.shipLevel);
      setWeaponLevel(setup.weaponLevel);
      setSlotStep(5);
      setPhase('ready');
    }, 1420);

    timersRef.current = [t1, t2, t3, t4, t5];
  };

  const beginFirstTurn = () => {
    const first = pickNextPirateEvent({
      regionId: region.id,
      usedIds: usedIdsRef.current,
      loyalty,
      infamy,
      turn: 1,
      shipLevel,
      weaponLevel,
      lastBossTurn: lastBossTurnRef.current,
    });
    usedIdsRef.current.add(first.id);
    if (first.isBoss) lastBossTurnRef.current = 1;

    setTurn(1);
    setCurrentEvent(first);
    setOutcome(null);
    setSelectedChoiceText(null);
    setDeathReason(null);
    setPhase('playing');
  };

  // 상단 장비 및 함선 육성 패널 4종
  const handleRepairHull = () => {
    if (gold < 30 || hull >= maxHull || isRollingDice || deathReason) return;
    setGold((g) => g - 30);
    setHull((h) => clampStat(h + 30, maxHull));
    showToast('선체 수리 완료! 내구도 +30');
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
    const nextGold = gold - 25;
    const nextLoyalty = clampStat(loyalty + 20, 100);
    const nextHp = clampStat(hp + 15, 100);
    setGold(nextGold);
    setLoyalty(nextLoyalty);
    setHp(nextHp);
    showToast('선원 포상·휴식! 충성도 +20 · 체력 +15');
    evaluateAndApplyMissions({
      turn,
      gold: nextGold,
      hp: nextHp,
      hull,
      shipLevel,
      weaponLevel,
      loyalty: nextLoyalty,
      infamy,
      heavyDamageCount: heavyDamageCountRef.current,
    });
  };

  const handleUpgradeShip = () => {
    if (
      shipLevel >= 20 ||
      gold < shipSpec.upgradeCost ||
      isRollingDice ||
      deathReason
    ) {
      return;
    }
    const nextLvl = shipLevel + 1;
    const nextSpec = getShipSpec(nextLvl);
    const hullDiff = nextSpec.maxHull - maxHull;
    const nextGold = gold - shipSpec.upgradeCost;
    const nextHull = clampStat(hull + Math.max(15, hullDiff), nextSpec.maxHull);
    setGold(nextGold);
    setShipLevel(nextLvl);
    setHull(nextHull);
    setShipUpFlash(true);
    timersRef.current.push(setTimeout(() => setShipUpFlash(false), 900));
    triggerJuice('gold');
    showToast(`${nextSpec.name} 개조 완료!`);
    evaluateAndApplyMissions({
      turn,
      gold: nextGold,
      hp,
      hull: nextHull,
      shipLevel: nextLvl,
      weaponLevel,
      loyalty,
      infamy,
      heavyDamageCount: heavyDamageCountRef.current,
    });
  };

  const handleUpgradeWeapon = () => {
    if (
      weaponLevel >= 10 ||
      gold < weaponSpec.upgradeCost ||
      isRollingDice ||
      deathReason
    ) {
      return;
    }
    const nextLvl = weaponLevel + 1;
    const nextSpec = getWeaponSpec(nextLvl);
    const nextGold = gold - weaponSpec.upgradeCost;
    setGold(nextGold);
    setWeaponLevel(nextLvl);
    setWeaponUpFlash(true);
    timersRef.current.push(setTimeout(() => setWeaponUpFlash(false), 900));
    triggerJuice('gold');
    showToast(`${nextSpec.name} 장착 완료!`);
    evaluateAndApplyMissions({
      turn,
      gold: nextGold,
      hp,
      hull,
      shipLevel,
      weaponLevel: nextLvl,
      loyalty,
      infamy,
      heavyDamageCount: heavyDamageCountRef.current,
    });
  };

  // 선택지 주사위 판정 (0.6초 회전 연출)
  const handleChoose = (choiceIndex: number) => {
    if (!currentEvent || isRollingDice || outcome) return;
    const choice = currentEvent.choices[choiceIndex];
    const reqCheck = checkChoiceRequirement(choice, {
      gold,
      infamy,
      shipLevel,
      weaponLevel,
    });
    if (!reqCheck.met) return;

    setSelectedChoiceText(choice.text);
    setIsRollingDice(true);

    const preSpentGold =
      choice.requirement?.consume && choice.requirement.stat === 'gold'
        ? choice.requirement.min
        : 0;

    const rollTimer = setTimeout(() => {
      const rolled = rollChoiceOutcome(
        choice,
        {
          gold,
          hp,
          hull,
          loyalty,
          infamy,
          shipLevel,
          weaponLevel,
          ownedArtifactIds: artifacts.map((a) => a.id),
          artifactBonus,
          missionChanceBonus,
          turn,
        },
        {
          isBoss: currentEvent.isBoss,
          minShipLevel: currentEvent.minShipLevel,
        }
      );

      const isHighRiskChoice = /높음|극한/.test(choice.riskLevel);
      if (
        isHighRiskChoice &&
        (rolled.tier === 'great_success' || rolled.tier === 'success')
      ) {
        highRiskStreakRef.current += 1;
      } else {
        highRiskStreakRef.current = 0;
      }

      if (rolled.tier === 'instant_death' && rolled.deathDetail) {
        if (preSpentGold > 0) setGold(Math.max(0, gold - preSpentGold));
        setOutcome(rolled);
        setIsRollingDice(false);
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
        setVoyageLogs((prev) => [
          ...prev,
          {
            turn,
            age,
            title: currentEvent.title,
            era: currentEvent.era,
            sceneType: currentEvent.sceneType,
            isBoss: Boolean(currentEvent.isBoss),
            eventId: currentEvent.id,
            shipLevel,
            choiceText: choice.text,
            tier: rolled.tier,
            tierLabel: rolled.tierLabel,
            outcomeText: rolled.deathDetail?.text || '',
            deathSummary: `즉사 판정: ${rolled.deathDetail?.deathReason || ''}`,
          },
        ]);
        return;
      }

      if (rolled.survivalDetail) {
        const eff = rolled.survivalDetail.effects;
        const effectiveGoldDelta = eff.gold - preSpentGold;
        const displayEffects = { ...eff, gold: effectiveGoldDelta };
        const displayRolled: RolledChoiceResult = {
          ...rolled,
          survivalDetail: {
            ...rolled.survivalDetail,
            effects: displayEffects,
          },
        };
        setOutcome(displayRolled);
        setIsRollingDice(false);

        const nextGold = Math.max(0, gold + effectiveGoldDelta);
        const nextHp = clampStat(hp + eff.hp, 100);
        let nextWeaponLevel = weaponLevel;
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

        if (rolled.foundArtifact) {
          const found = rolled.foundArtifact;
          setArtifacts((prev) => [...prev, found]);
          showToast(`보물 장비 획득: ${found.name}!`);
        } else if (rolled.bonusWeaponUp && weaponLevel < 10) {
          nextWeaponLevel = weaponLevel + 1;
          setWeaponLevel(nextWeaponLevel);
          setWeaponUpFlash(true);
          timersRef.current.push(setTimeout(() => setWeaponUpFlash(false), 900));
          showToast(`전리품 무구 획득: ${getWeaponSpec(nextWeaponLevel).name}!`);
        }

        if (rolled.tier === 'great_success') triggerJuice('gold');
        if (rolled.tier === 'heavy_damage') {
          heavyDamageCountRef.current += 1;
          triggerJuice('damage');
        }

        const isBossVictory =
          Boolean(currentEvent.isBoss) &&
          (rolled.tier === 'great_success' || rolled.tier === 'success');
        if (isBossVictory) {
          bossVictoriesRef.current += 1;
          setBossVictories(bossVictoriesRef.current);
        }

        setLogs((prev) => [
          ...prev,
          {
            age,
            title: currentEvent.title,
            tierLabel: rolled.tierLabel,
            text: rolled.survivalDetail?.text || '',
          },
        ]);

        let diedNow = false;
        let deathSummaryText: string | undefined;
        if (nextHp <= 0) {
          diedNow = true;
          deathSummaryText = '선장 체력(HP)이 0이 되어 쓰러졌습니다!';
          triggerJuice('damage');
          setDeathReason({ type: 'hp' });
        } else if (nextHull <= 0) {
          diedNow = true;
          deathSummaryText = '함선 내구도가 0이 되어 침몰했습니다!';
          triggerJuice('damage');
          setDeathReason({ type: 'hull' });
        } else if (nextLoyalty <= 0) {
          diedNow = true;
          deathSummaryText = '선원 충성도가 0이 되어 반란으로 처형되었습니다!';
          triggerJuice('damage');
          setDeathReason({ type: 'loyalty' });
        } else if (nextGold <= 0) {
          diedNow = true;
          deathSummaryText = '은화가 바닥나 파산 체포되었습니다!';
          triggerJuice('damage');
          setDeathReason({ type: 'gold' });
        }

        setVoyageLogs((prev) => [
          ...prev,
          {
            turn,
            age,
            title: currentEvent.title,
            era: currentEvent.era,
            sceneType: currentEvent.sceneType,
            isBoss: Boolean(currentEvent.isBoss),
            eventId: currentEvent.id,
            shipLevel,
            choiceText: choice.text,
            tier: rolled.tier,
            tierLabel: rolled.tierLabel,
            outcomeText: rolled.survivalDetail?.text || '',
            effects: displayEffects,
            deathSummary: deathSummaryText,
          },
        ]);

        evaluateAndApplyMissions({
          turn,
          gold: nextGold,
          hp: nextHp,
          hull: nextHull,
          shipLevel,
          weaponLevel: nextWeaponLevel,
          loyalty: nextLoyalty,
          infamy: nextInfamy,
          heavyDamageCount: heavyDamageCountRef.current,
          firstTurnGreatSuccess: turn === 1 && rolled.tier === 'great_success',
          highRiskStreak: highRiskStreakRef.current,
          bossGreatSuccess:
            Boolean(currentEvent.isBoss) && rolled.tier === 'great_success',
          died: diedNow,
        });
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
      lastSceneType: currentEvent?.sceneType,
      gold,
      infamy,
      age,
      turn,
      loyalty,
      shipLevel,
      bossVictories: bossVictoriesRef.current,
      regionName: region.name,
    });

    if (res.isGlory && res.clearEndingId) {
      const clearId = res.clearEndingId;
      updateEncyclopediaData((prev) => ({
        ...prev,
        clearEndings: { ...prev.clearEndings, [clearId]: true },
      }));
      evaluateAndApplyMissions({
        turn,
        gold,
        hp,
        hull,
        shipLevel,
        weaponLevel,
        loyalty,
        infamy,
        heavyDamageCount: heavyDamageCountRef.current,
        isGloryClear: true,
      });
    } else if (!res.isGlory && res.deathSceneType) {
      const deathId = res.deathSceneType;
      updateEncyclopediaData((prev) => ({
        ...prev,
        deathEndings: { ...prev.deathEndings, [deathId]: true },
      }));
      evaluateAndApplyMissions({
        turn,
        gold,
        hp,
        hull,
        shipLevel,
        weaponLevel,
        loyalty,
        infamy,
        heavyDamageCount: heavyDamageCountRef.current,
        died: true,
      });
    }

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

    const nextTurn = turn + 1;
    const nextEvt = pickNextPirateEvent({
      regionId: region.id,
      usedIds: usedIdsRef.current,
      loyalty,
      infamy,
      turn: nextTurn,
      shipLevel,
      weaponLevel,
      lastBossTurn: lastBossTurnRef.current,
    });
    usedIdsRef.current.add(nextEvt.id);
    if (nextEvt.isBoss) lastBossTurnRef.current = nextTurn;
    setTurn(nextTurn);
    setCurrentEvent(nextEvt);
    setOutcome(null);
    setSelectedChoiceText(null);
    setShowThreatTooltip(false);
  };

  const survivalYears = Math.max(0, age - startAge);
  const survivalDurationLabel =
    survivalYears === 0
      ? `${turn}턴 만에 단명`
      : `${turn}턴 (${survivalYears}년 항해)`;

  const handleCopyResult = async () => {
    if (!ending) return;
    const url = typeof window !== 'undefined' ? window.location.href : '';

    const lines = [
      '[브레인픽 해적으로 살아남기 항해 결산]',
      '',
      `해적 명호: ${pirateName.fullName}`,
      `출항: ${startAge}세 · ${region.name} (${background.name})`,
      `결과: ${ending.title} (${ending.subtitle})`,
    ];

    if (ending.deathReason) {
      lines.push(`사망 원인: ${ending.deathReason}`);
    }

    lines.push(
      `최종 함선 등급: ${shipSpec.name}`,
      `최종 무기 등급: ${weaponSpec.name}`,
      `생존 기록: ${survivalDurationLabel}`,
      `최종 스탯: 은화 ${gold}냥 / 체력 ${hp}% / 내구도 ${hull}% / 충성도 ${loyalty}% / 악명 ${infamy}`
    );

    if (runMissions.length > 0) {
      lines.push(
        `달성 히든 미션: ${runMissions.map((m) => m.title).join(', ')}`
      );
    }

    lines.push('', `나도 출항하기: ${url}`);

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

  const renderUpgradePanelContent = (compactRow: boolean) => (
    <>
      <div
        className={`grid grid-cols-2 gap-1.5 ${
          compactRow ? 'mb-1.5' : 'mb-2'
        }`}
      >
        <div
          className={`rounded-xl bg-[#1E293B] border px-2 py-1 flex items-center gap-2 transition-all duration-300 ${
            shipUpFlash
              ? 'border-amber-400 ring-2 ring-amber-400/70 shadow-[0_0_18px_rgba(251,191,36,0.45)] animate-pulse'
              : 'border-slate-700/80'
          }`}
        >
          <div className="w-11 sm:w-12 shrink-0">
            <ShipIllustration
              level={shipLevel}
              sailStyle={background.sailStyle}
              regionId={region.id}
              className="w-full h-auto"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-amber-300">
              함선 ({shipSpec.tierGroup})
            </div>
            <div className="text-[11px] font-black text-[#F1F5F9] leading-tight truncate">
              {shipSpec.name}
            </div>
          </div>
        </div>

        <div
          className={`rounded-xl bg-[#1E293B] border px-2 py-1 flex items-center gap-2 transition-all duration-300 ${
            weaponUpFlash
              ? 'border-rose-400 ring-2 ring-rose-400/70 shadow-[0_0_18px_rgba(244,63,94,0.45)] animate-pulse'
              : 'border-slate-700/80'
          }`}
        >
          <div className="w-8 sm:w-9 shrink-0">
            <WeaponIllustration level={weaponLevel} className="w-full h-auto" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-rose-300">
              무기 (+{weaponSpec.combatBonus}%)
            </div>
            <div className="text-[11px] font-black text-[#F1F5F9] leading-tight truncate">
              {weaponSpec.name}
            </div>
          </div>
        </div>
      </div>

      <div
        className={`grid ${
          compactRow ? 'grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'
        } gap-1.5`}
      >
        <button
          type="button"
          onClick={handleRepairHull}
          disabled={gold < 30 || hull >= maxHull || isRollingDice}
          className="px-2 py-1.5 rounded-xl border border-sky-500/40 bg-[#1E293B] hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-extrabold text-sky-300 flex items-center gap-1">
            <Shield className="w-3 h-3 shrink-0" />
            <span className="truncate">선체 수리</span>
          </div>
          <div className="text-[10px] font-bold text-slate-300 mt-0.5 truncate">
            -30냥 → +30
          </div>
        </button>

        <button
          type="button"
          onClick={handleRewardCrew}
          disabled={
            gold < 25 || (loyalty >= 100 && hp >= 100) || isRollingDice
          }
          className="px-2 py-1.5 rounded-xl border border-emerald-500/40 bg-[#1E293B] hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-extrabold text-emerald-300 flex items-center gap-1">
            <Users className="w-3 h-3 shrink-0" />
            <span className="truncate">포상·휴식</span>
          </div>
          <div className="text-[10px] font-bold text-slate-300 mt-0.5 truncate">
            -25냥 → +20/+15
          </div>
        </button>

        <button
          type="button"
          onClick={handleUpgradeShip}
          disabled={
            shipLevel >= 20 || gold < shipSpec.upgradeCost || isRollingDice
          }
          className="px-2 py-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-extrabold text-amber-300 flex items-center gap-1">
            <ArrowUpCircle className="w-3 h-3 shrink-0" />
            <span className="truncate">
              {shipLevel >= 20 ? '함선 MAX' : `함선 Lv.${shipLevel + 1}`}
            </span>
          </div>
          <div className="text-[10px] font-bold text-amber-200/90 mt-0.5 truncate">
            {shipLevel >= 20
              ? '전설 달성'
              : `-${shipSpec.upgradeCost}냥 · ${shipSpec.tierGroup}`}
          </div>
        </button>

        <button
          type="button"
          onClick={handleUpgradeWeapon}
          disabled={
            weaponLevel >= 10 || gold < weaponSpec.upgradeCost || isRollingDice
          }
          className="px-2 py-1.5 rounded-xl border border-rose-400/50 bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-extrabold text-rose-300 flex items-center gap-1">
            <Swords className="w-3 h-3 shrink-0" />
            <span className="truncate">
              {weaponLevel >= 10 ? '무기 MAX' : `무기 Lv.${weaponLevel + 1}`}
            </span>
          </div>
          <div className="text-[10px] font-bold text-rose-200/90 mt-0.5 truncate">
            {weaponLevel >= 10
              ? '신기 완성'
              : `-${weaponSpec.upgradeCost}냥 · 방호`}
          </div>
        </button>
      </div>

      {artifacts.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap mt-1.5 pt-1 border-t border-slate-700/70">
          <span className="text-[10px] font-bold text-slate-400">보물:</span>
          {artifacts.map((a) => (
            <span
              key={a.id}
              className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold"
              title={a.desc}
            >
              {a.name} (+{a.bonus}%)
            </span>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div
      style={{ fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif" }}
      className={`w-full max-w-7xl mx-auto tracking-tight flex flex-col justify-between pb-2 lg:pb-0 ${
        screenShake ? 'animate-shake' : ''
      }`}
    >
      {/* 피격 붉은 핏빛 비네트 */}
      {bloodVignette && (
        <div
          className="fixed inset-0 pointer-events-none z-50 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle, rgba(225,29,72,0) 45%, rgba(225,29,72,0.6) 100%)',
          }}
        />
      )}

      {/* 실시간 히든 미션 달성 황금 배지 알림 (3.5초) */}
      {missionBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md pointer-events-none animate-scale-in">
          <div className="rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 px-4 py-3 shadow-2xl border-2 border-amber-200 flex items-center gap-2.5">
            <Trophy className="w-5 h-5 shrink-0 text-slate-950" />
            <div className="min-w-0 text-left">
              <div className="text-xs sm:text-sm font-black leading-tight">
                [히든 미션 달성!] &apos;{missionBanner.title}&apos;
              </div>
              <div className="text-[11px] font-bold text-slate-900 mt-0.5 leading-snug">
                즉시 보상: {missionBanner.rewardText}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== 1. 일체형 다크 히어로 시작 화면 ===== */}
      {phase === 'idle' && (
        <div className="max-w-5xl mx-auto w-full py-2 animate-fade-in-up">
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7 relative min-h-[28dvh] lg:min-h-[380px] overflow-hidden">
              <PirateSceneSVG
                sceneType="voyage"
                regionId="ea"
                shipLevel={9}
                sailStyle="pirate"
                noFrame
                className="w-full h-[28dvh] min-h-[195px] lg:h-full"
              />
              {/* 일러스트 우측 경계 그라데이션 페이드 (PC) & 하단 페이드 (모바일) */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-24 bg-gradient-to-r from-transparent to-[#0B1120] z-30"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none lg:hidden absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent to-[#0B1120] z-30"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center p-6 sm:p-8 text-center lg:text-left bg-[#0B1120] text-[#F1F5F9]">
              <div className="flex justify-center lg:justify-start mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/35 text-xs font-extrabold">
                  <Anchor className="w-3.5 h-3.5" />
                  세계사 해양 생존 · 육성 RPG
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] mb-3 tracking-tight">
                해적으로 살아남기
              </h2>

              <p className="text-[#F1F5F9]/85 text-sm sm:text-[15px] leading-relaxed mb-6">
                20단계 함선 개조와 10단계 무기 강화로 칠대양을 정복하세요.
                <br className="hidden sm:inline" /> 매 턴의 선택이 생사를 가르는 하드코어 해상 로그라이크!
              </p>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={startVoyageRoll}
                  className="w-full px-8 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 rounded-2xl font-black text-base hover:brightness-105 active:scale-[0.98] transition-all shadow-lg shadow-amber-500/20 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Compass className="w-5 h-5" />
                  출항하기
                </button>

                <button
                  type="button"
                  onClick={() => setShowEncyclopedia(true)}
                  className="w-full px-5 py-2.5 rounded-xl bg-[#1E293B] hover:bg-slate-700 border border-amber-500/45 text-amber-300 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  해적 연대기 · 전체 업적 도감 ({encycloProgress.unlocked}/{encycloProgress.total} · {encycloProgress.percent}%)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== 2. 출항 슬롯머신 & 출항 준비 완료 화면 ===== */}
      {(phase === 'rolling' || phase === 'ready') && (
        <div className="py-1 lg:grid lg:grid-cols-12 lg:gap-5 lg:items-start animate-fade-in-up">
          <div className="lg:col-span-6 space-y-2.5">
            <PirateSceneSVG
              sceneType="voyage"
              regionId={region.id}
              shipLevel={shipLevel}
              sailStyle={background.sailStyle}
            />

            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#111827] border border-slate-700 text-amber-300 text-xs font-extrabold">
                <Dices className="w-3.5 h-3.5" />
                {phase === 'rolling'
                  ? '운명의 뱃길을 추첨하는 중...'
                  : '당신의 초기 함선과 출항 배경이 결정되었습니다!'}
              </span>
            </div>

            {phase === 'ready' && (
              <div className="hidden lg:block space-y-2.5">
                <div className="grid grid-cols-5 gap-1.5">
                  <div className="bg-[#111827] border border-rose-500/40 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-rose-300">체력</div>
                    <div className="text-sm font-black text-[#F1F5F9]">{hp}</div>
                  </div>
                  <div className="bg-[#111827] border border-sky-500/40 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-sky-300">내구도</div>
                    <div className="text-sm font-black text-[#F1F5F9]">
                      {hull}/{maxHull}
                    </div>
                  </div>
                  <div className="bg-[#111827] border border-emerald-500/40 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-emerald-300">충성도</div>
                    <div className="text-sm font-black text-[#F1F5F9]">{loyalty}</div>
                  </div>
                  <div className="bg-[#111827] border border-amber-400/50 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-amber-300">은화</div>
                    <div className="text-sm font-black text-amber-300">{gold}</div>
                  </div>
                  <div className="bg-[#111827] border border-slate-600 rounded-xl p-2 text-center">
                    <div className="text-[10px] font-bold text-slate-300">악명</div>
                    <div className="text-sm font-black text-[#F1F5F9]">{infamy}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 잘림 없는 반응형 카드 (해적 명호 + 나이/해역/배경) */}
          <div className="mt-2.5 lg:mt-0 lg:col-span-6 space-y-2.5">
            <div className="rounded-2xl border border-amber-500/50 bg-[#0B1120] p-4 text-center shadow-md transition-all">
              <div className="text-[11px] font-extrabold text-[#FBBF24] mb-1">
                선장의 운명적 명호 (출신 별호 + 해역 본명)
              </div>
              <div
                className={`text-lg sm:text-xl font-black tracking-tight transition-opacity ${
                  slotStep >= 4 ? 'text-[#FFFFFF]' : 'text-[#FFFFFF]/80'
                }`}
              >
                {pirateName.fullName}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                className={`rounded-2xl border p-3.5 transition-all ${
                  slotStep >= 1
                    ? 'bg-[#111827] border-indigo-400/60 text-[#F1F5F9]'
                    : 'bg-[#1E293B] border-slate-700 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300 mb-1">
                  <User className="w-3.5 h-3.5" />
                  출항 나이
                </div>
                <div className="text-xl font-black text-amber-300 mb-1">{age}세</div>
                <p className="text-[13.5px] text-[#F1F5F9]/90 leading-relaxed">
                  {age <= 24
                    ? '혈기왕성한 젊은 나이! 초기 선장 체력이 넉넉합니다.'
                    : '산전수전 다 겪은 노련한 뱃사람! 초기 은화와 악명이 높습니다.'}
                </p>
              </div>

              <div
                className={`rounded-2xl border p-3.5 transition-all ${
                  slotStep >= 2
                    ? 'bg-[#111827] border-amber-400/60 text-[#F1F5F9]'
                    : 'bg-[#1E293B] border-slate-700 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-1">
                  <Compass className="w-3.5 h-3.5" />
                  출항 해역
                </div>
                <div className="text-base font-black text-[#FFFFFF] mb-0.5">
                  {region.name}
                </div>
                <div className="text-xs font-bold text-amber-300/90 mb-1">
                  {region.eraLabel}
                </div>
                <p className="text-[13.5px] text-[#F1F5F9]/90 leading-relaxed">
                  {slotStep >= 2 ? region.desc : '해역 추첨 중...'}
                </p>
              </div>
            </div>

            <div
              className={`rounded-2xl border p-3.5 transition-all ${
                slotStep >= 3
                  ? 'bg-[#111827] border-emerald-400/60 text-[#F1F5F9]'
                  : 'bg-[#1E293B] border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <Anchor className="w-3.5 h-3.5" />
                  출신 배경
                </span>
                {slotStep >= 3 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#1E293B] border border-slate-600 text-[11px] font-bold text-slate-200">
                    {background.sailStyle === 'patched'
                      ? '기운 돛 조각배'
                      : background.sailStyle === 'navy'
                      ? '해군 문양 선체'
                      : '해적 깃발 선체'}
                  </span>
                )}
              </div>
              <div className="text-base sm:text-lg font-black text-[#FFFFFF] mb-1">
                {background.name}
              </div>
              <p className="text-[13.5px] text-[#F1F5F9]/90 leading-relaxed">
                {slotStep >= 3 ? background.desc : '출신 배경 추첨 중...'}
              </p>
            </div>

            {phase === 'ready' && (
              <div className="space-y-2.5 animate-fade-in-up">
                <div className="grid grid-cols-5 gap-1 lg:hidden">
                  <div className="bg-[#111827] border border-rose-500/40 rounded-xl p-1.5 text-center">
                    <div className="text-[10px] font-bold text-rose-300">체력</div>
                    <div className="text-xs font-black text-[#F1F5F9]">{hp}</div>
                  </div>
                  <div className="bg-[#111827] border border-sky-500/40 rounded-xl p-1.5 text-center">
                    <div className="text-[10px] font-bold text-sky-300">내구</div>
                    <div className="text-xs font-black text-[#F1F5F9]">
                      {hull}/{maxHull}
                    </div>
                  </div>
                  <div className="bg-[#111827] border border-emerald-500/40 rounded-xl p-1.5 text-center">
                    <div className="text-[10px] font-bold text-emerald-300">충성</div>
                    <div className="text-xs font-black text-[#F1F5F9]">{loyalty}</div>
                  </div>
                  <div className="bg-[#111827] border border-amber-400/50 rounded-xl p-1.5 text-center">
                    <div className="text-[10px] font-bold text-amber-300">은화</div>
                    <div className="text-xs font-black text-amber-300">{gold}</div>
                  </div>
                  <div className="bg-[#111827] border border-slate-600 rounded-xl p-1.5 text-center">
                    <div className="text-[10px] font-bold text-slate-300">악명</div>
                    <div className="text-xs font-black text-[#F1F5F9]">{infamy}</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={beginFirstTurn}
                    className="flex-1 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all cursor-pointer"
                  >
                    돛을 올려라! 항해 시작
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={startVoyageRoll}
                    className="py-3.5 px-4 rounded-2xl bg-[#1E293B] hover:bg-slate-700 border border-slate-600 text-[#F1F5F9] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    다시 뽑기
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== 3. 본 게임 항해 진행 (비전체화면 PC 700~850px / 모바일 100dvh 무잘림) ===== */}
      {phase === 'playing' && currentEvent && (
        <div className="lg:h-[calc(100dvh-72px)] lg:max-h-[820px] lg:min-h-[560px] lg:overflow-hidden lg:grid lg:grid-cols-12 lg:gap-4 flex flex-col gap-2">
          {/* 왼쪽 영역 (7컬럼): 가변 장면 일러스트 + 5대 스탯 1줄 + 컴팩트 육성 패널 */}
          <div className="lg:col-span-7 flex flex-col gap-2 lg:h-full lg:min-h-0">
            {/* 3-1. 장면 뷰어 */}
            <div className="relative lg:flex-1 lg:min-h-[160px] w-full">
              <PirateSceneSVG
                sceneType={currentEvent.sceneType}
                regionId={region.id}
                shipLevel={shipLevel}
                sailStyle={background.sailStyle}
                isBoss={Boolean(currentEvent.isBoss)}
                eventId={currentEvent.id}
                className="w-full h-[22dvh] min-h-[155px] lg:h-full"
              />
              <div className="absolute top-2 left-2 right-2 z-30 flex items-center justify-between gap-1.5 flex-wrap pointer-events-none">
                <span className="px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-xs text-white text-[10px] sm:text-[11px] font-extrabold">
                  {pirateName.fullName} · {turn}턴 · {age}세
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-xs text-amber-300 text-[10px] sm:text-[11px] font-bold">
                  {region.name} · {currentEvent.era}
                </span>
              </div>
            </div>

            {/* 3-2. 5대 상태 1줄 바 */}
            <div className="grid grid-cols-5 gap-1.5 shrink-0">
              <div className="bg-[#111827] border border-rose-500/40 rounded-xl px-1.5 py-1.5 text-center">
                <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-rose-300">
                  <HeartPulse className="w-3 h-3 shrink-0" />
                  체력
                </div>
                <div
                  className={`text-xs sm:text-sm font-black tabular-nums ${
                    hp <= 30 ? 'text-rose-400 animate-pulse' : 'text-[#F1F5F9]'
                  }`}
                >
                  {hp}
                </div>
              </div>

              <div className="bg-[#111827] border border-sky-500/40 rounded-xl px-1.5 py-1.5 text-center">
                <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-sky-300">
                  <Shield className="w-3 h-3 shrink-0" />
                  내구
                </div>
                <div
                  className={`text-xs sm:text-sm font-black tabular-nums ${
                    hull <= 30 ? 'text-rose-400 animate-pulse' : 'text-[#F1F5F9]'
                  }`}
                >
                  {hull}/{maxHull}
                </div>
              </div>

              <div className="bg-[#111827] border border-emerald-500/40 rounded-xl px-1.5 py-1.5 text-center">
                <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-emerald-300">
                  <Users className="w-3 h-3 shrink-0" />
                  충성
                </div>
                <div
                  className={`text-xs sm:text-sm font-black tabular-nums ${
                    loyalty <= 30 ? 'text-rose-400 animate-pulse' : 'text-[#F1F5F9]'
                  }`}
                >
                  {loyalty}
                </div>
              </div>

              <div className="bg-[#111827] border border-amber-400/50 rounded-xl px-1.5 py-1.5 text-center">
                <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-amber-300">
                  <Coins className="w-3 h-3 shrink-0" />
                  은화
                </div>
                <div className="text-xs sm:text-sm font-black text-amber-300 tabular-nums">
                  {gold}
                </div>
              </div>

              <div className="bg-[#111827] border border-slate-600 rounded-xl px-1.5 py-1.5 text-center">
                <div className="flex items-center justify-center gap-0.5 text-[10px] font-bold text-slate-300">
                  <Skull className="w-3 h-3 shrink-0" />
                  악명
                </div>
                <div className="text-xs sm:text-sm font-black text-[#F1F5F9] tabular-nums">
                  {infamy}
                </div>
              </div>
            </div>

            {/* 3-3A. PC 전용 고정 가로형 [장비 및 함선 육성] 패널 */}
            {!deathReason && (
              <div className="hidden lg:block shrink-0 bg-[#111827] rounded-2xl border border-slate-700/90 p-2.5 text-[#F1F5F9]">
                <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                  <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" />
                    장비 및 함선 육성
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-300">
                      총 보정 +{shipSpec.chanceBonus + weaponSpec.combatBonus + artifactBonus + missionChanceBonus}%
                    </span>
                    {eligibleCrown && (
                      <button
                        type="button"
                        onClick={() => finishWithReason('retired')}
                        disabled={isRollingDice}
                        className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[11px] font-black shadow-md shadow-amber-500/30 hover:brightness-105 active:scale-[0.98] transition-all inline-flex items-center gap-1 cursor-pointer animate-pulse"
                        title={eligibleCrown.title}
                      >
                        <Crown className="w-3.5 h-3.5 shrink-0" />
                        은퇴 및 왕좌 선언
                      </button>
                    )}
                  </div>
                </div>
                {renderUpgradePanelContent(true)}
              </div>
            )}

            {/* 3-3B. 모바일 전용 접이식 1줄 액션 바 */}
            {!deathReason && (
              <div className="lg:hidden bg-[#111827] rounded-xl border border-slate-700/90 text-[#F1F5F9] overflow-hidden">
                <div className="flex items-center justify-between gap-1.5 px-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => setMobileUpgradeOpen((o) => !o)}
                    className="flex-1 flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <span className="text-[11.5px] font-extrabold text-amber-300 flex items-center gap-1.5 truncate">
                      <Wrench className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        선단 정비 및 강화 열기 [함선Lv.{shipLevel} · 무기Lv.{weaponLevel}]
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-300 shrink-0">
                      +{shipSpec.chanceBonus + weaponSpec.combatBonus + artifactBonus + missionChanceBonus}%
                      {mobileUpgradeOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>

                  {eligibleCrown && (
                    <button
                      type="button"
                      onClick={() => finishWithReason('retired')}
                      disabled={isRollingDice}
                      className="px-2 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[10px] font-black shrink-0 inline-flex items-center gap-1 cursor-pointer animate-pulse"
                    >
                      <Crown className="w-3 h-3" />
                      왕좌 선언
                    </button>
                  )}
                </div>

                {mobileUpgradeOpen && (
                  <div className="px-2.5 pb-2.5 pt-1 border-t border-slate-800">
                    {renderUpgradePanelContent(false)}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 오른쪽 영역 (5컬럼): 스토리 본문 + 역사 노트 + 선택지 */}
          <div className="lg:col-span-5 flex flex-col lg:h-full lg:justify-between lg:overflow-y-auto lg:pr-1 space-y-2">
            <div
              className={`bg-[#111827] text-[#F1F5F9] rounded-2xl p-3.5 sm:p-4 space-y-2.5 transition-all duration-300 ${
                goldGlow
                  ? 'border-2 border-amber-400 ring-4 ring-amber-400/45 shadow-[0_0_24px_rgba(251,191,36,0.35)]'
                  : currentEvent.isBoss
                  ? 'border-2 border-rose-500 ring-4 ring-amber-400/35 shadow-[0_0_28px_rgba(244,63,94,0.3)]'
                  : 'border border-slate-700/90 shadow-md'
              }`}
            >
              {currentEvent.isBoss && (
                <div className="flex items-center justify-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-rose-700 via-red-600 to-amber-600 border border-amber-300/70 text-white text-xs font-black tracking-wide shadow-md">
                  <Flame className="w-4 h-4 text-amber-200 shrink-0" />
                  [대함대 보스 조우 · 최고 위험 경보]
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-extrabold text-amber-300">
                    {currentEvent.region}
                  </span>
                  {turn >= 3 && Math.min(28, (turn - 2) * 3) > 0 && (
                    <div className="relative group">
                      <button
                        type="button"
                        onClick={() => setShowThreatTooltip((v) => !v)}
                        title="항해 턴이 누적되어 적의 경계가 삼엄해졌습니다 (성공률 보정)"
                        aria-label="해역 위기 보정 안내"
                        className="text-[11px] font-extrabold text-rose-300 bg-rose-500/20 border border-rose-500/35 px-2.5 py-0.5 rounded-full hover:bg-rose-500/30 transition-colors cursor-help"
                      >
                        해역 위기 보정 -{Math.min(28, (turn - 2) * 3)}%
                      </button>
                      <div
                        role="tooltip"
                        className={`${
                          showThreatTooltip ? 'block' : 'hidden group-hover:block'
                        } absolute right-0 top-full mt-1.5 z-40 w-60 rounded-xl bg-slate-950/95 border border-rose-400/50 px-3 py-2 text-[11px] font-semibold text-rose-100 leading-snug shadow-xl pointer-events-none`}
                      >
                        항해 턴이 누적되어 적의 경계가 삼엄해졌습니다 (성공률 보정)
                      </div>
                    </div>
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-black text-[#FFFFFF] leading-snug mb-1.5">
                  {currentEvent.title}
                </h3>
                <p className="text-[14px] lg:text-[14.5px] text-[#F1F5F9] leading-relaxed">
                  {currentEvent.description}
                </p>
              </div>

              {/* 깊이 있는 역사 기록 노트 박스 */}
              <div className="bg-[#1E293B] border border-amber-400/35 rounded-xl p-2.5 text-xs text-amber-100 leading-relaxed flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold text-amber-300 mr-1.5">
                    [역사 기록 노트]
                  </span>
                  <span>{currentEvent.historyNote}</span>
                </div>
              </div>

              {/* 0.6초 나침반/주사위 회전 긴장 연출 */}
              {isRollingDice && (
                <div className="py-4 text-center">
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 text-slate-950 text-xs sm:text-sm font-black shadow-md">
                    <Compass className="w-4 h-4 animate-spin" />
                    운명의 주사위 판정 중...
                  </div>
                  <div className="text-xs text-slate-300 mt-2 leading-relaxed">
                    {selectedChoiceText}
                  </div>
                </div>
              )}

              {/* 선택지 버튼 (3~4 전략 + 조건부 잠금 + 스탯 미리보기) */}
              {!isRollingDice && !outcome && (
                <div className="space-y-1.5 pt-0.5">
                  {currentEvent.choices.map((c, idx) => {
                    const preview = getChoiceStatPreview(c);
                    const reqCheck = checkChoiceRequirement(c, {
                      gold,
                      infamy,
                      shipLevel,
                      weaponLevel,
                    });
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!reqCheck.met}
                        onClick={() => handleChoose(idx)}
                        className={`w-full text-left px-3 py-2 lg:py-2.5 rounded-xl border transition-all flex flex-col gap-1 ${
                          reqCheck.met
                            ? 'border-slate-600 bg-[#1E293B] hover:bg-slate-700/90 hover:border-amber-400/70 active:scale-[0.99] cursor-pointer'
                            : 'border-slate-800 bg-[#0F172A] opacity-60 cursor-not-allowed'
                        }`}
                      >
                        <span className="text-[13px] lg:text-[13.5px] font-bold text-[#F1F5F9] leading-snug">
                          {c.text}
                        </span>

                        <div className="flex items-center flex-wrap gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${getRiskBadgeClass(
                              c.riskLevel
                            )}`}
                          >
                            위험도: {c.riskLevel}
                          </span>
                          {!reqCheck.met && reqCheck.lockLabel && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[10px] font-extrabold inline-flex items-center gap-1 shrink-0">
                              <Lock className="w-3 h-3" />
                              {reqCheck.lockLabel}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 text-[10px] font-bold">
                            {preview.successText}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/35 text-[10px] font-bold">
                            {preview.riskText}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 판정 결과 표시 */}
              {outcome && (
                <div
                  className={`rounded-xl border p-4 space-y-3 animate-scale-in ${
                    outcome.tier === 'instant_death'
                      ? 'bg-rose-950/80 border-rose-500'
                      : outcome.tier === 'great_success'
                      ? 'bg-amber-950/40 border-amber-400/70'
                      : 'bg-[#1E293B] border-slate-600'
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
                    <span className="text-xs font-bold text-slate-300 tabular-nums">
                      생존 확률 {outcome.finalChance}% · 주사위 {outcome.rollNumber}
                    </span>
                  </div>

                  <p className="text-[14.5px] lg:text-base font-semibold text-[#F1F5F9] leading-relaxed">
                    {outcome.survivalDetail?.text || outcome.deathDetail?.text}
                  </p>

                  {outcome.survivalDetail && (
                    <div className="flex items-center flex-wrap gap-1.5">
                      <DeltaChip label="은화" val={outcome.survivalDetail.effects.gold} />
                      <DeltaChip label="체력" val={outcome.survivalDetail.effects.hp} />
                      <DeltaChip label="내구도" val={outcome.survivalDetail.effects.hull} />
                      <DeltaChip label="충성도" val={outcome.survivalDetail.effects.loyalty} />
                      <DeltaChip label="악명" val={outcome.survivalDetail.effects.infamy} />
                      <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-200 text-[11px] font-bold">
                        +{outcome.survivalDetail.effects.ageDelta}년 경과
                      </span>
                    </div>
                  )}

                  {deathReason && (
                    <div className="p-3 rounded-xl bg-rose-900/70 border border-rose-400 text-rose-100 text-xs sm:text-sm font-extrabold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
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
                      className={`flex-1 py-3 px-4 rounded-xl text-white text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition-all cursor-pointer ${
                        deathReason
                          ? 'bg-rose-600 hover:bg-rose-700'
                          : 'bg-indigo-600 hover:bg-indigo-500'
                      }`}
                    >
                      {deathReason
                        ? '사망 결산 및 묘비명 보기'
                        : age >= 65
                        ? '명예로운 은퇴 결산 보기'
                        : '다음 해역으로 항해 계속'}
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    {!deathReason && eligibleCrown && age < 65 && (
                      <button
                        type="button"
                        onClick={() => finishWithReason('retired')}
                        className="py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Award className="w-4 h-4" />
                        은퇴 및 왕좌 선언
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 항해 연대기 요약 */}
            {logs.length > 0 && (
              <div className="bg-[#111827] rounded-xl border border-slate-700/80 p-3 text-slate-200">
                <div className="text-[11px] font-extrabold text-amber-300 mb-1.5">
                  항해 일지 ({logs.length}건)
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                  {[...logs].reverse().map((l, idx) => (
                    <div
                      key={idx}
                      className="text-xs border-l-2 border-indigo-400 pl-2"
                    >
                      <span className="font-bold text-[#F1F5F9]">
                        {l.age}세 · [{l.tierLabel}] {l.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== 4. 엔딩 결산 & 사망 원인별 맞춤 일러스트 묘비명 카드 ===== */}
      {phase === 'ending' && ending && (
        <div className="py-2 lg:grid lg:grid-cols-12 lg:gap-5 lg:items-start animate-scale-in">
          <div className="lg:col-span-7">
            <PirateSceneSVG
              sceneType={ending.sceneType}
              regionId={region.id}
              shipLevel={shipLevel}
              sailStyle={background.sailStyle}
              locationBadge={ending.locationBadge}
              hideShipBadge={Boolean(ending.isLandDeath)}
            />
          </div>

          <div
            className={`mt-4 lg:mt-0 lg:col-span-5 rounded-3xl shadow-xl p-5 sm:p-6 text-center space-y-4 ${
              ending.isGlory
                ? 'bg-[#111827] text-[#F1F5F9] border-2 border-amber-400 ring-4 ring-amber-400/25'
                : 'bg-[#111827] text-[#F1F5F9] border-2 border-rose-600 ring-4 ring-rose-600/30'
            }`}
          >
            <div>
              <div className="text-xs font-extrabold text-amber-300 mb-1.5">
                {age}세 {ending.isGlory ? '은퇴' : '전사'} · {pirateName.fullName}
              </div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold mb-2 ${
                  ending.isGlory
                    ? 'bg-amber-400/20 border border-amber-400/40 text-amber-300'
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

              <h2 className="text-xl sm:text-2xl font-black text-[#FFFFFF] mb-2">
                {ending.title}
              </h2>

              {ending.deathReason && (
                <div className="mb-3 p-3 rounded-2xl bg-rose-950/90 border border-rose-600 text-rose-200 text-sm font-extrabold">
                  사망 원인: {ending.deathReason}
                </div>
              )}

              <p className="text-[14.5px] lg:text-base text-[#F1F5F9] leading-relaxed">
                {ending.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl p-2.5 border bg-[#1E293B] border-slate-700">
                <div className="text-[11px] font-bold text-slate-400">최종 함선 등급</div>
                <div className="text-xs sm:text-sm font-black text-amber-300 mt-0.5">
                  {shipSpec.name}
                </div>
              </div>

              <div className="rounded-xl p-2.5 border bg-[#1E293B] border-slate-700">
                <div className="text-[11px] font-bold text-slate-400">최종 무기 등급</div>
                <div className="text-xs sm:text-sm font-black text-rose-300 mt-0.5">
                  {weaponSpec.name}
                </div>
              </div>

              <div className="rounded-xl p-2.5 border bg-[#1E293B] border-slate-700">
                <div className="text-[11px] font-bold text-slate-400">생존 턴 수</div>
                <div className="text-xs sm:text-sm font-black text-[#F1F5F9] mt-0.5">
                  {survivalDurationLabel}
                </div>
              </div>

              <div className="rounded-xl p-2.5 border bg-[#1E293B] border-slate-700">
                <div className="text-[11px] font-bold text-slate-400">최종 은화 · 악명</div>
                <div className="text-xs sm:text-sm font-black text-amber-300 mt-0.5">
                  {gold}냥 · 악명 {infamy}
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-300 bg-[#1E293B] rounded-xl p-3 border border-slate-700 leading-relaxed">
              출항 기록: <strong className="text-[#FFFFFF]">{startAge}세</strong> ·{' '}
              {region.name} · {background.name}
            </div>

            {runMissions.length > 0 && (
              <div className="rounded-xl p-3 border border-amber-400/40 bg-amber-500/10 text-left">
                <div className="text-[11px] font-extrabold text-amber-300 mb-1.5 flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" />
                  이번 항해 달성 히든 미션 ({runMissions.length}건)
                </div>
                <div className="flex items-center flex-wrap gap-1.5">
                  {runMissions.map((m) => (
                    <span
                      key={m.id}
                      className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold"
                    >
                      {m.title}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {voyageLogs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowReplayModal(true)}
                  className="w-full py-3 px-4 rounded-2xl bg-[#1E293B] hover:bg-slate-700 border border-amber-400/60 text-amber-300 font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                >
                  <History className="w-4 h-4" />
                  지난 항해 회상하기 (총 {voyageLogs.length}턴)
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyResult}
                className={`w-full py-3 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all cursor-pointer ${
                  ending.isGlory
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? '복사 완료!' : '결과 복사하기'}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowEncyclopedia(true)}
                  className="py-3 px-3 rounded-2xl bg-[#1E293B] hover:bg-slate-700 border border-amber-500/45 text-amber-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  업적 도감 ({encycloProgress.unlocked}/{encycloProgress.total})
                </button>
                <button
                  type="button"
                  onClick={startVoyageRoll}
                  className="py-3 px-3 rounded-2xl bg-[#1E293B] hover:bg-slate-700 border border-slate-600 text-[#F1F5F9] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  새 항해 출항
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 전체 업적 & 엔딩 도감 모달 */}
      <AchievementEncyclopediaModal
        isOpen={showEncyclopedia}
        onClose={() => setShowEncyclopedia(false)}
        data={encyclopedia}
      />

      {/* 지난 항해 회상하기 모달 */}
      <VoyageReplayModal
        isOpen={showReplayModal}
        onClose={() => setShowReplayModal(false)}
        logs={voyageLogs}
        regionId={region.id}
        sailStyle={background.sailStyle}
        pirateFullName={pirateName.fullName}
        endingTitle={ending?.title || '항해 기록'}
      />

      {/* 토스트 알림 */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 animate-toast pointer-events-none">
          <div className="bg-slate-900/95 border border-slate-700 text-white px-5 py-2.5 rounded-full shadow-lg text-xs sm:text-sm font-bold whitespace-nowrap">
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}
