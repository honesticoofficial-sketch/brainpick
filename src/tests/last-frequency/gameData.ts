import type {
  BodyType,
  CharacterMember,
  DecoyFrequency,
  EndingId,
  FrequencyClue,
  FrequencyState,
  GameState,
  InventoryItemId,
  InventoryMap,
  ProtagonistId,
  ScavengeLocationId,
  ScavengeNode,
  ScavengeEnemy,
  ShelterFurnitureNode,
  ShelterId,
} from './types';

export interface ItemMeta {
  id: InventoryItemId;
  name: string;
  category: 'food' | 'material' | 'medical' | 'gear';
  description: string;
}

export const ITEM_META: Record<InventoryItemId, ItemMeta> = {
  canned_food: { id: 'canned_food', name: '통조림', category: 'food', description: '포만감 회복용 비상 식량' },
  water: { id: 'water', name: '생수', category: 'food', description: '수분 회복용 식수' },
  wood: { id: 'wood', name: '목재 판자', category: 'material', description: '모닥불 연료·창문·침대 보수 자재' },
  nails: { id: 'nails', name: '못', category: 'material', description: '창문 판자·함정 제작 필수 자재' },
  battery: { id: 'battery', name: '건전지', category: 'material', description: '라디오 주파수 수신·손전등 전력' },
  fuel: { id: 'fuel', name: '휘발유 통', category: 'material', description: '비상 발전기 가동 연료' },
  spark_plug: { id: 'spark_plug', name: '점화플러그', category: 'material', description: '고장 난 발전기 수리 핵심 부품' },
  parts: { id: 'parts', name: '고철 부품', category: 'material', description: '시설 보수·함정·방음 제작 부품' },
  bandages: { id: 'bandages', name: '붕대', category: 'medical', description: '외상 지혈 및 중상 치료' },
  antibiotics: { id: 'antibiotics', name: '항생제', category: 'medical', description: '감염·고열·패혈증 치료' },
  antiseptic: { id: 'antiseptic', name: '소독약', category: 'medical', description: '상처 소독 및 2차 감염 예방' },
  painkillers: { id: 'painkillers', name: '진통제', category: 'medical', description: '통증 완화 및 정신력 안정' },
  radio_parts: { id: 'radio_parts', name: '고출력 무전 부품', category: 'gear', description: '라디오 수신 감도 증폭 및 방음' },
  flashlight: { id: 'flashlight', name: '손전등', category: 'gear', description: '어두운 수색지 시야 확보' },
  gas_mask: { id: 'gas_mask', name: '방독면', category: 'gear', description: '오염 지하철·연구소 방사능 방호 필수품' },
  lighter: { id: 'lighter', name: '라이터', category: 'gear', description: '모닥불 즉시 점화 보조' },
  broken_glass: { id: 'broken_glass', name: '깨진 유리병', category: 'material', description: '현관 침입 저지 함정 재료' },
  wire: { id: 'wire', name: '철사', category: 'material', description: '계단 철사 덫 제작 재료' },
};

export function createEmptyInventory(): InventoryMap {
  return {
    canned_food: 0,
    water: 0,
    wood: 0,
    nails: 0,
    battery: 0,
    fuel: 0,
    spark_plug: 0,
    parts: 0,
    bandages: 0,
    antibiotics: 0,
    antiseptic: 0,
    painkillers: 0,
    radio_parts: 0,
    flashlight: 0,
    gas_mask: 0,
    lighter: 0,
    broken_glass: 0,
    wire: 0,
  };
}

export interface ProtagonistMeta {
  id: ProtagonistId;
  name: string;
  difficultyLabel: string;
  companionName: string;
  missingText: string;
  summary: string;
  pros: string;
  cons: string;
  maxScavengeTime: number;
  bagCapacity: number;
  combatPower: number;
  craftEfficiency: number;
}

export const PROTAGONIST_LIST: ProtagonistMeta[] = [
  {
    id: 'father',
    name: '아빠 (한민수)',
    difficultyLabel: '밸런스 난이도',
    companionName: '5살 막내딸 (서연)',
    missingText: '실종: 엄마(지영), 중학생 아들(준호)',
    summary: '건장한 체격의 가장. 전투·제작·바리케이드 보수가 뛰어나지만 어린 딸을 오래 혼자 둘 수 없습니다.',
    pros: '높은 전투력, 큰 가방(8칸), 빠른 창문·함정 보수',
    cons: '딸을 두고 오래 떠날 수 없어 밤 수색 시간 짧음(45초) · 딸 발열/공포 돌발 발생',
    maxScavengeTime: 45,
    bagCapacity: 8,
    combatPower: 1.35,
    craftEfficiency: 1.25,
  },
  {
    id: 'mother',
    name: '엄마 (서지영)',
    difficultyLabel: '전략·협동 난이도',
    companionName: '중학생 아들 (준호)',
    missingText: '실종: 아빠(민수), 5살 딸(서연)',
    summary: '침착한 판단력의 소유자. 철이 든 아들과 역할을 나누어 낮과 밤을 효율적으로 운영할 수 있습니다.',
    pros: '낮에 엄마·아들 동시 2작업 지시 가능, 밤에 아들이 은신처 경계',
    cons: '엄마 본인의 전투력이 낮고 가방 칸수 제한(6칸)',
    maxScavengeTime: 65,
    bagCapacity: 6,
    combatPower: 0.85,
    craftEfficiency: 1.0,
  },
  {
    id: 'son',
    name: '중학생 아들 (한준호)',
    difficultyLabel: '하드코어 난이도',
    companionName: '중상 입은 엄마 (지영)',
    missingText: '실종: 아빠(민수), 5살 딸(서연)',
    summary: '약탈자의 습격에서 엄마가 자신을 구하려다 중상을 입었습니다. 홀로 움직여 2인분과 약품을 구해야 합니다.',
    pros: '긴 수색 시간(70초), 발소리가 작아 은신에 유리 (후반 엄마 완치 시 조력자 합류)',
    cons: '낮은 제작/전투 효율, 2인분 식량 + 항생제·소독약·붕대 파밍 필수',
    maxScavengeTime: 70,
    bagCapacity: 7,
    combatPower: 0.72,
    craftEfficiency: 0.8,
  },
];

export interface HotspotDef {
  id: string;
  floor: number;
  x: number;
  label: string;
  actionType:
    | 'campfire'
    | 'window'
    | 'radio'
    | 'bed'
    | 'workbench'
    | 'generator'
    | 'trap'
    | 'rubble'
    | 'family'
    | 'sleep_end_day';
}

export interface ShelterMeta {
  id: ShelterId;
  name: string;
  floors: number;
  floorLabels: string[];
  hasBasement?: boolean;
  hasGarage?: boolean;
  summary: string;
  pros: string;
  cons: string;
  baseDefense: number;
  coldPenalty: number;
  stairFatigue: number;
  lightLeakMultiplier: number;
  windowsCount: number;
  stairX: number[]; // 층간 계단 x좌표 (0~1)
  campfirePos: { floor: number; x: number };
  hotspots: HotspotDef[];
}

export const SHELTER_LIST: ShelterMeta[] = [
  {
    id: 'apartment',
    name: '반파된 복도식 아파트',
    floors: 4,
    floorLabels: ['1F 로비(붕괴)', '2F 거실·모닥불', '3F 침실·무전', '4F 옥상 경계'],
    summary: '3층 이하 계단이 일부 무너져 약탈자가 쉽게 올라오지 못합니다. 다만 깨진 복도 창틈으로 외풍이 매섭습니다.',
    pros: '높은 약탈자 방어력 (+30% 방어 보정)',
    cons: '외풍이 심해 체온 하락 빠름 · 4개 층 오르내릴 때 기력 소모 큼',
    baseDefense: 30,
    coldPenalty: 1.35,
    stairFatigue: 4,
    lightLeakMultiplier: 1.0,
    windowsCount: 4,
    stairX: [0.22, 0.78, 0.25],
    campfirePos: { floor: 1, x: 0.52 },
    hotspots: [
      { id: 'rubble_1f', floor: 0, x: 0.52, label: '1층 잔해·함정', actionType: 'trap' },
      { id: 'fire_2f', floor: 1, x: 0.52, label: '모닥불·조리', actionType: 'campfire' },
      { id: 'win_2f', floor: 1, x: 0.86, label: '깨진 창문 보수', actionType: 'window' },
      { id: 'bed_3f', floor: 2, x: 0.38, label: '침대·가족 휴식', actionType: 'bed' },
      { id: 'radio_3f', floor: 2, x: 0.68, label: '라디오 주파수', actionType: 'radio' },
      { id: 'bench_4f', floor: 3, x: 0.5, label: '작업대·발전기', actionType: 'workbench' },
      { id: 'gen_4f', floor: 3, x: 0.76, label: '소형 발전기', actionType: 'generator' },
    ],
  },
  {
    id: 'villa',
    name: '낡은 다세대 빌라',
    floors: 3,
    floorLabels: ['B1 반지하', '1F 현관·거실', '2F 다락·침실'],
    hasBasement: true,
    summary: '반지하 공간이 있어 모닥불 불빛과 연기를 숨기기에 최적입니다. 하지만 지면과 맞닿은 반지하·1층 창문이 뚫리면 치명적입니다.',
    pros: '모닥불 빛 누출 -55% (발각 위험 크게 감소)',
    cons: '창문이 깨진 상태면 침입 피해가 매우 큼 (방어 -10%)',
    baseDefense: 8,
    coldPenalty: 1.0,
    stairFatigue: 2,
    lightLeakMultiplier: 0.45,
    windowsCount: 3,
    stairX: [0.76, 0.24],
    campfirePos: { floor: 0, x: 0.44 },
    hotspots: [
      { id: 'fire_b1', floor: 0, x: 0.44, label: '반지하 모닥불', actionType: 'campfire' },
      { id: 'gen_b1', floor: 0, x: 0.2, label: '발전기 설치대', actionType: 'generator' },
      { id: 'win_1f', floor: 1, x: 0.85, label: '1층 창문 보수', actionType: 'window' },
      { id: 'trap_1f', floor: 1, x: 0.16, label: '현관 함정 설치', actionType: 'trap' },
      { id: 'radio_1f', floor: 1, x: 0.5, label: '라디오 주파수', actionType: 'radio' },
      { id: 'bed_2f', floor: 2, x: 0.42, label: '침대·가족 돌보기', actionType: 'bed' },
      { id: 'bench_2f', floor: 2, x: 0.72, label: '작업대·잔해 정리', actionType: 'workbench' },
    ],
  },
  {
    id: 'house',
    name: '담장 무너진 단독주택',
    floors: 3,
    floorLabels: ['1F 차고(발전기)', '1F 거실·부엌', '2F 침실·다락'],
    hasGarage: true,
    summary: '차고에 고장 난 비상 발전기가 기본 배치되어 있어 수리만 하면 전등·전열기·라디오를 안정적으로 돌릴 수 있습니다. 단, 사방이 창문이라 판자 보수가 시급합니다.',
    pros: '고장 난 비상 발전기 기본 보유 (부품 확보 시 빠른 전력화)',
    cons: '창문이 많아 미보수 시 빛 누출·약탈자 발각 위험 최고조(+50%)',
    baseDefense: 5,
    coldPenalty: 1.1,
    stairFatigue: 2,
    lightLeakMultiplier: 1.5,
    windowsCount: 5,
    stairX: [0.22, 0.75],
    campfirePos: { floor: 1, x: 0.48 },
    hotspots: [
      { id: 'gen_garage', floor: 0, x: 0.45, label: '차고 비상 발전기', actionType: 'generator' },
      { id: 'trap_garage', floor: 0, x: 0.78, label: '차고 입구 함정', actionType: 'trap' },
      { id: 'fire_1f', floor: 1, x: 0.48, label: '거실 모닥불', actionType: 'campfire' },
      { id: 'win_1f', floor: 1, x: 0.88, label: '창문 판자 보수', actionType: 'window' },
      { id: 'bed_2f', floor: 2, x: 0.32, label: '2층 침대', actionType: 'bed' },
      { id: 'radio_2f', floor: 2, x: 0.58, label: '라디오 주파수', actionType: 'radio' },
      { id: 'bench_2f', floor: 2, x: 0.16, label: '작업대', actionType: 'workbench' },
    ],
  },
];

export interface ScavengeLocationMeta {
  id: ScavengeLocationId;
  name: string;
  subtitle: string;
  dangerLevel: '낮음' | '보통' | '높음' | '극위험 (방사능)';
  requiresGasMask?: boolean;
  unlockedByDefault: boolean;
  floors: number;
  floorLabels: string[];
  stairX: number[];
  description: string;
  primaryLootLabels: string[];
}

export const SCAVENGE_LOCATIONS: ScavengeLocationMeta[] = [
  {
    id: 'mart',
    name: '동네 골목 마트 & 편의점',
    subtitle: '식량 · 생수 · 건전지',
    dangerLevel: '낮음',
    unlockedByDefault: true,
    floors: 2,
    floorLabels: ['1F 편의점 매대·계산대', 'B1 식자재 창고'],
    stairX: [0.8],
    description: '선반 대부분이 털렸지만 계산대 서랍 속 건전지·라이터와 구석 창고의 통조림이 남아 있습니다. 다른 생존자와 자주 마주칩니다.',
    primaryLootLabels: ['통조림', '생수', '건전지', '라이터'],
  },
  {
    id: 'hardware',
    name: '철물점 & 카센터',
    subtitle: '목재 · 못 · 발전기 부품 · 기름',
    dangerLevel: '보통',
    unlockedByDefault: true,
    floors: 2,
    floorLabels: ['1F 카센터 정비고', '2F 철물 자재실'],
    stairX: [0.22],
    description: '창문 보수용 목재와 못, 발전기 수리용 점화플러그, 폐차 탱크의 잔여 휘발유를 구할 수 있는 핵심 거점입니다.',
    primaryLootLabels: ['목재 판자', '못', '점화플러그', '휘발유 통', '고철 부품'],
  },
  {
    id: 'clinic',
    name: '동네 내과 의원 & 약국',
    subtitle: '항생제 · 소독약 · 붕대 · 진통제',
    dangerLevel: '보통',
    unlockedByDefault: true,
    floors: 2,
    floorLabels: ['1F 약국 조제실', '2F 내과 진료실·약품고'],
    stairX: [0.76],
    description: '잠긴 약품 창고와 의사 책상 서랍에 중상 치료 및 감염 예방에 필수적인 의약품이 보관되어 있습니다.',
    primaryLootLabels: ['항생제', '소독약', '붕대', '진통제'],
  },
  {
    id: 'station',
    name: '소방서 & 파출소',
    subtitle: '무전 부품 · 손전등 · 방독면 · 대피도',
    dangerLevel: '높음',
    unlockedByDefault: true,
    floors: 3,
    floorLabels: ['1F 차고·무기고', '2F 상황실(이동 경로)', '3F 통신실'],
    stairX: [0.2, 0.78],
    description: '약탈자 정찰대가 자주 드나들지만, 대피소 이동 경로가 적힌 상황판과 고출력 무전 부품, 방독면이 있습니다.',
    primaryLootLabels: ['고출력 무전 부품', '방독면', '손전등', '철사'],
  },
  {
    id: 'subway_lab',
    name: '오염된 지하철 환승역 & 폐쇄 연구소',
    subtitle: '방사능 피폭 구역 · 변이체의 진실',
    dangerLevel: '극위험 (방사능)',
    requiresGasMask: true,
    unlockedByDefault: false,
    floors: 3,
    floorLabels: ['B1 오염된 환승통로', 'B2 비상 대피 승강장', 'B3 폐쇄 생물 연구실'],
    stairX: [0.78, 0.24],
    description: '라디오 단서로 해금되는 심층 오염 구역. 방독면 없이 진입하면 치명적인 방사능에 피폭됩니다. 기괴한 변이체와 연구 일지가 존재합니다.',
    primaryLootLabels: ['연구 기밀 일지', '항생제', '고출력 무전 부품', '건전지'],
  },
];

export const SCENARIO_PRESETS = [
  {
    name: '동부 철도 비상 대피로',
    destination: '구룡산 비상 중계기지',
    clues: [
      {
        title: '배우자의 다급한 단파 녹음',
        clueText: '"...여보, 살아있다면 들어요. 우린 동부 환승역 방면 대피 행렬을 따라..." (소방서 상황판 확인 필요)',
      },
      {
        title: '대피소 안내 방송 잔향',
        clueText: '"...동부 철도 노선이 붕괴되어 생존자들은 구룡산 지하 송전탑 인근으로 우회하고 있습니다..."',
        unlocksLocation: 'subway_lab' as ScavengeLocationId,
      },
      {
        title: '아이의 목소리가 섞인 잡음',
        clueText: '"아빠... 엄마랑 여기 지하 아래에 숨어있어요... 무서워요..." (지하 환승역 흔적 조사)',
      },
      {
        title: '최종 구조 합류 주파수',
        clueText: '"여보! 수신됐어요! 구룡산 남측 벙커 입구 3번 철문 앞에 있어요. 지금 올 수 있나요?"',
      },
    ],
  },
  {
    name: '서해안 방파제 구조선 루트',
    destination: '제3 폐수처리장 지하 대피소',
    clues: [
      {
        title: '끊기기 직전의 음성 메아리',
        clueText: '"...아이들은 무사해요. 우리 지금 하천변 다리를 건너 3번 처리장 쪽으로..."',
      },
      {
        title: '지하 통신망 중계 신호',
        clueText: '"지상 약탈자들을 피해 환승역 하부 배수관으로 내려갔습니다. 방독면이 꼭 필요합니다..."',
        unlocksLocation: 'subway_lab' as ScavengeLocationId,
      },
      {
        title: '생존자 릴레이 전언',
        clueText: '"방금 두 사람 봤소! 낡은 공중전화 부스에 그림 쪽지를 남기고 지하 통로 끝으로 갔소!"',
      },
      {
        title: '최종 합류 확정 신호',
        clueText: '"우리 여기 살아있어요! 배수관 끝 노란 비상등 아래서 기다릴게요! 서둘러요!"',
      },
    ],
  },
];

export function createRandomizedFrequencyState(): FrequencyState {
  const preset =
    SCENARIO_PRESETS[Math.floor(Math.random() * SCENARIO_PRESETS.length)];

  // 88.5 ~ 107.9 사이에서 겹치지 않는 7개 주파수 뽑기 (4개 진짜, 3개 가짜)
  const used = new Set<number>();
  const pickFreq = (): number => {
    for (let tries = 0; tries < 200; tries++) {
      const f = Number((88.5 + Math.floor(Math.random() * 190) * 0.1).toFixed(1));
      let tooClose = false;
      for (const u of used) {
        if (Math.abs(u - f) < 1.2) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) {
        used.add(f);
        return f;
      }
    }
    const fallback = Number((89.1 + used.size * 2.1).toFixed(1));
    used.add(fallback);
    return fallback;
  };

  const realClues: FrequencyClue[] = preset.clues.map((c, idx) => ({
    id: `clue_${idx + 1}`,
    freq: pickFreq(),
    title: c.title,
    clueText: c.clueText,
    stage: idx + 1,
    received: false,
    unlocksLocation: c.unlocksLocation,
  }));

  const decoys: DecoyFrequency[] = [
    {
      id: 'decoy_1',
      freq: pickFreq(),
      title: '무인 자동 기상 경보',
      message: '"...경보... 대기 중 방사능 낙진 농도 상승... 외출 시 방호구를 착용하십시오..." (반복 녹음)',
      isRaiderBait: false,
      heard: false,
    },
    {
      id: 'decoy_2',
      freq: pickFreq(),
      title: '의심스러운 약탈자 미끼 송신',
      message: '"여기는 무료 식량 배급소입니다! 지금 바로 낡은 주유소로 혼자 오십시오! 가족도 여기 있습니다!" (함정 발각도 상승)',
      isRaiderBait: true,
      heard: false,
    },
    {
      id: 'decoy_3',
      freq: pickFreq(),
      title: '출처 불명의 난수 방송',
      message: '"...4... 7... 1... 9... 회색 구역 봉쇄 실패... 연구동 격리 해제..." (불길한 잡음)',
      isRaiderBait: false,
      heard: false,
    },
  ];

  return {
    scenarioName: preset.name,
    familyDestination: preset.destination,
    realClues,
    decoys,
    currentDialMhz: 95.0,
    cluesFound: 0,
    hesitationCount: 0,
    ignoredRadioDays: 0,
    mutantQuestStage: 0,
    airdropLocation: null,
  };
}

export function createInitialMembers(
  protagonistId: ProtagonistId,
  shelterId: ShelterId
): CharacterMember[] {
  const shelter = SHELTER_LIST.find((s) => s.id === shelterId) || SHELTER_LIST[0];
  const startFloor = shelter.campfirePos.floor;
  const startX = shelter.campfirePos.x;

  const baseMember = (
    id: string,
    name: string,
    roleLabel: string,
    bodyType: BodyType,
    isMainControl: boolean,
    canWork: boolean,
    offset: number
  ): CharacterMember => ({
    id,
    name,
    roleLabel,
    bodyType,
    isMainControl,
    canWork,
    hp: 95,
    hunger: 75,
    thirst: 75,
    warmth: 72,
    energy: 88,
    mental: 78,
    illness: 0,
    wound: 0,
    assignedTask: 'idle',
    floor: startFloor,
    x: Math.max(0.15, Math.min(0.85, startX + offset)),
    facing: 1,
    animState: bodyType === 'injured_female' ? 'lying' : 'idle',
  });

  if (protagonistId === 'father') {
    return [
      baseMember('father', '한민수 (아빠)', '가장 · 주 조종', 'adult_male', true, true, -0.06),
      baseMember('daughter', '한서연 (5살 막내딸)', '보호 대상', 'child_female', false, false, 0.08),
    ];
  }

  if (protagonistId === 'mother') {
    return [
      baseMember('mother', '서지영 (엄마)', '주 조종', 'adult_female', true, true, -0.07),
      baseMember('son', '한준호 (중학생 아들)', '조력자 · 동시 작업', 'teen_male', false, true, 0.08),
    ];
  }

  // son hardcore
  const injuredMom = baseMember(
    'injured_mother',
    '서지영 (중상 입은 엄마)',
    '요양 중 (치료 필요)',
    'injured_female',
    false,
    false,
    0.1
  );
  injuredMom.hp = 46;
  injuredMom.wound = 65;
  injuredMom.illness = 35;
  injuredMom.recoveryProgress = 15;
  injuredMom.floor = shelter.hotspots.find((h) => h.actionType === 'bed')?.floor ?? startFloor;
  injuredMom.x = shelter.hotspots.find((h) => h.actionType === 'bed')?.x ?? 0.38;

  return [
    baseMember('son', '한준호 (중학생 아들)', '주 조종 (단독)', 'teen_male', true, true, -0.06),
    injuredMom,
  ];
}

export function createInitialFurnitureNodes(shelterId: ShelterId): ShelterFurnitureNode[] {
  if (shelterId === 'apartment') {
    return [
      { id: 'f_apt_1', floor: 1, x: 0.3, label: '부서진 거실 식탁 (파쇄)', kind: 'table', salvaged: false, yields: { wood: 2, nails: 1 } },
      { id: 'f_apt_2', floor: 2, x: 0.2, label: '낡은 나무 장롱 (파쇄)', kind: 'wardrobe', salvaged: false, yields: { wood: 3, nails: 2 } },
      { id: 'f_apt_3', floor: 2, x: 0.82, label: '무너진 책장 (파쇄)', kind: 'bookshelf', salvaged: false, yields: { wood: 2 } },
      { id: 'f_apt_4', floor: 0, x: 0.72, label: '녹슨 철제 선반 (해체)', kind: 'shelf', salvaged: false, yields: { parts: 2, nails: 2 } },
    ];
  }
  if (shelterId === 'villa') {
    return [
      { id: 'f_vil_1', floor: 0, x: 0.66, label: '습기 찬 나무 선반 (파쇄)', kind: 'bookshelf', salvaged: false, yields: { wood: 2, nails: 1 } },
      { id: 'f_vil_2', floor: 1, x: 0.34, label: '부서진 밥상·의자 (파쇄)', kind: 'table', salvaged: false, yields: { wood: 2, nails: 1 } },
      { id: 'f_vil_3', floor: 2, x: 0.22, label: '오래된 원목 장롱 (파쇄)', kind: 'wardrobe', salvaged: false, yields: { wood: 3, nails: 2 } },
      { id: 'f_vil_4', floor: 2, x: 0.86, label: '고철 다락 선반 (해체)', kind: 'shelf', salvaged: false, yields: { parts: 2, wire: 1 } },
    ];
  }
  return [
    { id: 'f_hou_1', floor: 0, x: 0.2, label: '차고 공구 선반 (해체)', kind: 'shelf', salvaged: false, yields: { parts: 2, nails: 2 } },
    { id: 'f_hou_2', floor: 1, x: 0.28, label: '무너진 원목 식탁 (파쇄)', kind: 'table', salvaged: false, yields: { wood: 2, nails: 1 } },
    { id: 'f_hou_3', floor: 1, x: 0.72, label: '거실 책장 (파쇄)', kind: 'bookshelf', salvaged: false, yields: { wood: 2, nails: 1 } },
    { id: 'f_hou_4', floor: 2, x: 0.84, label: '안방 대형 장롱 (파쇄)', kind: 'wardrobe', salvaged: false, yields: { wood: 3, nails: 2 } },
  ];
}

export function createInitialGameState(
  protagonistId: ProtagonistId,
  shelterId: ShelterId,
  unlockedEndings: EndingId[]
): GameState {
  const shelter = SHELTER_LIST.find((s) => s.id === shelterId) || SHELTER_LIST[0];
  const inv = createEmptyInventory();

  // 초기 기본 생존 물자 (집 안 가구를 파쇄해 장작·못을 얻어야 본격 운영 가능)
  inv.canned_food = 2;
  inv.water = 2;
  inv.wood = 1;
  inv.nails = 2;
  inv.battery = 1;
  inv.flashlight = 1;
  if (protagonistId === 'son') {
    inv.bandages = 1;
    inv.antiseptic = 1;
  }

  return {
    version: 1,
    day: 1,
    phase: 'day',
    protagonistId,
    shelterId,
    dayActionsLeft: protagonistId === 'mother' ? 4 : 3,
    maxDayActions: protagonistId === 'mother' ? 4 : 3,
    members: createInitialMembers(protagonistId, shelterId),
    inventory: inv,
    facilities: {
      campfireLit: true,
      campfireFuel: 45,
      windowsRepaired: Array.from({ length: shelter.windowsCount }, () => false),
      bedLevel: 0,
      generatorState: shelter.hasGarage ? 'broken' : 'none',
      generatorFuel: 0,
      generatorRunning: false,
      generatorSoundproofed: false,
      traps: { glass: false, wire: false, nailBoard: false },
      rubbleCleared: 0,
      rubbleTotal: 3,
      furnitureNodes: createInitialFurnitureNodes(shelterId),
      radioBattery: 60,
      radioUpgraded: false,
    },
    frequency: createRandomizedFrequencyState(),
    karma: 0,
    violentActs: 0,
    helpedCount: 0,
    unlockedLocations: ['mart', 'hardware', 'clinic', 'station'],
    lastDayReport: null,
    lastScavengeReport: null,
    activeEvent: null,
    activeScavenge: null,
    endingId: null,
    endingSummary: '',
    logs: [
      `Day 1 — ${shelter.name}에 몸을 숨겼다. 밤이 오기 전에 창문과 불씨를 점검하고 라디오 주파수를 맞춰야 한다.`,
    ],
    unlockedEndings,
    updatedAt: Date.now(),
  };
}

export function buildScavengeNodesAndEnemies(
  locationId: ScavengeLocationId,
  day: number,
  mutantQuestStage: number,
  isAirdrop: boolean
): { nodes: ScavengeNode[]; enemies: ScavengeEnemy[] } {
  const nodes: ScavengeNode[] = [];
  const enemies: ScavengeEnemy[] = [];

  if (locationId === 'mart') {
    nodes.push(
      { id: 'm1', floor: 0, x: 0.25, label: '부서진 음료 진열대', searched: false, possibleLoot: ['water', 'canned_food'] },
      { id: 'm2', floor: 0, x: 0.56, label: '계산대 서랍', searched: false, possibleLoot: ['battery', 'lighter', 'painkillers'] },
      { id: 'm3', floor: 1, x: 0.32, label: 'B1 비상 식량 박스', searched: false, possibleLoot: ['canned_food', 'water', 'broken_glass'] },
      { id: 'm4', floor: 1, x: 0.68, label: '창고 구석 상자', searched: false, possibleLoot: ['canned_food', 'battery', 'wood'] }
    );
    enemies.push({
      id: 'e_mart_1',
      kind: 'survivor',
      name: '굶주린 생존자',
      floor: 1,
      x: 0.52,
      dir: 1,
      hp: 60,
      maxHp: 60,
      hostile: false,
      resolved: false,
    });
  } else if (locationId === 'hardware') {
    nodes.push(
      { id: 'h1', floor: 0, x: 0.36, label: '폐차 연료 탱크', searched: false, possibleLoot: ['fuel', 'spark_plug'] },
      { id: 'h2', floor: 0, x: 0.68, label: '정비 공구 캐비닛', searched: false, possibleLoot: ['parts', 'nails', 'wire'] },
      { id: 'h3', floor: 1, x: 0.44, label: '합판·각목 더미', searched: false, possibleLoot: ['wood', 'nails'] },
      { id: 'h4', floor: 1, x: 0.78, label: '자재실 구석 선반', searched: false, possibleLoot: ['wood', 'parts', 'flashlight'] }
    );
    if (day >= 2) {
      enemies.push({
        id: 'e_hw_1',
        kind: 'raider',
        name: '약탈자 정찰병',
        floor: 1,
        x: 0.6,
        dir: -1,
        hp: 75,
        maxHp: 75,
        hostile: true,
        resolved: false,
      });
    }
  } else if (locationId === 'clinic') {
    nodes.push(
      { id: 'c1', floor: 0, x: 0.28, label: '약국 조제대 서랍', searched: false, possibleLoot: ['bandages', 'painkillers', 'antiseptic'] },
      { id: 'c2', floor: 0, x: 0.62, label: '구급 상자', searched: false, possibleLoot: ['bandages', 'antiseptic'] },
      { id: 'c3', floor: 1, x: 0.35, label: '의사 책상 서랍', searched: false, possibleLoot: ['antibiotics', 'painkillers', 'battery'] },
      { id: 'c4', floor: 1, x: 0.68, label: '잠긴 약품 창고', searched: false, locked: true, possibleLoot: ['antibiotics', 'antiseptic', 'bandages'] }
    );
    enemies.push({
      id: 'e_cl_1',
      kind: 'survivor',
      name: '약품을 찾는 부상자',
      floor: 1,
      x: 0.48,
      dir: 1,
      hp: 55,
      maxHp: 55,
      hostile: false,
      resolved: false,
    });
  } else if (locationId === 'station') {
    nodes.push(
      { id: 's1', floor: 0, x: 0.4, label: '소방차 장비함', searched: false, possibleLoot: ['gas_mask', 'flashlight', 'wire'] },
      { id: 's2', floor: 1, x: 0.54, label: '상황판 (대피소 경로)', searched: false, isClueNode: true, possibleLoot: ['battery', 'water'] },
      { id: 's3', floor: 2, x: 0.34, label: '무전 장비 보관함', searched: false, possibleLoot: ['radio_parts', 'battery', 'parts'] },
      { id: 's4', floor: 2, x: 0.72, label: '비상 식량 캐비닛', searched: false, possibleLoot: ['canned_food', 'gas_mask'] }
    );
    enemies.push({
      id: 'e_st_1',
      kind: 'raider',
      name: '무장 약탈자',
      floor: 1,
      x: 0.38,
      dir: 1,
      hp: 85,
      maxHp: 85,
      hostile: true,
      resolved: false,
    });
  } else if (locationId === 'subway_lab') {
    nodes.push(
      { id: 'l1', floor: 0, x: 0.35, label: '버려진 승객 배낭', searched: false, possibleLoot: ['canned_food', 'water', 'battery'] },
      { id: 'l2', floor: 1, x: 0.62, label: '가족이 남긴 그림·메모', searched: false, isClueNode: true, possibleLoot: ['bandages', 'painkillers'] },
      { id: 'l3', floor: 2, x: 0.44, label: '연구소 기밀 일지 캐비닛', searched: false, isMutantLoreNode: true, possibleLoot: ['antibiotics', 'radio_parts'] },
      { id: 'l4', floor: 2, x: 0.78, label: '생물 실험실 시약고', searched: false, possibleLoot: ['antibiotics', 'antiseptic', 'parts'] }
    );
    // 변이체는 후반/오염 구역 전용 (초반 절대 등장 안함)
    if (day >= 4 || mutantQuestStage >= 1) {
      enemies.push({
        id: 'e_mut_1',
        kind: 'mutant',
        name: '방사능 변이체',
        floor: 2,
        x: 0.58,
        dir: -1,
        hp: 110,
        maxHp: 110,
        hostile: true,
        resolved: false,
      });
    }
  }

  if (isAirdrop) {
    nodes.unshift({
      id: 'airdrop_crate',
      floor: 0,
      x: 0.5,
      label: '헬기 투하 보급 상자',
      searched: false,
      possibleLoot: ['canned_food', 'water', 'antibiotics', 'fuel', 'radio_parts', 'battery'],
    });
    enemies.push({
      id: 'e_airdrop_raider',
      kind: 'raider',
      name: '보급품 노린 약탈자',
      floor: 0,
      x: 0.64,
      dir: -1,
      hp: 85,
      maxHp: 85,
      hostile: true,
      resolved: false,
    });
  }

  return { nodes, enemies };
}

export interface EndingMeta {
  id: EndingId;
  category: 'clear' | 'death';
  title: string;
  subtitle: string;
  description: string;
}

export const ENDING_CATALOG: Record<EndingId, EndingMeta> = {
  true_freq: {
    id: 'true_freq',
    category: 'clear',
    title: '《다시 이어진 주파수》',
    subtitle: '진 엔딩 · 완벽한 재회',
    description: '모든 주파수 단서를 추적해 끝내 가족을 구출했고, 잿빛 세상 속에서도 인간다움을 잃지 않았습니다. 끊어졌던 통화는 이제 따뜻한 포옹으로 이어집니다.',
  },
  sad_01mhz: {
    id: 'sad_01mhz',
    category: 'clear',
    title: '《0.1MHz의 차이》',
    subtitle: '새드 엔딩 · 엇갈린 시간',
    description: '단서를 쫓아 마지막 대피처까지 도착했지만, 망설였던 그 시간 사이에 가족은 이미 떠나고 말았습니다. 바닥에 남은 아이의 크레파스 그림과 녹음기 속 목소리만이 텅 빈 방을 채웁니다.',
  },
  dark_guardian: {
    id: 'dark_guardian',
    category: 'clear',
    title: '《괴물이 된 보호자》',
    subtitle: '다크 엔딩 · 피로 지킨 재회',
    description: '가족을 다시 품에 안는 데는 성공했습니다. 하지만 살아남기 위해 저지른 약탈과 폭력의 흔적 앞에서, 가족조차 당신의 눈빛을 두려워합니다.',
  },
  silent_survival: {
    id: 'silent_survival',
    category: 'clear',
    title: '《침묵 속의 생존》',
    subtitle: '배드 엔딩 · 고립된 생존자',
    description: '라디오의 잡음을 외면한 채 은신처 안에서만 버텼습니다. 마침내 바깥의 공기는 잠잠해졌지만, 무전기 너머 가족의 마지막 구조 신호가 영영 끊기는 소리만 홀로 들어야 했습니다.',
  },
  hidden_abyss: {
    id: 'hidden_abyss',
    category: 'clear',
    title: '《잿빛 심연의 진실》',
    subtitle: '히든 엔딩 · 변이체의 기원과 귀환',
    description: '오염된 지하 연구소의 기밀 문서를 끝까지 해독해 변이체가 핵전쟁 방사능의 비극적 산물임을 밝혀냈습니다. 진실을 품은 채 가족과 다시 하나가 되어 새로운 내일을 준비합니다.',
  },
  death_starvation: {
    id: 'death_starvation',
    category: 'death',
    title: '아사 및 탈수',
    subtitle: '사망 엔딩',
    description: '바닥난 식량과 물 앞에서 더 이상 버틸 힘이 남아있지 않았습니다. 차가운 은신처의 어둠 속으로 주파수가 꺼져갑니다.',
  },
  death_raid: {
    id: 'death_raid',
    category: 'death',
    title: '약탈자 습격으로 사망',
    subtitle: '사망 엔딩',
    description: '무너진 방어선 너머로 들이닥친 약탈자들에게 끝내 쓰러지고 말았습니다.',
  },
  death_sepsis: {
    id: 'death_sepsis',
    category: 'death',
    title: '상처 감염 (패혈증)',
    subtitle: '사망 엔딩',
    description: '치료제와 소독약이 부족해 깊어진 상처와 고열이 온몸으로 번졌습니다.',
  },
  death_hypothermia: {
    id: 'death_hypothermia',
    category: 'death',
    title: '한파 저체온증',
    subtitle: '사망 엔딩',
    description: '꺼져버린 모닥불과 깨진 창문 사이로 불어닥친 방사능 한파를 이겨내지 못했습니다.',
  },
  death_radiation: {
    id: 'death_radiation',
    category: 'death',
    title: '방사능 피폭사',
    subtitle: '사망 엔딩',
    description: '방독면 없이 오염 구역의 치명적인 방사능 안개를 들이마신 대가는 너무나 가혹했습니다.',
  },
  death_mental: {
    id: 'death_mental',
    category: 'death',
    title: '멘탈 붕괴',
    subtitle: '사망 엔딩',
    description: '끝없는 절망과 고립감, 가족을 잃을지도 모른다는 공포에 사로잡혀 끝내 무너지고 말았습니다.',
  },
};
