'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Radio,
  Flame,
  Volume2,
  VolumeX,
  Shield,
  Heart,
  Droplets,
  Utensils,
  Thermometer,
  Brain,
  AlertTriangle,
  Backpack,
  Flashlight,
  Wind,
  Hammer,
  BedDouble,
  Zap,
  Moon,
  Sun,
  Compass,
  BookOpen,
  RotateCcw,
  Share2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Eye,
  Lock,
  Skull,
  Award,
  Sparkles,
  LogOut,
  Users,
  Cross,
} from 'lucide-react';
import type {
  ActiveWorkState,
  DayTaskType,
  EndingId,
  GameState,
  InventoryItemId,
  ProtagonistId,
  ScavengeEnemy,
  ScavengeLocationId,
  ScavengeNode,
  ShelterFurnitureNode,
  ShelterId,
} from './types';
import {
  ENDING_CATALOG,
  ITEM_META,
  PROTAGONIST_LIST,
  SCAVENGE_LOCATIONS,
  SHELTER_LIST,
  createInitialFurnitureNodes,
  createInitialGameState,
  type HotspotDef,
} from './gameData';
import {
  calculateLightLeakRisk,
  checkDeathEnding,
  clampStat,
  createScavengeSession,
  evaluateClearEnding,
  getItemSummaryText,
  resolveDayToReport,
  resolveNightScavenge,
} from './gameEngine';
import {
  clearSaveGameData,
  loadGameData,
  loadUnlockedEndings,
  recordUnlockedEnding,
  saveGameData,
} from './saveService';
import { soundManager } from './soundManager';
import CharcoalCanvas from './CharcoalCanvas';
import PrologueSequence from './PrologueSequence';
import RadioDialModal from './RadioDialModal';

export default function LastFrequencyGame() {
  const [ready, setReady] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [savedExists, setSavedExists] = useState(false);
  const [unlockedEndings, setUnlockedEndings] = useState<EndingId[]>([]);
  const [selectedProtagonist, setSelectedProtagonist] = useState<ProtagonistId>('father');
  const [titlePhase, setTitlePhase] = useState<'title' | 'prologue' | 'protagonist_select' | 'shelter_select'>('title');

  // UI 모달 / 상태
  const [showRadioModal, setShowRadioModal] = useState(false);
  const [showEndingsModal, setShowEndingsModal] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<HotspotDef | null>(null);
  const [scavengeEncounter, setScavengeEncounter] = useState<ScavengeEnemy | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<ScavengeLocationId>('mart');
  const [selectedScavengerId, setSelectedScavengerId] = useState<string>('');
  const [prepFlashlight, setPrepFlashlight] = useState(true);
  const [prepGasMask, setPrepGasMask] = useState(false);

  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeWork, setActiveWork] = useState<ActiveWorkState | null>(null);
  const pendingWorkFinishRef = useRef<(() => void) | null>(null);
  const [touchCommand, setTouchCommand] = useState<{
    seq: number;
    dx: number;
    dFloor: number;
  } | null>(null);
  const touchSeqRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // 클라이언트 초기 로드 (localStorage 복원)
  useEffect(() => {
    const existing = loadGameData();
    const endings = loadUnlockedEndings();
    const t = setTimeout(() => {
      setSavedExists(Boolean(existing && existing.phase !== 'ending'));
      setUnlockedEndings(endings);
      setReady(true);
    }, 0);
    return () => {
      clearTimeout(t);
      soundManager.stopAllLoops();
    };
  }, []);

  // 단일 gameState 자동 저장
  useEffect(() => {
    if (!gameState) return;
    saveGameData(gameState);
    const timer = setTimeout(() => {
      if (gameState.phase === 'ending' && gameState.endingId) {
        const updated = recordUnlockedEnding(gameState.endingId);
        setUnlockedEndings(updated);
        setSavedExists(false);
      } else {
        setSavedExists(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [gameState]);

  // 환경 사운드 루프 (빗소리, 모닥불, 심장박동)
  useEffect(() => {
    if (!gameState || gameState.phase === 'ending') {
      soundManager.toggleRainLoop(false);
      soundManager.toggleFireLoop(false);
      soundManager.toggleHeartbeat(false);
      return;
    }

    const inShelter = gameState.phase === 'day' || gameState.phase === 'night_prep';
    const fireLit = inShelter && gameState.facilities.campfireLit && gameState.facilities.campfireFuel > 0;
    soundManager.toggleFireLoop(fireLit);
    soundManager.toggleRainLoop(gameState.phase === 'day' || gameState.phase === 'scavenge');

    const critical = gameState.members.some((m) => m.hp <= 28 || m.mental <= 25);
    soundManager.toggleHeartbeat(critical);
  }, [gameState]);

  // 수색 실시간 타이머 & 방사능 피폭 체크
  const finishScavenge = useCallback((aborted: boolean) => {
    pendingWorkFinishRef.current = null;
    setActiveWork(null);
    setGameState((prev) => {
      if (!prev || !prev.activeScavenge) return prev;
      const updated: GameState = {
        ...prev,
        activeScavenge: { ...prev.activeScavenge, aborted },
      };
      const { nextState, eventAfter } = resolveNightScavenge(updated);
      if (eventAfter?.kind === 'airdrop') {
        soundManager.playHelicopterPass();
      } else if (eventAfter?.kind === 'visitor') {
        soundManager.playDoorKnock();
      }
      return nextState;
    });
    setScavengeEncounter(null);
  }, []);

  const scavengePhase = gameState?.phase;
  const scavengeLoc = gameState?.activeScavenge?.locationId;

  useEffect(() => {
    if (scavengePhase !== 'scavenge' || !scavengeLoc || scavengeEncounter) {
      return;
    }
    const id = setInterval(() => {
      setGameState((prev) => {
        if (!prev || prev.phase !== 'scavenge' || !prev.activeScavenge) return prev;
        const sc = prev.activeScavenge;
        const nextTime = sc.timeLeft - 1;

        // 방사능 오염 구역: 방독면 미착용 시 매초 피폭 피해
        let nextMembers = prev.members;
        if (sc.locationId === 'subway_lab' && !sc.gasMaskOn) {
          nextMembers = prev.members.map((m) => {
            if (m.id !== sc.scavengerId) return m;
            return {
              ...m,
              hp: clampStat(m.hp - 5),
              illness: clampStat(m.illness + 6),
            };
          });
          const death = checkDeathEnding({ ...prev, members: nextMembers }, true);
          if (death) {
            return {
              ...prev,
              members: nextMembers,
              activeScavenge: null,
              phase: 'ending',
              endingId: death,
              endingSummary: '방독면 없이 오염된 지하철·연구소 구역에 진입해 치명적인 방사능에 피폭되었습니다.',
            };
          }
        }

        if (nextTime <= 0) {
          const updated: GameState = {
            ...prev,
            members: nextMembers,
            activeScavenge: { ...sc, timeLeft: 0, aborted: true },
          };
          const { nextState, eventAfter } = resolveNightScavenge(updated);
          if (eventAfter?.kind === 'airdrop') soundManager.playHelicopterPass();
          else if (eventAfter?.kind === 'visitor') soundManager.playDoorKnock();
          return nextState;
        }

        return {
          ...prev,
          members: nextMembers,
          activeScavenge: {
            ...sc,
            timeLeft: nextTime,
            noise: Math.max(5, sc.noise - 1),
          },
        };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [scavengePhase, scavengeLoc, scavengeEncounter]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundManager.setMuted(next);
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    soundManager.setVolume(v);
    if (muted && v > 0) {
      setMuted(false);
      soundManager.setMuted(false);
    }
  };

  // 실시간 작업 게이지 진행 타이머
  const isWorking = Boolean(activeWork);
  useEffect(() => {
    if (!isWorking) return;
    let tickCount = 0;
    const stepMs = 60;

    const id = setInterval(() => {
      tickCount += 1;
      if (tickCount % 12 === 1) {
        soundManager.playHammerRepair();
      }
      setActiveWork((prev) => {
        if (!prev) return null;
        const increment = (100 / (prev.durationSec * 1000)) * stepMs;
        const nextProg = prev.progress + increment;
        if (nextProg >= 100) {
          const finishFn = pendingWorkFinishRef.current;
          pendingWorkFinishRef.current = null;
          setTimeout(() => finishFn?.(), 0);
          return null;
        }
        return { ...prev, progress: nextProg };
      });
    }, stepMs);

    return () => clearInterval(id);
  }, [isWorking]);

  const startTimedWork = useCallback(
    (
      label: string,
      durationSec: number,
      kind: ActiveWorkState['kind'],
      onComplete: () => void
    ) => {
      if (activeWork) {
        showToast('현재 진행 중인 작업을 마친 뒤에 시도하세요.');
        return;
      }
      pendingWorkFinishRef.current = onComplete;
      setActiveWork({
        id: `work_${Date.now()}`,
        label,
        floor: 0,
        x: 0.5,
        progress: 2,
        durationSec,
        kind,
      });
    },
    [activeWork, showToast]
  );

  const handleContinueSaved = () => {
    soundManager.init();
    const loaded = loadGameData();
    if (!loaded) {
      showToast('저장된 데이터가 없습니다.');
      return;
    }
    if (!loaded.facilities.furnitureNodes) {
      loaded.facilities.furnitureNodes = createInitialFurnitureNodes(loaded.shelterId);
    }
    setGameState(loaded);
    const main = loaded.members.find((m) => m.isMainControl) || loaded.members[0];
    setSelectedScavengerId(main?.id || '');
  };

  const handleStartNewGameFlow = () => {
    soundManager.init();
    setTitlePhase('prologue');
  };

  const handleSelectShelterAndBegin = (shelterId: ShelterId) => {
    soundManager.init();
    const fresh = createInitialGameState(selectedProtagonist, shelterId, unlockedEndings);
    setGameState(fresh);
    const main = fresh.members.find((m) => m.isMainControl) || fresh.members[0];
    setSelectedScavengerId(main?.id || '');
    setActiveHotspot(null);
  };

  // 주인공 캔버스 이동
  const handleMovePlayer = useCallback(
    (nextFloor: number, nextX: number, facing: 1 | -1, moving: boolean, climbing: boolean) => {
      if (moving && Math.random() < 0.14) soundManager.playFootstep();

      setGameState((prev) => {
        if (!prev) return prev;
        if (prev.phase === 'day') {
          const shelter = SHELTER_LIST.find((s) => s.id === prev.shelterId) || SHELTER_LIST[0];
          const nextMembers = prev.members.map((m) => {
            if (!m.isMainControl) return m;
            const energyDrop = climbing ? shelter.stairFatigue * 0.25 : 0;
            return {
              ...m,
              floor: nextFloor,
              x: nextX,
              facing,
              energy: clampStat(m.energy - energyDrop),
              animState: climbing ? ('climb' as const) : moving ? ('walk' as const) : ('idle' as const),
            };
          });
          return { ...prev, members: nextMembers };
        }
        if (prev.phase === 'scavenge' && prev.activeScavenge) {
          const sc = prev.activeScavenge;
          return {
            ...prev,
            activeScavenge: {
              ...sc,
              playerFloor: nextFloor,
              playerX: nextX,
              playerFacing: facing,
              playerAnim: climbing ? 'climb' : moving ? 'sneak' : 'idle',
              noise: clampStat(sc.noise + (moving ? 0.35 : 0)),
            },
          };
        }
        return prev;
      });
    },
    []
  );

  // 모바일 터치 D-pad 이동 (순간이동 없이 부드러운 보행/계단 오르기)
  const handleTouchMove = (dx: number, dFloor: number) => {
    if (!gameState || activeWork) return;
    touchSeqRef.current += 1;
    setTouchCommand({ seq: touchSeqRef.current, dx, dFloor });
  };

  // 낮 가구 파쇄 (자원 수급 -> 목재·못 확보)
  const handleSalvageFurniture = (furniture: ShelterFurnitureNode) => {
    if (!gameState || gameState.phase !== 'day' || furniture.salvaged) return;
    if (gameState.dayActionsLeft <= 0) {
      showToast('오늘 낮 행동력을 모두 사용했습니다. [하루 마무리]를 눌러 정산하세요.');
      return;
    }
    const pro =
      PROTAGONIST_LIST.find((p) => p.id === gameState.protagonistId) || PROTAGONIST_LIST[0];
    const duration = Number((2.6 / pro.craftEfficiency).toFixed(1));

    startTimedWork('가구 파쇄 중', duration, 'salvage', () => {
      soundManager.playSuccessChime();
      setGameState((prev) => {
        if (!prev || prev.phase !== 'day') return prev;
        const target = prev.facilities.furnitureNodes.find((f) => f.id === furniture.id);
        if (!target || target.salvaged) return prev;
        const nextInv = { ...prev.inventory };
        const gainedLabels: string[] = [];
        for (const [k, v] of Object.entries(target.yields)) {
          const itemId = k as InventoryItemId;
          if (v && v > 0) {
            nextInv[itemId] = (nextInv[itemId] || 0) + v;
            gainedLabels.push(`${ITEM_META[itemId].name} +${v}`);
          }
        }
        showToast(`파쇄 완료: ${gainedLabels.join(', ')}`);
        return {
          ...prev,
          dayActionsLeft: Math.max(0, prev.dayActionsLeft - 1),
          inventory: nextInv,
          facilities: {
            ...prev.facilities,
            furnitureNodes: prev.facilities.furnitureNodes.map((f) =>
              f.id === furniture.id ? { ...f, salvaged: true } : f
            ),
          },
          logs: [
            `Day ${prev.day}: ${target.label.replace(' (파쇄)', '').replace(' (해체)', '')} 파쇄 (${gainedLabels.join(', ')})`,
            ...prev.logs,
          ].slice(0, 30),
        };
      });
    });
  };

  // 낮 행동 실행 (검증 -> 작업 게이지 -> 행동력 1 소모 및 완료)
  const performDayAction = (
    workLabel: string,
    actionName: string,
    updater: (prev: GameState) => GameState | null
  ) => {
    if (!gameState || gameState.phase !== 'day') return;
    if (gameState.dayActionsLeft <= 0) {
      showToast('오늘 낮 행동력을 모두 사용했습니다. [하루 마무리]를 눌러 정산하세요.');
      return;
    }
    // 사전 조건 검증 (재료 부족 시 게이지 시작 전에 안내)
    const dryCheck = updater(gameState);
    if (!dryCheck) return;

    const pro =
      PROTAGONIST_LIST.find((p) => p.id === gameState.protagonistId) || PROTAGONIST_LIST[0];
    const duration = Number((2.2 / pro.craftEfficiency).toFixed(1));

    startTimedWork(workLabel, duration, 'shelter_work', () => {
      setGameState((prev) => {
        if (!prev || prev.phase !== 'day' || prev.dayActionsLeft <= 0) return prev;
        const next = updater(prev);
        if (!next) return prev;
        soundManager.playSuccessChime();
        return {
          ...next,
          dayActionsLeft: prev.dayActionsLeft - 1,
          logs: [`Day ${prev.day}: ${actionName}`, ...next.logs].slice(0, 30),
        };
      });
    });
  };

  // 가족 개별 식사/물/치료 (행동력 소모 없이 생존 물자 즉시 사용)
  const handleConsumeForMember = (memberId: string, item: 'canned_food' | 'water' | 'bandages' | 'antibiotics' | 'antiseptic' | 'painkillers') => {
    setGameState((prev) => {
      if (!prev) return prev;
      if (prev.inventory[item] <= 0) {
        showToast(`${ITEM_META[item].name}이(가) 부족합니다.`);
        return prev;
      }
      soundManager.playSuccessChime();
      let recoveryDoneMsg = '';
      const nextMembers = prev.members.map((m) => {
        if (m.id !== memberId) return m;
        if (item === 'canned_food') {
          return { ...m, hunger: clampStat(m.hunger + 36), hp: clampStat(m.hp + 5) };
        }
        if (item === 'water') {
          return { ...m, thirst: clampStat(m.thirst + 42), hp: clampStat(m.hp + 4) };
        }
        if (item === 'painkillers') {
          return { ...m, mental: clampStat(m.mental + 22), hp: clampStat(m.hp + 8) };
        }
        // 중상 입은 엄마 치료 또는 일반 상처/질병 치료
        const isInjuredMom = m.bodyType === 'injured_female';
        const woundHeal = item === 'bandages' ? 28 : item === 'antiseptic' ? 22 : 12;
        const illHeal = item === 'antibiotics' ? 35 : item === 'antiseptic' ? 20 : 8;
        const nextWound = clampStat(m.wound - woundHeal);
        const nextIll = clampStat(m.illness - illHeal);
        const nextHp = clampStat(m.hp + 16);
        let nextRec = m.recoveryProgress ?? 0;
        let nextBody = m.bodyType;
        let nextCanWork = m.canWork;
        let nextRole = m.roleLabel;
        let nextAnim = m.animState;

        if (isInjuredMom) {
          nextRec = clampStat(nextRec + (item === 'antibiotics' ? 34 : 28));
          if (nextRec >= 100) {
            nextBody = 'adult_female';
            nextCanWork = true;
            nextRole = '완치 · 조력자 합류';
            nextAnim = 'idle';
            recoveryDoneMsg = '어머니 서지영이 마침내 완치되어 자리에서 일어났습니다! 이제 조력자로 함께 일할 수 있습니다!';
          }
        }
        return {
          ...m,
          hp: nextHp,
          wound: nextWound,
          illness: nextIll,
          recoveryProgress: nextRec,
          bodyType: nextBody,
          canWork: nextCanWork,
          roleLabel: nextRole,
          animState: nextAnim,
        };
      });

      return {
        ...prev,
        inventory: { ...prev.inventory, [item]: prev.inventory[item] - 1 },
        members: nextMembers,
        maxDayActions: recoveryDoneMsg ? prev.maxDayActions + 1 : prev.maxDayActions,
        logs: recoveryDoneMsg
          ? [recoveryDoneMsg, ...prev.logs].slice(0, 30)
          : [`${ITEM_META[item].name} 사용 완료`, ...prev.logs].slice(0, 30),
      };
    });
  };

  // 조력자 작업 지시 (엄마 모드 / 엄마 완치된 아들 모드)
  const handleAssignHelperTask = (memberId: string, task: DayTaskType) => {
    setGameState((prev) => {
      if (!prev || prev.phase !== 'day') return prev;
      const shelter = SHELTER_LIST.find((s) => s.id === prev.shelterId) || SHELTER_LIST[0];
      let msg = '';
      const inv = { ...prev.inventory };
      const fac = { ...prev.facilities };

      if (task === 'repair_window') {
        const idx = fac.windowsRepaired.findIndex((w) => !w);
        if (idx === -1) {
          showToast('이미 모든 창문이 보수되었습니다.');
          return prev;
        }
        if (inv.wood < 1 || inv.nails < 1) {
          showToast('목재 판자 1개와 못 1개가 필요합니다.');
          return prev;
        }
        inv.wood -= 1;
        inv.nails -= 1;
        fac.windowsRepaired = fac.windowsRepaired.map((w, i) => (i === idx ? true : w));
        soundManager.playHammerRepair();
        msg = '조력자가 창문 1곳을 판자로 단단히 막았습니다.';
      } else if (task === 'clear_rubble') {
        if (fac.rubbleCleared >= fac.rubbleTotal) {
          showToast('은신처 잔해를 모두 정리했습니다.');
          return prev;
        }
        fac.rubbleCleared += 1;
        inv.wood += 1;
        inv.parts += 1;
        soundManager.playHammerRepair();
        msg = '조력자가 잔해를 치워 목재 1, 고철 부품 1을 건졌습니다.';
      } else if (task === 'cook') {
        if (inv.wood < 1) {
          showToast('불씨용 목재 1개가 필요합니다.');
          return prev;
        }
        inv.wood -= 1;
        fac.campfireLit = true;
        fac.campfireFuel = clampStat(fac.campfireFuel + 35);
        msg = '조력자가 모닥불을 지펴 은신처 온기를 올렸습니다.';
      }

      const nextMembers = prev.members.map((m) =>
        m.id === memberId
          ? {
              ...m,
              assignedTask: task,
              energy: clampStat(m.energy - 14),
              floor: shelter.campfirePos.floor,
              animState: task === 'cook' ? ('sit_fire' as const) : ('work' as const),
            }
          : m
      );
      showToast(msg || '조력자 작업 완료');
      return {
        ...prev,
        inventory: inv,
        facilities: fac,
        members: nextMembers,
        logs: msg ? [msg, ...prev.logs].slice(0, 30) : prev.logs,
      };
    });
  };

  // 라디오 주파수 단서 수신
  const handleReceiveClue = (clueId: string) => {
    soundManager.playSuccessChime();
    setGameState((prev) => {
      if (!prev) return prev;
      let unlockedLoc: ScavengeLocationId | undefined;
      let clueTitle = '';
      const nextClues = prev.frequency.realClues.map((c) => {
        if (c.id !== clueId) return c;
        unlockedLoc = c.unlocksLocation;
        clueTitle = c.title;
        return { ...c, received: true, receivedDay: prev.day };
      });
      const nextCount = nextClues.filter((c) => c.received).length;
      const nextLocations =
        unlockedLoc && !prev.unlockedLocations.includes(unlockedLoc)
          ? [...prev.unlockedLocations, unlockedLoc]
          : prev.unlockedLocations;
      const nextMutantStage =
        unlockedLoc === 'subway_lab' && prev.frequency.mutantQuestStage < 1
          ? 1
          : prev.frequency.mutantQuestStage;

      const genPowered = prev.facilities.generatorRunning && prev.facilities.generatorFuel > 0;
      const nextBattery = genPowered
        ? prev.facilities.radioBattery
        : Math.max(0, prev.facilities.radioBattery - 18);

      showToast(`단서 해독 완료: ${clueTitle}`);
      return {
        ...prev,
        unlockedLocations: nextLocations,
        facilities: { ...prev.facilities, radioBattery: nextBattery },
        frequency: {
          ...prev.frequency,
          realClues: nextClues,
          cluesFound: nextCount,
          mutantQuestStage: nextMutantStage,
        },
        logs: [
          `[라디오 단서 ${nextCount}/4] ${clueTitle} 수신 성공!`,
          ...prev.logs,
        ].slice(0, 30),
      };
    });
  };

  const handleHearDecoy = (decoyId: string, isRaiderBait: boolean) => {
    soundManager.playAlertBeep();
    setGameState((prev) => {
      if (!prev) return prev;
      const nextDecoys = prev.frequency.decoys.map((d) =>
        d.id === decoyId ? { ...d, heard: true } : d
      );
      showToast(
        isRaiderBait
          ? '약탈자 미끼 송신입니다! 주변 경계심이 높아졌습니다.'
          : '가짜/자동 송신 방송이었습니다.'
      );
      return {
        ...prev,
        frequency: { ...prev.frequency, decoys: nextDecoys },
      };
    });
  };

  // 밤 수색지 노드 탐색 (시간이 걸리는 작업 게이지 적용)
  const handleScavengeNode = (node: ScavengeNode) => {
    if (!gameState || !gameState.activeScavenge || node.searched) return;
    const duration = node.locked ? 2.4 : 1.7;

    startTimedWork('물자 수색 중', duration, 'scavenge_search', () => {
      soundManager.playSuccessChime();
      setGameState((prev) => {
        if (!prev || !prev.activeScavenge) return prev;
        const sc = prev.activeScavenge;
        const currentBagCount = Object.values(sc.bag).reduce((a, b) => a + (b || 0), 0);

        const nextBag = { ...sc.bag };
        const gained: InventoryItemId[] = [];
        const countToPick = node.id === 'airdrop_crate' ? 3 : 2;

        for (let i = 0; i < countToPick; i++) {
          if (currentBagCount + gained.length >= sc.bagCapacity) break;
          const item =
            node.possibleLoot[Math.floor(Math.random() * node.possibleLoot.length)];
          nextBag[item] = (nextBag[item] || 0) + 1;
          gained.push(item);
        }

        let nextFreq = prev.frequency;
        const extraLogs: string[] = [];

        if (node.isClueNode && nextFreq.cluesFound < 4) {
          const nextUnreal = nextFreq.realClues.find((c) => !c.received);
          if (nextUnreal) {
            extraLogs.push(`[핵심 단서] ${node.label}에서 주파수 단서(${nextUnreal.freq.toFixed(1)} MHz) 메모를 발견했다!`);
            showToast(`단서 주파수 메모 발견: ${nextUnreal.freq.toFixed(1)} MHz`);
          }
        }
        if (node.isMutantLoreNode) {
          nextFreq = { ...nextFreq, mutantQuestStage: 3 };
          extraLogs.push('[기밀 해금] 변이체가 핵전쟁 방사능 피폭 실험체였다는 연구 일지를 확보했다!');
          showToast('히든 진실: 연구소 기밀 일지를 확보했습니다!');
        } else if (sc.locationId === 'subway_lab' && nextFreq.mutantQuestStage < 2) {
          nextFreq = { ...nextFreq, mutantQuestStage: 2 };
        }

        const gainedLabel =
          gained.length > 0
            ? gained.map((g) => ITEM_META[g].name).join(', ')
            : '가방이 가득 참!';

        return {
          ...prev,
          frequency: nextFreq,
          activeScavenge: {
            ...sc,
            bag: nextBag,
            noise: clampStat(sc.noise + (node.locked ? 22 : 12)),
            nodes: sc.nodes.map((n) => (n.id === node.id ? { ...n, searched: true } : n)),
            logs: [...extraLogs, `${node.label} 수색: ${gainedLabel}`, ...sc.logs].slice(0, 12),
          },
        };
      });
    });
  };

  // 수색지 조우 선택 처리
  const handleResolveScavengeEnemy = (choice: 'trade' | 'help' | 'rob' | 'fight' | 'sneak') => {
    if (!scavengeEncounter || !gameState?.activeScavenge) return;
    const enemy = scavengeEncounter;
    const pro = PROTAGONIST_LIST.find((p) => p.id === gameState.protagonistId) || PROTAGONIST_LIST[0];

    setGameState((prev) => {
      if (!prev || !prev.activeScavenge) return prev;
      const sc = prev.activeScavenge;
      const nextBag = { ...sc.bag };
      let nextKarma = prev.karma;
      let nextViolent = prev.violentActs;
      let nextHelped = prev.helpedCount;
      let nextMembers = prev.members;
      let msg = '';

      if (choice === 'sneak') {
        msg = `${enemy.name}의 시선을 피해 조용히 지나쳤다.`;
      } else if (choice === 'help') {
        nextKarma = Math.min(100, nextKarma + 15);
        nextHelped += 1;
        msg = `${enemy.name}에게 여분 물을 건네고 가족 행방 이야기를 들었다 (카르마 상승).`;
      } else if (choice === 'trade') {
        nextBag.canned_food = (nextBag.canned_food || 0) + 1;
        nextBag.bandages = (nextBag.bandages || 0) + 1;
        msg = `${enemy.name}와 물자를 교환해 통조림과 붕대를 얻었다.`;
      } else if (choice === 'rob') {
        nextKarma = Math.max(-100, nextKarma - 25);
        nextViolent += 1;
        nextBag.canned_food = (nextBag.canned_food || 0) + 2;
        nextBag.battery = (nextBag.battery || 0) + 1;
        msg = `${enemy.name}의 배낭을 무력으로 빼앗았다 (도덕성 크게 하락).`;
      } else if (choice === 'fight') {
        soundManager.playHammerRepair();
        const dmgTaken = Math.max(8, Math.round((enemy.kind === 'mutant' ? 32 : 22) / pro.combatPower));
        nextMembers = prev.members.map((m) =>
          m.id === sc.scavengerId
            ? { ...m, hp: clampStat(m.hp - dmgTaken), wound: clampStat(m.wound + 14) }
            : m
        );
        if (enemy.kind === 'mutant') {
          nextBag.antibiotics = (nextBag.antibiotics || 0) + 1;
        } else {
          nextBag.parts = (nextBag.parts || 0) + 1;
          nextBag.canned_food = (nextBag.canned_food || 0) + 1;
        }
        msg = `${enemy.name}와 교전하여 제압했다 (HP -${dmgTaken}).`;
      }

      const nextState: GameState = {
        ...prev,
        karma: nextKarma,
        violentActs: nextViolent,
        helpedCount: nextHelped,
        members: nextMembers,
        activeScavenge: {
          ...sc,
          bag: nextBag,
          noise: clampStat(sc.noise + (choice === 'sneak' ? 4 : 18)),
          enemies: sc.enemies.map((e) => (e.id === enemy.id ? { ...e, resolved: true } : e)),
          logs: [msg, ...sc.logs].slice(0, 12),
        },
      };

      const death = checkDeathEnding(nextState);
      if (death) {
        return {
          ...nextState,
          activeScavenge: null,
          phase: 'ending',
          endingId: death,
          endingSummary: `${enemy.name}와의 충돌 끝에 목숨을 잃었습니다.`,
        };
      }
      return nextState;
    });
    setScavengeEncounter(null);
  };

  // 돌발 아침 이벤트 선택 처리
  const handleEventChoice = (choiceId: string) => {
    if (!gameState || !gameState.activeEvent) return;
    const ev = gameState.activeEvent;

    if (ev.kind === 'rescue_choice') {
      if (choiceId === 'go_rescue') {
        const ending = evaluateClearEnding(gameState);
        soundManager.playSuccessChime();
        setGameState((prev) =>
          prev
            ? {
                ...prev,
                phase: 'ending',
                activeEvent: null,
                endingId: ending,
                endingSummary: ENDING_CATALOG[ending].description,
              }
            : prev
        );
        return;
      } else {
        setGameState((prev) =>
          prev
            ? {
                ...prev,
                day: prev.day + 1,
                phase: 'day',
                dayActionsLeft: prev.maxDayActions,
                activeEvent: null,
                frequency: {
                  ...prev.frequency,
                  hesitationCount: prev.frequency.hesitationCount + 2,
                },
                logs: [`Day ${prev.day + 1}: 출발을 하루 미뤘다. 가족과 엇갈릴까 봐 마음이 초조하다.`, ...prev.logs].slice(0, 30),
              }
            : prev
        );
        return;
      }
    }

    setGameState((prev) => {
      if (!prev) return prev;
      const inv = { ...prev.inventory };
      let members = prev.members;
      let karma = prev.karma;
      let violent = prev.violentActs;
      let helped = prev.helpedCount;
      let logText = '';

      if (choiceId === 'visitor_open_trap') {
        soundManager.playAlertBeep();
        members = members.map((m) =>
          m.isMainControl
            ? { ...m, hp: clampStat(m.hp - 26), wound: clampStat(m.wound + 24) }
            : m
        );
        if (inv.canned_food > 0) inv.canned_food -= 1;
        logText = '부상자를 가장한 약탈자의 함정에 당해 큰 부상을 입고 식량을 빼앗겼다!';
      } else if (choiceId === 'visitor_trade') {
        if (inv.wood >= 2) {
          inv.wood -= 2;
          inv.canned_food += 2;
          karma = Math.min(100, karma + 10);
          logText = '방문한 상인과 목재 2개를 통조림 2개로 교환했다.';
        } else {
          showToast('목재 판자 2개가 부족해 거래하지 못했습니다.');
          return prev;
        }
      } else if (choiceId === 'visitor_help') {
        if (inv.water >= 1) {
          inv.water -= 1;
          karma = Math.min(100, karma + 22);
          helped += 1;
          logText = '지친 방문객에게 생수를 나눠주었다. 그가 고맙다며 가족의 인상착의 소문을 전해줬다.';
        } else {
          showToast('나눠줄 생수가 없습니다.');
          return prev;
        }
      } else if (choiceId === 'visitor_rob') {
        inv.canned_food += 2;
        inv.battery += 1;
        karma = Math.max(-100, karma - 30);
        violent += 1;
        logText = '방문한 상인의 배낭을 강탈해 쫓아냈다 (도덕성 크게 하락).';
      } else if (choiceId === 'cure_med') {
        if (inv.antibiotics > 0 || inv.painkillers > 0) {
          if (inv.antibiotics > 0) inv.antibiotics -= 1;
          else inv.painkillers -= 1;
          members = members.map((m) =>
            m.id === 'daughter'
              ? { ...m, illness: 0, hp: clampStat(m.hp + 20), mental: clampStat(m.mental + 18) }
              : m
          );
          logText = '서연이에게 약을 먹여 열이 내렸다.';
        } else {
          showToast('약품이 부족합니다.');
          return prev;
        }
      } else if (choiceId === 'cure_hug') {
        members = members.map((m) => {
          if (m.isMainControl) return { ...m, energy: clampStat(m.energy - 20) };
          if (m.id === 'daughter') return { ...m, illness: clampStat(m.illness - 15), mental: clampStat(m.mental + 22) };
          return m;
        });
        logText = '밤새 서연이를 안아주고 간호해 안정을 되찾았다.';
      } else {
        logText = '아침 돌발 상황을 정리하고 새로운 하루를 시작했다.';
      }

      const nextState: GameState = {
        ...prev,
        day: prev.day + 1,
        phase: 'day',
        dayActionsLeft: prev.maxDayActions,
        inventory: inv,
        members,
        karma,
        violentActs: violent,
        helpedCount: helped,
        activeEvent: null,
        logs: [`Day ${prev.day + 1}: ${logText}`, ...prev.logs].slice(0, 30),
      };

      const death = checkDeathEnding(nextState);
      if (death) {
        return {
          ...nextState,
          phase: 'ending',
          endingId: death,
          endingSummary: logText,
        };
      }
      return nextState;
    });
  };

  if (!ready) {
    return (
      <div className="bg-[#0e1014] rounded-2xl p-8 text-center text-zinc-400 min-h-[420px] flex items-center justify-center">
        마지막 주파수 신호를 수신하는 중...
      </div>
    );
  }

  // ===== 0. 타이틀 / 프롤로그 / 주인공 / 은신처 선택 =====
  if (!gameState) {
    if (titlePhase === 'prologue') {
      return <PrologueSequence onComplete={() => setTitlePhase('protagonist_select')} />;
    }

    if (titlePhase === 'protagonist_select') {
      return (
        <div className="bg-[#111318] text-zinc-100 rounded-2xl border border-zinc-800 p-4 sm:p-6">
          <div className="mb-5">
            <span className="text-[11px] font-bold text-[#ff9d42] tracking-wider">STEP 1 · 주인공 선택</span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">누구의 시선으로 가족을 찾으시겠습니까?</h2>
            <p className="text-xs text-zinc-400 mt-1">
              실종된 나머지 2명의 가족이 함께 있는지, 각자 흩어졌는지는 라디오 주파수를 추적하기 전까지 알 수 없습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
            {PROTAGONIST_LIST.map((p) => {
              const selected = selectedProtagonist === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedProtagonist(p.id)}
                  className={`text-left rounded-xl p-4 border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    selected
                      ? 'bg-[#1a1d24] border-[#ff9d42] shadow-lg'
                      : 'bg-[#14161c] border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-base font-black text-white">{p.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-[#ff9d42] text-[10px] font-bold">
                        {p.difficultyLabel}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-zinc-300 mb-1">동행: {p.companionName}</div>
                    <div className="text-[11px] text-zinc-500 mb-2.5">{p.missingText}</div>
                    <p className="text-xs text-zinc-300 leading-relaxed mb-3">{p.summary}</p>
                  </div>
                  <div className="space-y-1 pt-2 border-t border-zinc-800 text-[11px]">
                    <div className="text-emerald-400 font-semibold">+ {p.pros}</div>
                    <div className="text-rose-400 font-semibold">- {p.cons}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTitlePhase('title')}
              className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300 cursor-pointer"
            >
              돌아가기
            </button>
            <button
              type="button"
              onClick={() => setTitlePhase('shelter_select')}
              className="px-6 py-2.5 rounded-xl bg-[#ff9d42] hover:opacity-90 text-zinc-950 font-black text-sm cursor-pointer"
            >
              첫 은신처 선택하기
            </button>
          </div>
        </div>
      );
    }

    if (titlePhase === 'shelter_select') {
      return (
        <div className="bg-[#111318] text-zinc-100 rounded-2xl border border-zinc-800 p-4 sm:p-6">
          <div className="mb-5">
            <span className="text-[11px] font-bold text-[#ff9d42] tracking-wider">STEP 2 · 첫 은신처 선택</span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">약탈자들의 추격을 피해 어디로 숨으시겠습니까?</h2>
            <p className="text-xs text-zinc-400 mt-1">
              건물마다 2D 단면도 구조와 방어력, 빛 누출 위험도, 발전기 배치 여부가 크게 다릅니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
            {SHELTER_LIST.map((s) => (
              <div
                key={s.id}
                className="rounded-xl p-4 bg-[#14161c] border border-zinc-800 hover:border-[#ff9d42] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-base font-black text-white">{s.name}</h3>
                    <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 text-[10px] font-bold">
                      {s.floors}층 단면
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed mb-3">{s.summary}</p>
                  <div className="space-y-1 text-[11px] mb-4">
                    <div className="text-emerald-400 font-semibold">+ {s.pros}</div>
                    <div className="text-rose-400 font-semibold">- {s.cons}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectShelterAndBegin(s.id)}
                  className="w-full py-2.5 rounded-xl bg-[#ff9d42] hover:opacity-90 text-zinc-950 font-black text-xs sm:text-sm cursor-pointer"
                >
                  이 건물로 숨어들기
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setTitlePhase('protagonist_select')}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300 cursor-pointer"
          >
            주인공 다시 고르기
          </button>
        </div>
      );
    }

    // 메인 타이틀 화면
    const clearCount = unlockedEndings.filter((id) => ENDING_CATALOG[id]?.category === 'clear').length;
    return (
      <div className="relative bg-[#0c0d10] text-zinc-100 rounded-2xl border border-zinc-800 p-6 sm:p-10 overflow-hidden shadow-2xl">
        <div
          className="absolute -right-24 -top-24 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(255,157,66,0.2) 0%, rgba(255,157,66,0) 70%)' }}
        />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-[#ff9d42]/40 text-[#ff9d42] text-xs font-bold mb-4">
            <Radio className="w-3.5 h-3.5" />
            핵전쟁 생존 전략 · 2D 목탄화 시뮬레이션
          </div>

          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white mb-3">
            마지막 주파수 <span className="text-zinc-500 font-bold text-lg sm:text-2xl">Last Frequency</span>
          </h2>
          <p className="text-sm sm:text-base text-[#ff9d42] font-semibold italic mb-4">
            &ldquo;세상의 모든 주파수가 끊긴 날, 사랑하는 이의 목소리만이 살아남아야 할 이유가 되었다.&rdquo;
          </p>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-6">
            폐허가 된 도시의 2D 단면도 은신처를 직접 돌아다니며 창문을 막고 모닥불을 지피세요.
            밤에는 외부 건물을 수색하고, 88.5~108.0MHz 단파 라디오 주파수를 맞춰 흩어진 가족의 단서를 찾아내야 합니다.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {savedExists && (
              <button
                type="button"
                onClick={handleContinueSaved}
                className="px-6 py-3 rounded-xl bg-[#ff9d42] hover:opacity-90 text-zinc-950 font-black text-sm flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                이어서 생존하기
              </button>
            )}
            <button
              type="button"
              onClick={handleStartNewGameFlow}
              className={`px-6 py-3 rounded-xl font-black text-sm flex items-center gap-2 cursor-pointer ${
                savedExists
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700'
                  : 'bg-[#ff9d42] hover:opacity-90 text-zinc-950'
              }`}
            >
              <Flame className="w-4 h-4" />
              새 게임 시작
            </button>
            <button
              type="button"
              onClick={() => setShowEndingsModal(true)}
              className="px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#ff9d42]" />
              엔딩 도감 ({clearCount}/5)
            </button>
          </div>
        </div>

        {/* 엔딩 도감 모달 */}
        {showEndingsModal && (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setShowEndingsModal(false)}
          >
            <div
              className="bg-[#14161b] border border-zinc-700 rounded-2xl max-w-lg w-full p-5 max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#ff9d42]" />
                  멀티 엔딩 도감 ({unlockedEndings.length}/{Object.keys(ENDING_CATALOG).length})
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEndingsModal(false)}
                  className="text-xs font-bold text-zinc-400 hover:text-white cursor-pointer"
                >
                  닫기
                </button>
              </div>
              <div className="space-y-2">
                {Object.values(ENDING_CATALOG).map((end) => {
                  const unlocked = unlockedEndings.includes(end.id);
                  return (
                    <div
                      key={end.id}
                      className={`p-3 rounded-xl border text-xs ${
                        unlocked
                          ? 'bg-zinc-900 border-[#ff9d42]/40 text-zinc-100'
                          : 'bg-zinc-950 border-zinc-800/80 text-zinc-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-black">
                          {unlocked ? end.title : '??? (미해금 엔딩)'}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-800">
                          {end.subtitle}
                        </span>
                      </div>
                      <p className="leading-relaxed opacity-85">
                        {unlocked ? end.description : '플레이를 통해 조건을 달성하면 기록됩니다.'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===== 공통 상단 바 (생존 일수 · 음향 · 저장 · 나가기) =====
  const shelterMeta = SHELTER_LIST.find((s) => s.id === gameState.shelterId) || SHELTER_LIST[0];
  const proMeta = PROTAGONIST_LIST.find((p) => p.id === gameState.protagonistId) || PROTAGONIST_LIST[0];
  const lightLeakRisk = calculateLightLeakRisk(gameState);

  const renderTopHud = () => (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#14161b] border border-zinc-800 text-zinc-100 mb-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ff9d42] text-zinc-950 font-black text-xs">
          {gameState.phase === 'scavenge' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          Day {gameState.day}
        </span>
        <span className="text-xs font-bold text-zinc-300">{shelterMeta.name}</span>
        <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-[#ff9d42] text-[11px] font-bold">
          단서 {gameState.frequency.cluesFound}/4
        </span>
        <span
          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
            lightLeakRisk >= 55 ? 'bg-rose-950 text-rose-300' : 'bg-zinc-800 text-zinc-300'
          }`}
        >
          발각 위험 {lightLeakRisk}%
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleMute}
          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
          aria-label="음소거 토글"
        >
          {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-[#ff9d42]" />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          onChange={(e) => handleVolumeChange(Number(e.target.value))}
          className="w-16 accent-[#ff9d42] cursor-pointer hidden sm:block"
          aria-label="볼륨 조절"
        />
        <button
          type="button"
          onClick={() => {
            soundManager.stopAllLoops();
            setGameState(null);
            setTitlePhase('title');
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          메뉴
        </button>
      </div>
    </div>
  );

  // ===== 1. 엔딩 화면 =====
  if (gameState.phase === 'ending' && gameState.endingId) {
    const endMeta = ENDING_CATALOG[gameState.endingId];
    const isClear = endMeta.category === 'clear';
    const handleCopyEnding = async () => {
      const url = typeof window !== 'undefined' ? window.location.href : '';
      const text = `[브레인픽] 마지막 주파수\n주인공: ${proMeta.name}\n생존 일수: ${gameState.day}일\n도달 엔딩: ${endMeta.title} (${endMeta.subtitle})\n${url}`;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast('생존 기록이 복사되었습니다!');
    };

    return (
      <div className="bg-[#0e1014] text-zinc-100 rounded-2xl border border-zinc-800 p-6 sm:p-8">
        <div className="max-w-xl mx-auto text-center">
          <div
            className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
              isClear
                ? 'bg-[#ff9d42]/15 border border-[#ff9d42]/50 text-[#ff9d42]'
                : 'bg-rose-950/60 border border-rose-500/40 text-rose-400'
            }`}
          >
            {isClear ? <Radio className="w-8 h-8" /> : <Skull className="w-8 h-8" />}
          </div>
          <div className="text-xs font-bold text-[#ff9d42] mb-1">
            Day {gameState.day} · {endMeta.subtitle}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">{endMeta.title}</h2>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4">{endMeta.description}</p>
          {gameState.endingSummary && gameState.endingSummary !== endMeta.description && (
            <p className="text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-xl p-3 mb-5">
              {gameState.endingSummary}
            </p>
          )}

          <div className="grid grid-cols-3 gap-2 mb-6 text-xs">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <div className="text-zinc-500 font-bold">생존 일수</div>
              <div className="text-lg font-black text-white">{gameState.day}일</div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <div className="text-zinc-500 font-bold">수신 단서</div>
              <div className="text-lg font-black text-[#ff9d42]">{gameState.frequency.cluesFound}/4</div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <div className="text-zinc-500 font-bold">누적 카르마</div>
              <div className="text-lg font-black text-white">{gameState.karma}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <button
              type="button"
              onClick={handleCopyEnding}
              className="px-5 py-3 rounded-xl bg-[#ff9d42] hover:opacity-90 text-zinc-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              생존 결과 공유하기
            </button>
            <button
              type="button"
              onClick={() => {
                clearSaveGameData();
                setSavedExists(false);
                setGameState(null);
                setTitlePhase('title');
              }}
              className="px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              타이틀로 돌아가기
            </button>
          </div>
        </div>
        {toastMsg && (
          <div className="fixed bottom-6 left-1/2 z-50 animate-toast pointer-events-none">
            <div className="bg-zinc-900 text-white px-5 py-2.5 rounded-full shadow-lg text-xs font-bold">
              {toastMsg}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===== 2. 일일 정산 리포트 화면 =====
  if (gameState.phase === 'day_report' && gameState.lastDayReport) {
    const rep = gameState.lastDayReport;
    return (
      <div className="bg-[#0e1014] text-zinc-100 rounded-2xl border border-zinc-800 p-4 sm:p-6">
        {renderTopHud()}
        <div className="max-w-2xl mx-auto bg-[#14161b] border border-zinc-800 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2 text-[#ff9d42] text-xs font-bold mb-1">
            <Moon className="w-4 h-4" />
            DAY {rep.day} 일일 결산 리포트
          </div>
          <h2 className="text-xl font-black text-white mb-4">어둠이 내려앉기 전, 은신처 상태 점검</h2>

          <div className="grid grid-cols-2 gap-2.5 mb-4 text-xs">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <div className="text-zinc-400 font-bold mb-1">야간 발각 위험도</div>
              <div className={`text-xl font-black ${rep.lightLeakRisk >= 55 ? 'text-rose-400' : 'text-[#ff9d42]'}`}>
                {rep.lightLeakRisk}%
              </div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <div className="text-zinc-400 font-bold mb-1">은신처 온기</div>
              <div className="text-xs font-bold text-zinc-200">{rep.tempNote}</div>
            </div>
          </div>

          <div className="space-y-2 mb-5">
            {rep.highlights.map((h, i) => (
              <div key={i} className="px-3 py-2 rounded-lg bg-zinc-900/70 border border-zinc-800 text-xs text-zinc-300">
                • {h}
              </div>
            ))}
          </div>

          {/* 정산 후 가족 스탯 요약 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
            {gameState.members.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                <div className="font-black text-white mb-1">{m.name}</div>
                <div className="flex flex-wrap gap-2 text-[11px] text-zinc-300">
                  <span>체력 {m.hp}</span>
                  <span>포만 {m.hunger}</span>
                  <span>수분 {m.thirst}</span>
                  <span>체온 {m.warmth}</span>
                  <span>정신 {m.mental}</span>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setGameState((prev) => (prev ? { ...prev, phase: 'night_prep' } : prev))
            }
            className="w-full py-3.5 rounded-xl bg-[#ff9d42] hover:opacity-90 text-zinc-950 font-black text-sm cursor-pointer"
          >
            밤 역할 배치 및 수색 준비로 이동
          </button>
        </div>
      </div>
    );
  }

  // ===== 3. 밤 역할 배치 & 외부 수색지 선택 화면 =====
  if (gameState.phase === 'night_prep') {
    const workableMembers = gameState.members.filter((m) => m.canWork);
    const guardCandidate =
      workableMembers.find((m) => m.id !== selectedScavengerId)?.id ?? null;

    return (
      <div className="bg-[#0e1014] text-zinc-100 rounded-2xl border border-zinc-800 p-4 sm:p-6">
        {renderTopHud()}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* 좌측: 수색조 & 장비 배치 */}
          <div className="lg:col-span-5 bg-[#14161b] border border-zinc-800 rounded-2xl p-4 space-y-4">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-[#ff9d42]" />
                밤 역할 배치
              </h3>
              <p className="text-xs text-zinc-400">
                {gameState.protagonistId === 'father'
                  ? '5살 서연이를 혼자 오래 둘 수 없어 수색 시간이 짧습니다(45초).'
                  : gameState.protagonistId === 'mother'
                  ? '엄마가 수색을 나가면 중학생 아들이 은신처를 지킵니다.'
                  : '중상 입은 엄마가 요양 중이므로 준호가 홀로 수색해야 합니다.'}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-zinc-300">수색 담당 선택</div>
              {workableMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedScavengerId(m.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    selectedScavengerId === m.id
                      ? 'bg-[#ff9d42]/15 border-[#ff9d42] text-white'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                  }`}
                >
                  {m.name} (기력 {m.energy}% · 체력 {m.hp}%)
                </button>
              ))}
              {guardCandidate && (
                <div className="px-3 py-2 rounded-xl bg-emerald-950/40 border border-emerald-700/40 text-xs text-emerald-300 font-bold">
                  은신처 경계: {workableMembers.find((m) => m.id === guardCandidate)?.name} (방어력 +28%)
                </div>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-800">
              <div className="text-xs font-bold text-zinc-300">수색 장비 챙기기</div>
              <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs cursor-pointer">
                <span className="flex items-center gap-2">
                  <Flashlight className="w-4 h-4 text-[#ff9d42]" />
                  손전등 ({gameState.inventory.flashlight > 0 ? '보유' : '미보유'})
                </span>
                <input
                  type="checkbox"
                  checked={prepFlashlight && gameState.inventory.flashlight > 0}
                  disabled={gameState.inventory.flashlight <= 0}
                  onChange={(e) => setPrepFlashlight(e.target.checked)}
                  className="accent-[#ff9d42]"
                />
              </label>

              <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs cursor-pointer">
                <span className="flex items-center gap-2">
                  <Wind className="w-4 h-4 text-emerald-400" />
                  방독면 ({gameState.inventory.gas_mask > 0 ? '보유' : '미보유'})
                </span>
                <input
                  type="checkbox"
                  checked={prepGasMask && gameState.inventory.gas_mask > 0}
                  disabled={gameState.inventory.gas_mask <= 0}
                  onChange={(e) => setPrepGasMask(e.target.checked)}
                  className="accent-[#ff9d42]"
                />
              </label>
            </div>
          </div>

          {/* 우측: 수색 지역 5곳 선택 */}
          <div className="lg:col-span-7 bg-[#14161b] border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2 mb-3">
                <Backpack className="w-4 h-4 text-[#ff9d42]" />
                외부 수색 지역 선택
              </h3>
              <div className="space-y-2 mb-4">
                {SCAVENGE_LOCATIONS.map((loc) => {
                  const unlocked = gameState.unlockedLocations.includes(loc.id);
                  const isAirdrop = gameState.frequency.airdropLocation === loc.id;
                  const active = selectedLocation === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => setSelectedLocation(loc.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        !unlocked
                          ? 'bg-zinc-950 border-zinc-800/60 opacity-50 cursor-not-allowed'
                          : active
                          ? 'bg-zinc-900 border-[#ff9d42] cursor-pointer'
                          : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-600 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                        <span className="text-sm font-black text-white flex items-center gap-1.5">
                          {!unlocked && <Lock className="w-3.5 h-3.5 text-zinc-500" />}
                          {loc.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isAirdrop && (
                            <span className="px-2 py-0.5 rounded-full bg-[#ff9d42] text-zinc-950 text-[10px] font-black">
                              헬기 보급 투하!
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              loc.requiresGasMask
                                ? 'bg-rose-950 text-rose-300'
                                : 'bg-zinc-800 text-zinc-300'
                            }`}
                          >
                            위험도: {loc.dangerLevel}
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        {unlocked
                          ? `${loc.description} (주요 물자: ${loc.primaryLootLabels.join(', ')})`
                          : '라디오 주파수 단서를 통해 위치를 해금해야 진입할 수 있습니다.'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const session = createScavengeSession(
                  gameState,
                  selectedLocation,
                  selectedScavengerId || workableMembers[0].id,
                  guardCandidate,
                  prepFlashlight,
                  prepGasMask
                );
                setGameState((prev) =>
                  prev ? { ...prev, phase: 'scavenge', activeScavenge: session } : prev
                );
              }}
              className="w-full py-3.5 rounded-xl bg-[#ff9d42] hover:opacity-90 text-zinc-950 font-black text-sm cursor-pointer"
            >
              수색 출발하기
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== 4. 밤 2D 수색 실시간 화면 =====
  if (gameState.phase === 'scavenge' && gameState.activeScavenge) {
    const sc = gameState.activeScavenge;
    const locMeta = SCAVENGE_LOCATIONS.find((l) => l.id === sc.locationId)!;
    const bagCount = Object.values(sc.bag).reduce((a, b) => a + (b || 0), 0);

    const nearNode = sc.nodes.find(
      (n) => !n.searched && n.floor === sc.playerFloor && Math.abs(n.x - sc.playerX) < 0.09
    );
    const nearEnemy = sc.enemies.find(
      (e) => !e.resolved && e.floor === sc.playerFloor && Math.abs(e.x - sc.playerX) < 0.095
    );
    const nearExit = sc.playerFloor === 0 && sc.playerX < 0.14;

    return (
      <div className="bg-[#0e1014] text-zinc-100 rounded-2xl border border-zinc-800 p-3 sm:p-4">
        {renderTopHud()}

        {/* 수색지 상단 HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-3 py-2 rounded-xl bg-[#14161b] border border-zinc-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-black text-white">{locMeta.name}</span>
            {sc.locationId === 'subway_lab' && !sc.gasMaskOn && (
              <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black animate-pulse">
                방독면 미착용! 방사능 피폭 중
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 font-bold">
            <span className={sc.timeLeft <= 12 ? 'text-rose-400 animate-pulse' : 'text-[#ff9d42]'}>
              남은 시간 {sc.timeLeft}초
            </span>
            <span className="text-zinc-300">
              가방 {bagCount}/{sc.bagCapacity}
            </span>
            <span className={sc.noise >= 65 ? 'text-rose-400' : 'text-zinc-300'}>
              소음 {Math.round(sc.noise)}%
            </span>
          </div>
        </div>

        {/* 2D 단면도 수색 캔버스 */}
        <CharcoalCanvas
          mode="scavenge"
          shelterId={gameState.shelterId}
          members={gameState.members}
          scavenge={sc}
          activeWork={activeWork}
          touchCommand={touchCommand}
          onMovePlayer={handleMovePlayer}
          onInteractNode={handleScavengeNode}
          onInteractEnemy={(en) => setScavengeEncounter(en)}
          onExitScavenge={() => finishScavenge(false)}
        />

        {/* 조작 및 터치 패드 + 수색 가방 현황 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mt-3">
          <div className="lg:col-span-7 flex flex-wrap items-center justify-between gap-2 bg-[#14161b] border border-zinc-800 rounded-xl p-2.5">
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => handleTouchMove(-0.06, 0)} className="p-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer" aria-label="왼쪽 이동">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => handleTouchMove(0, 1)} className="p-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer" aria-label="위층 이동">
                <ArrowUp className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => handleTouchMove(0, -1)} className="p-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer" aria-label="아래층 이동">
                <ArrowDown className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => handleTouchMove(0.06, 0)} className="p-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer" aria-label="오른쪽 이동">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {nearEnemy && (
                <button
                  type="button"
                  onClick={() => setScavengeEncounter(nearEnemy)}
                  className="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-black cursor-pointer"
                >
                  [E] {nearEnemy.name} 대면
                </button>
              )}
              {nearNode && (
                <button
                  type="button"
                  onClick={() => handleScavengeNode(nearNode)}
                  className="px-3.5 py-2 rounded-lg bg-[#ff9d42] text-zinc-950 text-xs font-black cursor-pointer"
                >
                  [E] {nearNode.label} 탐색
                </button>
              )}
              <button
                type="button"
                onClick={() => finishScavenge(false)}
                className={`px-3.5 py-2 rounded-lg text-xs font-black cursor-pointer ${
                  nearExit
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                }`}
              >
                탈출·귀환하기
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#14161b] border border-zinc-800 rounded-xl p-2.5 text-xs">
            <div className="font-bold text-[#ff9d42] mb-1">
              가방 ({bagCount}/{sc.bagCapacity}): {getItemSummaryText(sc.bag)}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">
              {sc.logs[0]}
            </div>
          </div>
        </div>

        {/* 수색 중 조우 모달 */}
        {scavengeEncounter && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-[#14161b] border border-zinc-700 rounded-2xl max-w-md w-full p-5">
              <div className="text-xs font-bold text-[#ff9d42] mb-1">
                {scavengeEncounter.kind === 'mutant'
                  ? '기괴한 위협 조우'
                  : scavengeEncounter.kind === 'raider'
                  ? '적대 약탈자 조우'
                  : '다른 생존자 조우'}
              </div>
              <h3 className="text-lg font-black text-white mb-2">{scavengeEncounter.name}</h3>
              <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                {scavengeEncounter.kind === 'mutant'
                  ? '방사능에 기괴하게 뒤틀린 생물체가 어둠 속에서 낮게 으르렁거립니다.'
                  : scavengeEncounter.kind === 'raider'
                  ? '쇠파이프를 든 약탈자가 손전등 빛을 경계하며 길을 막고 있습니다.'
                  : '지친 눈빛의 생존자가 손에 든 물통을 꽉 쥔 채 당신을 바라봅니다.'}
              </p>
              <div className="space-y-2">
                {scavengeEncounter.kind === 'survivor' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleResolveScavengeEnemy('trade')}
                      className="w-full text-left p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-white cursor-pointer"
                    >
                      물자 교환을 제안한다 (통조림·붕대 확보)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveScavengeEnemy('help')}
                      className="w-full text-left p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-emerald-700/50 text-xs font-bold text-emerald-300 cursor-pointer"
                    >
                      여분 물을 나눠주고 안부를 묻는다 (카르마 상승)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveScavengeEnemy('rob')}
                      className="w-full text-left p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-rose-700/50 text-xs font-bold text-rose-300 cursor-pointer"
                    >
                      위협해서 배낭을 빼앗는다 (식량·건전지 강탈 / 카르마 하락)
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleResolveScavengeEnemy('fight')}
                    className="w-full text-left p-3 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-700 text-xs font-bold text-rose-200 cursor-pointer"
                  >
                    정면 교전으로 제압한다 (부상 위험 / 전리품 획득)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleResolveScavengeEnemy('sneak')}
                  className="w-full text-left p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-300 cursor-pointer"
                >
                  어둠 속으로 몸을 숨겨 지나친다
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===== 5. 수색 결과 리포트 화면 (+ 아침 돌발 이벤트) =====
  if (gameState.phase === 'scavenge_report' && gameState.lastScavengeReport) {
    const rep = gameState.lastScavengeReport;
    const ev = gameState.activeEvent;

    return (
      <div className="bg-[#0e1014] text-zinc-100 rounded-2xl border border-zinc-800 p-4 sm:p-6">
        {renderTopHud()}
        <div className="max-w-2xl mx-auto bg-[#14161b] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <div className="text-xs font-bold text-[#ff9d42] mb-1">
              DAY {rep.day} 수색 &amp; 야간 방어 리포트
            </div>
            <h2 className="text-xl font-black text-white">{rep.locationName} 귀환 결과</h2>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs space-y-1.5">
            <div>
              <strong className="text-[#ff9d42]">획득 물자:</strong> {getItemSummaryText(rep.looted)}
            </div>
            <div>
              <strong className="text-zinc-200">은신처 밤사이 상황:</strong> {rep.raidOutcome}
            </div>
            {rep.trapTriggered && (
              <div className="text-emerald-400 font-bold">함정 작동: {rep.trapTriggered}</div>
            )}
          </div>

          {ev ? (
            <div className="p-4 rounded-xl bg-[#181a20] border border-[#ff9d42]/50 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#ff9d42]">{ev.subtitle}</span>
                  <h3 className="text-base font-black text-white">{ev.title}</h3>
                </div>
                {ev.peepholeHint && !ev.peeped && (
                  <button
                    type="button"
                    onClick={() =>
                      setGameState((prev) =>
                        prev && prev.activeEvent
                          ? { ...prev, activeEvent: { ...prev.activeEvent, peeped: true } }
                          : prev
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-[#ff9d42] cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    창문 틈 엿보기
                  </button>
                )}
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed">{ev.description}</p>

              {ev.peeped && ev.peepholeHint && (
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-[#ff9d42]/40 text-xs font-bold text-amber-300">
                  {ev.peepholeHint}
                </div>
              )}

              <div className="space-y-2 pt-1">
                {ev.choices.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleEventChoice(ch.id)}
                    className="w-full text-left p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-white">{ch.label}</span>
                      {ch.riskLabel && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 text-[10px] font-bold">
                          {ch.riskLabel}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">{ch.hint}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                setGameState((prev) =>
                  prev
                    ? {
                        ...prev,
                        day: prev.day + 1,
                        phase: 'day',
                        dayActionsLeft: prev.maxDayActions,
                        logs: [`Day ${prev.day + 1} 아침이 밝았다.`, ...prev.logs].slice(0, 30),
                      }
                    : prev
                )
              }
              className="w-full py-3.5 rounded-xl bg-[#ff9d42] hover:opacity-90 text-zinc-950 font-black text-sm cursor-pointer"
            >
              Day {gameState.day + 1} 시작하기
            </button>
          )}
        </div>
      </div>
    );
  }

  // ===== 6. 낮 은신처 활동 화면 (메인 플레이) =====
  const mainMember = gameState.members.find((m) => m.isMainControl) || gameState.members[0];
  const helperMember = gameState.members.find((m) => !m.isMainControl && m.canWork);
  const nearHotspot =
    activeHotspot ||
    shelterMeta.hotspots.find(
      (h) => h.floor === mainMember.floor && Math.abs(h.x - mainMember.x) < 0.09
    ) ||
    shelterMeta.hotspots[0];

  const unrepairedWindows = gameState.facilities.windowsRepaired.filter((w) => !w).length;

  return (
    <div className="bg-[#0e1014] text-zinc-100 rounded-2xl border border-zinc-800 p-3 sm:p-4">
      {renderTopHud()}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* 좌측 8컬럼: 2D 목탄화 단면도 은신처 + 이동 패드 + 시설 인터랙션 */}
        <div className="lg:col-span-8 space-y-2.5">
          <CharcoalCanvas
            mode="shelter"
            shelterId={gameState.shelterId}
            facilities={gameState.facilities}
            members={gameState.members}
            activeHotspotId={nearHotspot.id}
            activeWork={activeWork}
            touchCommand={touchCommand}
            onMovePlayer={handleMovePlayer}
            onInteractHotspot={(hs) => {
              setActiveHotspot(hs);
              if (hs.actionType === 'radio') setShowRadioModal(true);
            }}
            onInteractFurniture={handleSalvageFurniture}
          />

          {/* 실시간 작업 게이지 바 */}
          {activeWork && (
            <div className="bg-[#14161b] border border-[#ff9d42]/60 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between text-xs font-black text-[#ff9d42] mb-1">
                  <span>{activeWork.label}...</span>
                  <span>{Math.round(activeWork.progress)}%</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#ff9d42] transition-all duration-75"
                    style={{ width: `${Math.min(100, activeWork.progress)}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  pendingWorkFinishRef.current = null;
                  setActiveWork(null);
                  showToast('작업을 중단했습니다.');
                }}
                className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] font-bold text-zinc-300 cursor-pointer shrink-0"
              >
                취소
              </button>
            </div>
          )}

          {/* 이동 컨트롤 & 바로가기 */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#14161b] border border-zinc-800 rounded-xl p-2.5">
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => handleTouchMove(-0.06, 0)} className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer" aria-label="왼쪽 이동">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => handleTouchMove(0, 1)} className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer" aria-label="위층 이동">
                <ArrowUp className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => handleTouchMove(0, -1)} className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer" aria-label="아래층 이동">
                <ArrowDown className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => handleTouchMove(0.06, 0)} className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer" aria-label="오른쪽 이동">
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-[11px] text-zinc-400 ml-1 hidden sm:inline">
                A/D 좌우 · W/S 층이동 · E 상호작용
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-bold text-[#ff9d42]">
                낮 행동력 {gameState.dayActionsLeft}/{gameState.maxDayActions}
              </span>
              <button
                type="button"
                onClick={() => setShowRadioModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-[#ff9d42]/40 text-[#ff9d42] text-xs font-bold cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5" />
                라디오 열기
              </button>
              {gameState.frequency.cluesFound >= 4 && (
                <button
                  type="button"
                  onClick={() => {
                    const ending = evaluateClearEnding(gameState);
                    soundManager.playSuccessChime();
                    setGameState((prev) =>
                      prev
                        ? {
                            ...prev,
                            phase: 'ending',
                            endingId: ending,
                            endingSummary: ENDING_CATALOG[ending].description,
                          }
                        : prev
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black cursor-pointer"
                >
                  가족 구출 출발
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const { nextState } = resolveDayToReport(gameState);
                  setGameState(nextState);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#ff9d42] hover:opacity-90 text-zinc-950 text-xs font-black cursor-pointer"
              >
                하루 마무리 (정산)
              </button>
            </div>
          </div>

          {/* 은신처 시설 보수 & 빌드 패널 */}
          <div className="bg-[#14161b] border border-zinc-800 rounded-xl p-3">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                <Hammer className="w-4 h-4 text-[#ff9d42]" />
                은신처 시설 &amp; 빌드 (현재 위치: {nearHotspot.label})
              </h3>
              <span className="text-[11px] text-zinc-400">
                미보수 창문 {unrepairedWindows}/{gameState.facilities.windowsRepaired.length} · 침대 Lv.{gameState.facilities.bedLevel}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  performDayAction('장작 보충 중', '모닥불에 장작을 보충했다.', (prev) => {
                    if (prev.inventory.wood < 1) {
                      showToast('목재 판자 1개가 필요합니다. 집 안 가구를 파쇄해 얻어보세요!');
                      return null;
                    }
                    return {
                      ...prev,
                      inventory: { ...prev.inventory, wood: prev.inventory.wood - 1 },
                      facilities: {
                        ...prev.facilities,
                        campfireLit: true,
                        campfireFuel: clampStat(prev.facilities.campfireFuel + 45),
                      },
                    };
                  })
                }
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-left cursor-pointer"
              >
                <div className="font-bold text-[#ff9d42] flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> 모닥불 지피기
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">목재 1 · 연료 {gameState.facilities.campfireFuel}%</div>
              </button>

              <button
                type="button"
                onClick={() =>
                  performDayAction('창문 판자 고정 중', '깨진 창문을 판자로 막아 빛 누출을 줄였다.', (prev) => {
                    const idx = prev.facilities.windowsRepaired.findIndex((w) => !w);
                    if (idx === -1) {
                      showToast('이미 모든 창문을 보수했습니다.');
                      return null;
                    }
                    if (prev.inventory.wood < 1 || prev.inventory.nails < 1) {
                      showToast('목재 1개와 못 1개가 필요합니다.');
                      return null;
                    }
                    return {
                      ...prev,
                      inventory: {
                        ...prev.inventory,
                        wood: prev.inventory.wood - 1,
                        nails: prev.inventory.nails - 1,
                      },
                      facilities: {
                        ...prev.facilities,
                        windowsRepaired: prev.facilities.windowsRepaired.map((w, i) =>
                          i === idx ? true : w
                        ),
                      },
                    };
                  })
                }
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-left cursor-pointer"
              >
                <div className="font-bold text-zinc-100 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> 창문 판자 보수
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">목재 1 + 못 1 · 빛 차단</div>
              </button>

              <button
                type="button"
                onClick={() =>
                  performDayAction('침대 정비 중', '침대를 보수하고 휴식했다.', (prev) => {
                    if (prev.facilities.bedLevel < 2) {
                      if (prev.inventory.wood < 2 || prev.inventory.nails < 1) {
                        showToast('침대 보수에 목재 2 + 못 1이 필요합니다.');
                        return null;
                      }
                      return {
                        ...prev,
                        inventory: {
                          ...prev.inventory,
                          wood: prev.inventory.wood - 2,
                          nails: prev.inventory.nails - 1,
                        },
                        facilities: { ...prev.facilities, bedLevel: prev.facilities.bedLevel + 1 },
                      };
                    }
                    return {
                      ...prev,
                      members: prev.members.map((m) => ({
                        ...m,
                        energy: clampStat(m.energy + 25),
                        hp: clampStat(m.hp + 8),
                      })),
                    };
                  })
                }
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-left cursor-pointer"
              >
                <div className="font-bold text-zinc-100 flex items-center gap-1">
                  <BedDouble className="w-3.5 h-3.5 text-sky-400" />
                  {gameState.facilities.bedLevel < 2 ? '침대 보수' : '침대 휴식'}
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  {gameState.facilities.bedLevel < 2 ? '목재 2 + 못 1' : '기력 +25 · 체력 +8'}
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  performDayAction('방어 함정 설치 중', '현관·계단에 방어 함정을 설치했다.', (prev) => {
                    const tr = prev.facilities.traps;
                    if (!tr.glass && prev.inventory.broken_glass >= 1) {
                      return {
                        ...prev,
                        inventory: { ...prev.inventory, broken_glass: prev.inventory.broken_glass - 1 },
                        facilities: { ...prev.facilities, traps: { ...tr, glass: true } },
                      };
                    }
                    if (!tr.wire && prev.inventory.wire >= 1) {
                      return {
                        ...prev,
                        inventory: { ...prev.inventory, wire: prev.inventory.wire - 1 },
                        facilities: { ...prev.facilities, traps: { ...tr, wire: true } },
                      };
                    }
                    if (!tr.nailBoard && prev.inventory.wood >= 1 && prev.inventory.nails >= 2) {
                      return {
                        ...prev,
                        inventory: {
                          ...prev.inventory,
                          wood: prev.inventory.wood - 1,
                          nails: prev.inventory.nails - 2,
                        },
                        facilities: { ...prev.facilities, traps: { ...tr, nailBoard: true } },
                      };
                    }
                    showToast('깨진 유리병 / 철사 / 목재1+못2가 필요합니다.');
                    return null;
                  })
                }
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-left cursor-pointer"
              >
                <div className="font-bold text-zinc-100 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> 침입 함정 설치
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  유리/철사/못판자 ({Object.values(gameState.facilities.traps).filter(Boolean).length}/3)
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  performDayAction('발전기 정비 중', '비상 발전기를 점검·가동했다.', (prev) => {
                    const fac = prev.facilities;
                    if (fac.generatorState === 'none') {
                      if (prev.inventory.parts < 2 || prev.inventory.spark_plug < 1) {
                        showToast('발전기 제작에 고철 부품 2 + 점화플러그 1이 필요합니다.');
                        return null;
                      }
                      return {
                        ...prev,
                        inventory: {
                          ...prev.inventory,
                          parts: prev.inventory.parts - 2,
                          spark_plug: prev.inventory.spark_plug - 1,
                        },
                        facilities: { ...fac, generatorState: 'repaired' },
                      };
                    }
                    if (fac.generatorState === 'broken') {
                      if (prev.inventory.spark_plug < 1 || prev.inventory.parts < 1) {
                        showToast('차고 발전기 수리에 점화플러그 1 + 고철 부품 1이 필요합니다.');
                        return null;
                      }
                      return {
                        ...prev,
                        inventory: {
                          ...prev.inventory,
                          spark_plug: prev.inventory.spark_plug - 1,
                          parts: prev.inventory.parts - 1,
                        },
                        facilities: { ...fac, generatorState: 'repaired' },
                      };
                    }
                    if (prev.inventory.fuel < 1) {
                      showToast('휘발유 통 1개가 필요합니다.');
                      return null;
                    }
                    return {
                      ...prev,
                      inventory: { ...prev.inventory, fuel: prev.inventory.fuel - 1 },
                      facilities: {
                        ...fac,
                        generatorFuel: clampStat(fac.generatorFuel + 50),
                        generatorRunning: true,
                      },
                    };
                  })
                }
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-left cursor-pointer"
              >
                <div className="font-bold text-zinc-100 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-[#ff9d42]" />
                  {gameState.facilities.generatorState === 'repaired'
                    ? '발전기 기름 주입'
                    : gameState.facilities.generatorState === 'broken'
                    ? '고장 발전기 수리'
                    : '소형 발전기 제작'}
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  {gameState.facilities.generatorState === 'repaired'
                    ? `휘발유 1 · 연료 ${gameState.facilities.generatorFuel}%`
                    : '점화플러그 + 부품'}
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  performDayAction('라디오 점검 중', '라디오 건전지를 교체/증폭했다.', (prev) => {
                    if (!prev.facilities.radioUpgraded && prev.inventory.radio_parts >= 1) {
                      return {
                        ...prev,
                        inventory: { ...prev.inventory, radio_parts: prev.inventory.radio_parts - 1 },
                        facilities: { ...prev.facilities, radioUpgraded: true, radioBattery: 100 },
                      };
                    }
                    if (prev.inventory.battery < 1) {
                      showToast('건전지 1개가 필요합니다.');
                      return null;
                    }
                    return {
                      ...prev,
                      inventory: { ...prev.inventory, battery: prev.inventory.battery - 1 },
                      facilities: { ...prev.facilities, radioBattery: clampStat(prev.facilities.radioBattery + 60) },
                    };
                  })
                }
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-left cursor-pointer"
              >
                <div className="font-bold text-zinc-100 flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-[#ff9d42]" />
                  {gameState.inventory.radio_parts > 0 && !gameState.facilities.radioUpgraded
                    ? '무전기 증폭 개조'
                    : '라디오 배터리 교체'}
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  현재 배터리 {gameState.facilities.radioBattery}%
                </div>
              </button>
            </div>

            {/* 집 안 기존 가구 파쇄 (장작·못 수급) */}
            {(gameState.facilities.furnitureNodes || []).some((f) => !f.salvaged) && (
              <div className="mt-3 pt-2.5 border-t border-zinc-800">
                <div className="text-[11px] font-bold text-amber-300 mb-1.5">
                  집 안 가구 파쇄 (맵 클릭 또는 버튼으로 도끼질해 목재·못 확보)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(gameState.facilities.furnitureNodes || [])
                    .filter((f) => !f.salvaged)
                    .map((fn) => (
                      <button
                        key={fn.id}
                        type="button"
                        onClick={() => handleSalvageFurniture(fn)}
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-500/30 text-[11px] font-bold text-zinc-200 cursor-pointer"
                      >
                        {fn.label}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 우측 4컬럼: 가족 스탯/치료 + 조력자 지시 + 물자 인벤토리 + 일지 */}
        <div className="lg:col-span-4 space-y-3">
          {/* 가족 상태 & 식사/치료 */}
          <div className="bg-[#14161b] border border-zinc-800 rounded-xl p-3 space-y-2.5">
            <h3 className="text-xs font-black text-white flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              가족 생존 상태
            </h3>
            {gameState.members.map((m) => (
              <div key={m.id} className="p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-white">{m.name}</div>
                    <div className="text-[10px] text-zinc-400">{m.roleLabel}</div>
                  </div>
                  <span className={`text-xs font-black ${m.hp <= 30 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    HP {m.hp}
                  </span>
                </div>

                {m.bodyType === 'injured_female' && m.recoveryProgress !== undefined && (
                  <div className="text-[10px] text-[#ff9d42] font-bold">
                    엄마 완치율: {m.recoveryProgress}% (항생제·소독약·붕대로 치료 필요)
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1 text-[10px] text-zinc-300">
                  <span className="flex items-center gap-1"><Utensils className="w-3 h-3 text-amber-400" /> 포만 {m.hunger}</span>
                  <span className="flex items-center gap-1"><Droplets className="w-3 h-3 text-sky-400" /> 수분 {m.thirst}</span>
                  <span className="flex items-center gap-1"><Thermometer className="w-3 h-3 text-orange-400" /> 체온 {m.warmth}</span>
                  <span className="flex items-center gap-1"><Brain className="w-3 h-3 text-violet-400" /> 정신 {m.mental}</span>
                </div>

                {(m.illness > 0 || m.wound > 0) && (
                  <div className="text-[10px] text-rose-400 font-bold">
                    상처 {m.wound}% · 감염/질병 {m.illness}%
                  </div>
                )}

                <div className="flex flex-wrap gap-1 pt-1">
                  <button type="button" onClick={() => handleConsumeForMember(m.id, 'canned_food')} className="px-2 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold cursor-pointer">
                    식사 ({gameState.inventory.canned_food})
                  </button>
                  <button type="button" onClick={() => handleConsumeForMember(m.id, 'water')} className="px-2 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold cursor-pointer">
                    물 ({gameState.inventory.water})
                  </button>
                  {(m.wound > 0 || m.illness > 0 || m.bodyType === 'injured_female') && (
                    <>
                      <button type="button" onClick={() => handleConsumeForMember(m.id, 'bandages')} className="px-2 py-1 rounded-md bg-rose-950 hover:bg-rose-900 text-rose-200 text-[10px] font-bold cursor-pointer">
                        붕대 ({gameState.inventory.bandages})
                      </button>
                      <button type="button" onClick={() => handleConsumeForMember(m.id, 'antiseptic')} className="px-2 py-1 rounded-md bg-rose-950 hover:bg-rose-900 text-rose-200 text-[10px] font-bold cursor-pointer">
                        소독 ({gameState.inventory.antiseptic})
                      </button>
                      <button type="button" onClick={() => handleConsumeForMember(m.id, 'antibiotics')} className="px-2 py-1 rounded-md bg-rose-950 hover:bg-rose-900 text-rose-200 text-[10px] font-bold cursor-pointer">
                        항생제 ({gameState.inventory.antibiotics})
                      </button>
                    </>
                  )}
                  <button type="button" onClick={() => handleConsumeForMember(m.id, 'painkillers')} className="px-2 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold cursor-pointer">
                    진통제 ({gameState.inventory.painkillers})
                  </button>
                </div>
              </div>
            ))}

            {/* 조력자 별도 작업 지시 (엄마 모드 / 엄마 완치된 아들 모드) */}
            {helperMember && (
              <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-700/40">
                <div className="text-[11px] font-black text-emerald-300 mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  조력자 ({helperMember.name}) 동시 작업 지시
                </div>
                <div className="flex flex-wrap gap-1">
                  <button type="button" onClick={() => handleAssignHelperTask(helperMember.id, 'repair_window')} className="px-2 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold cursor-pointer">
                    창문 보수
                  </button>
                  <button type="button" onClick={() => handleAssignHelperTask(helperMember.id, 'clear_rubble')} className="px-2 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold cursor-pointer">
                    잔해 정리
                  </button>
                  <button type="button" onClick={() => handleAssignHelperTask(helperMember.id, 'cook')} className="px-2 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold cursor-pointer">
                    불씨 지피기
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 창고 인벤토리 */}
          <div className="bg-[#14161b] border border-zinc-800 rounded-xl p-3">
            <h3 className="text-xs font-black text-white mb-2 flex items-center gap-1.5">
              <Backpack className="w-3.5 h-3.5 text-[#ff9d42]" />
              은신처 보관 물자
            </h3>
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              {(Object.keys(gameState.inventory) as InventoryItemId[])
                .filter((id) => gameState.inventory[id] > 0)
                .map((id) => (
                  <div key={id} className="px-2 py-1 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                    <span className="text-zinc-300 truncate">{ITEM_META[id].name}</span>
                    <span className="font-black text-[#ff9d42] ml-1">{gameState.inventory[id]}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* 생존 일지 */}
          <div className="bg-[#14161b] border border-zinc-800 rounded-xl p-3">
            <h3 className="text-xs font-black text-white mb-1.5 flex items-center gap-1.5">
              <Cross className="w-3.5 h-3.5 text-zinc-400" />
              생존 기록
            </h3>
            <div className="space-y-1 max-h-28 overflow-y-auto text-[11px] text-zinc-400">
              {gameState.logs.map((l, idx) => (
                <div key={idx} className={idx === 0 ? 'text-zinc-200 font-semibold' : ''}>
                  • {l}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 라디오 다이얼 미니 모달 */}
      {showRadioModal && (
        <RadioDialModal
          frequency={gameState.frequency}
          radioBattery={gameState.facilities.radioBattery}
          radioUpgraded={gameState.facilities.radioUpgraded}
          generatorPowered={
            gameState.facilities.generatorRunning && gameState.facilities.generatorFuel > 0
          }
          onChangeDial={(mhz) =>
            setGameState((prev) =>
              prev ? { ...prev, frequency: { ...prev.frequency, currentDialMhz: mhz } } : prev
            )
          }
          onReceiveClue={handleReceiveClue}
          onHearDecoy={handleHearDecoy}
          onClose={() => setShowRadioModal(false)}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 animate-toast pointer-events-none">
          <div className="bg-zinc-900 border border-[#ff9d42]/50 text-white px-5 py-2.5 rounded-full shadow-lg text-xs font-bold whitespace-nowrap">
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}
