import type {
  ActiveEventModal,
  DailyReportSummary,
  EndingId,
  GameState,
  InventoryItemId,
  InventoryMap,
  ScavengeLocationId,
  ScavengeReportSummary,
} from './types';
import {
  ITEM_META,
  PROTAGONIST_LIST,
  SCAVENGE_LOCATIONS,
  SHELTER_LIST,
  buildScavengeNodesAndEnemies,
} from './gameData';

export function clampStat(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/**
 * 모닥불 + 창문 미보수 + 발전기 소음 기반 약탈자 발각 위험도 계산 (0~100)
 */
export function calculateLightLeakRisk(state: GameState): number {
  const shelter = SHELTER_LIST.find((s) => s.id === state.shelterId) || SHELTER_LIST[0];
  const totalWin = Math.max(1, state.facilities.windowsRepaired.length);
  const unrepairedWin = state.facilities.windowsRepaired.filter((w) => !w).length;
  const unrepairedRatio = unrepairedWin / totalWin;

  let risk = 12;

  // 모닥불 빛 & 연기 누출 메커니즘
  if (state.facilities.campfireLit && state.facilities.campfireFuel > 0) {
    risk += Math.round(44 * unrepairedRatio * shelter.lightLeakMultiplier);
    if (unrepairedWin === 0) {
      risk += Math.round(6 * shelter.lightLeakMultiplier); // 판자로 막았을 땐 미미한 연기만
    }
  }

  // 발전기 소음
  if (state.facilities.generatorRunning && state.facilities.generatorFuel > 0) {
    risk += state.facilities.generatorSoundproofed ? 6 : 24;
  }

  // 아파트 붕괴 계단 방어 보정
  risk -= Math.round(shelter.baseDefense * 0.35);

  // 함정 설치 시 은폐/억지력
  if (state.facilities.traps.wire) risk -= 4;
  if (state.facilities.traps.nailBoard) risk -= 5;

  return clampStat(risk);
}

/**
 * 사망 조건 판정 (엔딩 도달 전 다양한 죽음)
 */
export function checkDeathEnding(
  state: GameState,
  radiationHit = false
): EndingId | null {
  if (radiationHit) {
    const main = state.members.find((m) => m.isMainControl);
    if (main && main.hp <= 0) return 'death_radiation';
  }

  for (const m of state.members) {
    if (m.hp <= 0) {
      if (m.hunger <= 5 || m.thirst <= 5) return 'death_starvation';
      if (m.warmth <= 10) return 'death_hypothermia';
      if (m.illness >= 85 || m.wound >= 85) return 'death_sepsis';
      return 'death_raid';
    }
    if (m.mental <= 0) return 'death_mental';
    if (m.illness >= 100) return 'death_sepsis';
  }
  return null;
}

/**
 * 낮 -> 일일 정산 리포트 계산
 */
export function resolveDayToReport(state: GameState): {
  nextState: GameState;
  report: DailyReportSummary;
} {
  const shelter = SHELTER_LIST.find((s) => s.id === state.shelterId) || SHELTER_LIST[0];
  const unrepairedWin = state.facilities.windowsRepaired.filter((w) => !w).length;
  const fireWarm = state.facilities.campfireLit && state.facilities.campfireFuel > 0;
  const genWarm = state.facilities.generatorRunning && state.facilities.generatorFuel > 0;
  const lightLeakRisk = calculateLightLeakRisk(state);
  const highlights: string[] = [];

  // 가족 전체 체온/배고픔/갈증/병세 변화
  const nextMembers = state.members.map((m) => {
    const isInjured = m.bodyType === 'injured_female';
    let hunger = m.hunger - (isInjured ? 14 : 18);
    let thirst = m.thirst - (isInjured ? 16 : 20);
    let warmth = m.warmth;
    let energy = m.energy;
    let mental = m.mental;
    let illness = m.illness;
    let hp = m.hp;

    // 체온 변화: 모닥불/발전기 + 창문 미보수 외풍
    const coldDrop =
      (10 + unrepairedWin * 4) * shelter.coldPenalty -
      (fireWarm ? 18 : 0) -
      (genWarm ? 14 : 0);
    warmth = clampStat(warmth - coldDrop);

    if (fireWarm) {
      mental = clampStat(mental + 6);
    } else {
      mental = clampStat(mental - 6);
    }

    // 침대 보수 효과
    if (state.facilities.bedLevel === 0) {
      energy = clampStat(energy - 6);
      if (warmth < 40) illness = clampStat(illness + 8);
    } else {
      energy = clampStat(energy + state.facilities.bedLevel * 6);
    }

    // 아사/탈수/한파/패혈증 HP 데미지
    if (hunger <= 0) hp -= 22;
    if (thirst <= 0) hp -= 26;
    if (warmth <= 15) hp -= 18;
    if (illness >= 70 || m.wound >= 70) hp -= 15;

    hunger = clampStat(hunger);
    thirst = clampStat(thirst);

    return {
      ...m,
      hp: clampStat(hp),
      hunger,
      thirst,
      warmth,
      energy: clampStat(energy),
      mental: clampStat(mental),
      illness: clampStat(illness),
    };
  });

  // 연료 소모
  const nextCampfireFuel = fireWarm
    ? Math.max(0, state.facilities.campfireFuel - 25)
    : state.facilities.campfireFuel;
  const nextGenFuel = genWarm
    ? Math.max(0, state.facilities.generatorFuel - 30)
    : state.facilities.generatorFuel;

  if (fireWarm && nextCampfireFuel === 0) {
    highlights.push('모닥불 장작이 다 타서 불씨가 꺼졌습니다.');
  }
  if (unrepairedWin > 0 && fireWarm) {
    highlights.push(
      `미보수 창문(${unrepairedWin}곳) 틈으로 모닥불 불빛과 연기가 새어나가 발각 위험이 ${lightLeakRisk}%입니다.`
    );
  } else {
    highlights.push('창문 판자가 불빛을 어느 정도 가려주었습니다.');
  }

  // 라디오를 전혀 확인하지 않은 날 카운트
  const heardToday = state.frequency.realClues.some((c) => c.receivedDay === state.day);
  const nextIgnoredDays = heardToday
    ? 0
    : state.frequency.ignoredRadioDays + 1;

  // 단서 3개 이상 수신 후 오래 방치하면 망설임 카운트 증가
  const nextHesitation =
    state.frequency.cluesFound >= 2 && !heardToday && state.day >= 6
      ? state.frequency.hesitationCount + 1
      : state.frequency.hesitationCount;

  const tempNote =
    fireWarm || genWarm
      ? '은신처 내부에 온기가 남아 있습니다.'
      : '불이 꺼져 밤새 한기가 스며듭니다.';

  const report: DailyReportSummary = {
    day: state.day,
    foodConsumed: 0,
    waterConsumed: 0,
    lightLeakRisk,
    tempNote,
    highlights,
  };

  let nextState: GameState = {
    ...state,
    phase: 'day_report',
    members: nextMembers,
    facilities: {
      ...state.facilities,
      campfireFuel: nextCampfireFuel,
      campfireLit: nextCampfireFuel > 0 ? state.facilities.campfireLit : false,
      generatorFuel: nextGenFuel,
      generatorRunning: nextGenFuel > 0 ? state.facilities.generatorRunning : false,
    },
    frequency: {
      ...state.frequency,
      ignoredRadioDays: nextIgnoredDays,
      hesitationCount: nextHesitation,
    },
    lastDayReport: report,
  };

  // 배드 엔딩 조건: 라디오 외면 6일 이상 생존 시 침묵 속 생존 엔딩 선택 가능 / 자동 판정
  const death = checkDeathEnding(nextState);
  if (death) {
    nextState = {
      ...nextState,
      phase: 'ending',
      endingId: death,
      endingSummary: `Day ${state.day} 낮 결산 도중 생명을 잃었습니다.`,
    };
  } else if (nextIgnoredDays >= 6 && state.day >= 7 && state.frequency.cluesFound === 0) {
    nextState = {
      ...nextState,
      phase: 'ending',
      endingId: 'silent_survival',
      endingSummary: '라디오를 끝내 켜지 않은 채 버티던 끝에 가족의 마지막 구조 신호마저 끊기고 말았습니다.',
    };
  }

  return { nextState, report };
}

/**
 * 밤 수색 시작 세션 생성
 */
export function createScavengeSession(
  state: GameState,
  locationId: ScavengeLocationId,
  scavengerId: string,
  guardId: string | null,
  flashlightOn: boolean,
  gasMaskOn: boolean
): GameState['activeScavenge'] {
  const pro =
    PROTAGONIST_LIST.find((p) => p.id === state.protagonistId) || PROTAGONIST_LIST[0];
  const isAirdrop = state.frequency.airdropLocation === locationId;
  const { nodes, enemies } = buildScavengeNodesAndEnemies(
    locationId,
    state.day,
    state.frequency.mutantQuestStage,
    isAirdrop
  );

  // 딸이 열이 나거나 공포에 질리면 아빠의 수색 시간이 추가 단축됨
  let maxTime = pro.maxScavengeTime;
  if (state.protagonistId === 'father') {
    const daughter = state.members.find((m) => m.id === 'daughter');
    if (daughter && (daughter.illness >= 30 || daughter.mental <= 45)) {
      maxTime = Math.max(28, maxTime - 12);
    }
  }

  return {
    locationId,
    scavengerId,
    guardId,
    bagCapacity: pro.bagCapacity,
    bag: {},
    timeLeft: maxTime,
    maxTime,
    noise: 8,
    flashlightOn: flashlightOn && state.inventory.flashlight > 0,
    gasMaskOn: gasMaskOn && state.inventory.gas_mask > 0,
    playerFloor: 0,
    playerX: 0.14,
    playerFacing: 1,
    playerAnim: 'sneak',
    nodes,
    enemies,
    logs: [
      `${SCAVENGE_LOCATIONS.find((l) => l.id === locationId)?.name || '수색지'}에 잠입했다. 소음을 줄이고 필요한 물자를 챙기자.`,
    ],
    aborted: false,
  };
}

/**
 * 밤 수색 종료 -> 은신처 습격 판정 & 다음 날 돌발 이벤트 생성
 */
export function resolveNightScavenge(state: GameState): {
  nextState: GameState;
  report: ScavengeReportSummary;
  eventAfter: ActiveEventModal | null;
} {
  const sc = state.activeScavenge;
  const shelter = SHELTER_LIST.find((s) => s.id === state.shelterId) || SHELTER_LIST[0];
  const loc = SCAVENGE_LOCATIONS.find((l) => l.id === sc?.locationId) || SCAVENGE_LOCATIONS[0];
  const highlights: string[] = [];

  // 1) 가방 물자 인벤토리 합산
  const nextInventory: InventoryMap = { ...state.inventory };
  const looted: Partial<InventoryMap> = sc ? { ...sc.bag } : {};
  for (const [k, v] of Object.entries(looted)) {
    const id = k as InventoryItemId;
    if (v && v > 0) {
      nextInventory[id] = (nextInventory[id] || 0) + v;
    }
  }

  // 2) 은신처 야간 습격 판정 (빛 누출 위험도 기반)
  const risk = calculateLightLeakRisk(state);
  const raidRoll = Math.random() * 100;
  const raidOccurred = raidRoll < risk * 0.72;

  let raidOutcome = '무사히 밤을 넘겼습니다.';
  let trapTriggered: string | null = null;
  let nextTraps = { ...state.facilities.traps };
  let raidDamage = 0;

  if (raidOccurred) {
    let defense = shelter.baseDefense;
    if (sc?.guardId) defense += 28; // 중학생 아들/수비자가 지킴
    if (state.facilities.traps.glass) {
      defense += 18;
      trapTriggered = '깨진 유리병 함정이 침입자의 발을 베어 쫓아냈습니다!';
      nextTraps = { ...nextTraps, glass: false };
    }
    if (state.facilities.traps.wire) {
      defense += 22;
      trapTriggered = (trapTriggered ? trapTriggered + ' ' : '') + '철사 덫이 약탈자를 넘어뜨렸습니다!';
      nextTraps = { ...nextTraps, wire: false };
    }
    if (state.facilities.traps.nailBoard) {
      defense += 28;
      trapTriggered = (trapTriggered ? trapTriggered + ' ' : '') + '못 박힌 판자 함정이 큰 역피해를 입혔습니다!';
      nextTraps = { ...nextTraps, nailBoard: false };
    }

    if (defense >= 55 || Math.random() * 100 < defense) {
      raidOutcome = trapTriggered
        ? '약탈자가 접근했으나 함정과 방어선 덕분에 막아냈습니다.'
        : '약탈자가 문 앞을 배회하다 방어선에 막혀 물러났습니다.';
      highlights.push(raidOutcome);
    } else {
      raidDamage = 24;
      // 물자 일부 약탈
      if (nextInventory.canned_food > 0) nextInventory.canned_food -= 1;
      if (nextInventory.water > 0) nextInventory.water -= 1;
      raidOutcome = '약탈자가 침입해 은신처 가족이 부상을 입고 식량 일부를 빼앗겼습니다!';
      highlights.push(raidOutcome);
    }
  } else {
    highlights.push('밤사이 은신처 주변은 조용했습니다.');
  }

  // 수색자 기력 소모 및 습격 피해 반영
  const nextMembers = state.members.map((m) => {
    let hp = m.hp;
    let wound = m.wound;
    let energy = m.energy;
    let mental = m.mental;
    if (m.id === sc?.scavengerId) {
      energy = clampStat(energy - 28);
      if (sc.aborted) mental = clampStat(mental - 10);
    }
    if (raidDamage > 0 && m.id !== sc?.scavengerId) {
      hp = clampStat(hp - raidDamage);
      wound = clampStat(wound + 18);
      mental = clampStat(mental - 14);
    }
    return { ...m, hp, wound, energy, mental, assignedTask: 'idle' as const };
  });

  // 3) 다음 날 아침 돌발 이벤트 추첨 (보급 헬기 / 문 두드리는 방문객 / 막내딸 발열)
  let eventAfter: ActiveEventModal | null = null;
  const nextDay = state.day + 1;
  const roll = Math.random();

  if (state.frequency.cluesFound >= 4) {
    eventAfter = {
      id: `rescue_${nextDay}`,
      kind: 'rescue_choice',
      title: '마지막 주파수 포착 — 구조 합류 시점',
      subtitle: `${state.frequency.familyDestination}에서 애타게 기다리고 있습니다`,
      description:
        '모든 가족 단서가 하나로 이어졌습니다. 지금 즉시 모든 짐을 싸서 최종 합류 지점으로 출발하시겠습니까?',
      choices: [
        {
          id: 'go_rescue',
          label: '지금 바로 가족을 만나러 출발한다',
          hint: '최종 엔딩으로 진행합니다.',
        },
        {
          id: 'wait_more',
          label: '아직 준비가 부족하다 (하루 더 정비)',
          hint: '은신처에 머물며 물자와 치료를 더 챙깁니다 (지연 시 엇갈릴 위험 증가).',
        },
      ],
    };
  } else if (roll < 0.35) {
    // 하늘의 보급품 이벤트 (헬기 소리)
    const dropPool: ScavengeLocationId[] = ['mart', 'hardware', 'clinic', 'station'];
    const dropLoc = dropPool[Math.floor(Math.random() * dropPool.length)];
    const dropMeta = SCAVENGE_LOCATIONS.find((l) => l.id === dropLoc)!;
    eventAfter = {
      id: `airdrop_${nextDay}`,
      kind: 'airdrop',
      title: '하늘의 보급품 — 헬기 투하',
      subtitle: `멀리서 헬기 프로펠러 소리가 지나갔다 (${dropMeta.name} 인근)`,
      description: `군용 헬기에서 낙하산 보급 상자가 떨어졌습니다. 오늘 밤 [${dropMeta.name}]에 고가치 물자가 생성되지만, 소리를 들은 약탈자들도 그곳으로 몰려들 것입니다.`,
      choices: [
        {
          id: `mark_${dropLoc}`,
          label: '투하 좌표를 지도에 표시해 둔다',
          hint: `오늘 밤 [${dropMeta.name}]에 보급 상자 등장 (약탈자 주의)`,
        },
      ],
    };
  } else if (roll < 0.72) {
    // 아지트 방문객 이벤트 (똑, 똑, 똑 + 창문 틈 엿보기)
    const isTrap = Math.random() < 0.42;
    eventAfter = {
      id: `visitor_${nextDay}`,
      kind: 'visitor',
      title: '아지트 문 두드리는 소리',
      subtitle: '새벽안개 너머 누군가 나무 문을 두드린다 (똑, 똑, 똑)',
      description: isTrap
        ? '문 밖에서 신음 소리가 들린다. "제발... 다쳤어요... 물 한 모금만..." 하지만 어딘가 기척이 낯설다.'
        : '문 밖에서 조심스러운 목소리가 들린다. "살아계신 분 있나요? 고철이나 약품과 식량을 바꾸고 싶소."',
      peepholeHint: isTrap
        ? '[창문 틈 확인 결과] 붕대 아래에 녹슨 쇠파이프가 숨겨져 있고, 담장 뒤 그림자가 2명 더 보인다! 약탈자의 함정이다!'
        : '[창문 틈 확인 결과] 낡은 배낭을 멘 지친 노인 혼자 서 있다. 무기는 보이지 않으며 실제 물물교환 상인이다.',
      peeped: false,
      choices: isTrap
        ? [
            { id: 'visitor_open_trap', label: '문을 열어 돕는다', hint: '함정일 경우 큰 피해를 입을 수 있음', riskLabel: '고위험' },
            { id: 'visitor_ignore', label: '숨을 죽이고 돌려보낸다', hint: '안전하게 침묵을 지킨다' },
          ]
        : [
            { id: 'visitor_trade', label: '문을 열고 물물교환 (목재 2 → 통조림 2)', hint: '카르마 상승 & 식량 확보' },
            { id: 'visitor_help', label: '생수 1개를 그냥 나눠준다', hint: '카르마 대폭 상승 · 후반부 좋은 소문' },
            { id: 'visitor_rob', label: '상인의 배낭을 빼앗아 쫓아낸다', hint: '식량·건전지 강탈 / 카르마 대폭 하락', riskLabel: '비도덕' },
            { id: 'visitor_ignore', label: '문을 열지 않는다', hint: '변화 없음' },
          ],
    };
  } else if (state.protagonistId === 'father') {
    eventAfter = {
      id: `fever_${nextDay}`,
      kind: 'daughter_fever',
      title: '막내딸 서연이의 밤사이 고열',
      subtitle: '아빠 품을 파고들며 떨고 있다',
      description: '찬 바닥과 공포 때문에 서연이의 이마가 불덩이처럼 뜨겁습니다. 당장 열을 내리지 않으면 위험합니다.',
      choices: [
        { id: 'cure_med', label: '항생제/진통제를 먹여 간호한다', hint: '약품 1개 소모 · 서연이 상태 회복' },
        { id: 'cure_hug', label: '밤새 안아주며 물수건으로 닦아준다', hint: '아빠 기력 -20 · 카르마/정신력 유지' },
      ],
    };
  }

  const report: ScavengeReportSummary = {
    day: state.day,
    locationId: sc?.locationId || 'mart',
    locationName: loc.name,
    looted,
    noisePeak: sc?.noise || 0,
    raidOccurred,
    raidOutcome,
    trapTriggered,
    highlights:
      highlights.length > 0
        ? highlights
        : Object.keys(looted).length > 0
        ? ['필요한 물자를 챙겨 무사히 은신처로 복귀했다.']
        : ['빈손으로 간신히 빠져나왔다.'],
  };

  let nextState: GameState = {
    ...state,
    phase: 'scavenge_report',
    inventory: nextInventory,
    members: nextMembers,
    facilities: {
      ...state.facilities,
      traps: nextTraps,
    },
    frequency: {
      ...state.frequency,
      airdropLocation:
        eventAfter?.kind === 'airdrop'
          ? (eventAfter.choices[0].id.replace('mark_', '') as ScavengeLocationId)
          : null,
    },
    activeScavenge: null,
    lastScavengeReport: report,
    activeEvent: eventAfter,
  };

  const death = checkDeathEnding(nextState);
  if (death) {
    nextState = {
      ...nextState,
      phase: 'ending',
      endingId: death,
      endingSummary: `Day ${state.day} 밤의 고비를 넘기지 못했습니다.`,
    };
  }

  return { nextState, report, eventAfter };
}

/**
 * 5가지 클리어 엔딩 판정 함수
 */
export function evaluateClearEnding(state: GameState): EndingId {
  // 5) 히든 엔딩: 변이체 서브 퀘스트 & 연구소 기밀 기록 모두 해금
  if (state.frequency.mutantQuestStage >= 3) {
    return 'hidden_abyss';
  }
  // 3) 다크 엔딩: 가족 구출했으나 약탈/살인 등 도덕성 바닥
  if (state.karma <= -25 || state.violentActs >= 3) {
    return 'dark_guardian';
  }
  // 2) 새드 엔딩: 단서를 쫓았으나 망설여 타이밍을 놓침
  if (state.frequency.hesitationCount >= 2) {
    return 'sad_01mhz';
  }
  // 4) 배드 엔딩: 라디오 단서 외면
  if (state.frequency.cluesFound === 0) {
    return 'silent_survival';
  }
  // 1) 진 엔딩: 모든 단서 추적 + 인간다움 유지
  return 'true_freq';
}

export function getItemSummaryText(bag: Partial<InventoryMap>): string {
  const entries = Object.entries(bag).filter(([, v]) => (v || 0) > 0);
  if (entries.length === 0) return '획득 물자 없음';
  return entries
    .map(([k, v]) => `${ITEM_META[k as InventoryItemId].name} ×${v}`)
    .join(', ');
}
