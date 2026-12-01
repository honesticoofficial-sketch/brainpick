import eaEventsRaw from './eaEvents.json';
import worldEventsRaw from './worldEvents.json';
import bossEventsRaw from './bossEvents.json';

export type SeaRegionId =
  | 'ea'
  | 'caribbean'
  | 'south_china'
  | 'mediterranean'
  | 'indian'
  | 'north_atlantic';

export type DeathSceneType =
  | 'tavern_gunfight'
  | 'mutiny_betrayal'
  | 'execution_gallows'
  | 'explosion_fire'
  | 'disease_starvation'
  | 'poison_trap'
  | 'sinking_wreck';

export type SceneType =
  | 'voyage'
  | 'storm'
  | 'battle'
  | 'eastern_fleet'
  | 'tavern'
  | 'treasure'
  | 'mutiny'
  | 'pardon'
  | 'shipwreck'
  | 'gallows'
  | 'ending_glory'
  | DeathSceneType;

export type OutcomeTier =
  | 'great_success'
  | 'success'
  | 'heavy_damage'
  | 'instant_death';

export interface StatEffects {
  gold: number;
  hp: number;
  hull: number;
  loyalty: number;
  infamy: number;
  ageDelta: number;
}

export interface SurvivalOutcomeDetail {
  text: string;
  effects: StatEffects;
}

export interface InstantDeathOutcomeDetail {
  text: string;
  deathReason: string;
}

export interface ChoiceRequirement {
  stat: 'gold' | 'infamy' | 'shipLevel' | 'weaponLevel';
  min: number;
  label: string;
  consume?: boolean;
}

export interface PirateChoice {
  text: string;
  riskLevel: string;
  baseChance: number;
  requirement?: ChoiceRequirement;
  statBonus: {
    stat: 'gold' | 'hp' | 'hull' | 'loyalty' | 'infamy' | 'combatPower';
    weight: number;
  };
  outcomes: {
    great_success: SurvivalOutcomeDetail;
    success: SurvivalOutcomeDetail;
    heavy_damage: SurvivalOutcomeDetail;
    instant_death: InstantDeathOutcomeDetail | null;
  };
}

export interface PirateEvent {
  id: string;
  isBoss?: boolean;
  minShipLevel?: number;
  era: string;
  region: string;
  title: string;
  historyNote: string;
  sceneType: SceneType;
  description: string;
  choices: PirateChoice[];
}

export interface SeaRegionSpec {
  id: SeaRegionId;
  name: string;
  eraLabel: string;
  desc: string;
  goldBonus: number;
  hpBonus: number;
  hullBonus: number;
  loyaltyBonus: number;
  infamyBonus: number;
}

export interface PirateBackgroundSpec {
  id: string;
  name: string;
  desc: string;
  sailStyle: 'patched' | 'navy' | 'pirate';
  epithets: string[];
  goldMod: number;
  hpMod: number;
  hullMod: number;
  loyaltyMod: number;
  infamyMod: number;
}

export interface ShipTierSpec {
  level: number;
  name: string;
  tierGroup: string;
  maxHull: number;
  chanceBonus: number;
  upgradeCost: number;
}

export const SHIP_UPGRADES: ShipTierSpec[] = [
  { level: 1, name: 'Lv.1 낡은 뗏목', tierGroup: '소형선', maxHull: 80, chanceBonus: 0, upgradeCost: 45 },
  { level: 2, name: 'Lv.2 연안 나룻배', tierGroup: '소형선', maxHull: 90, chanceBonus: 1, upgradeCost: 55 },
  { level: 3, name: 'Lv.3 개조 어선', tierGroup: '소형선', maxHull: 100, chanceBonus: 2, upgradeCost: 65 },
  { level: 4, name: 'Lv.4 날렵한 슬루프', tierGroup: '중소형', maxHull: 112, chanceBonus: 4, upgradeCost: 80 },
  { level: 5, name: 'Lv.5 무장 정크선', tierGroup: '중소형', maxHull: 124, chanceBonus: 5, upgradeCost: 95 },
  { level: 6, name: 'Lv.6 스쿠너 쾌속선', tierGroup: '중소형', maxHull: 136, chanceBonus: 7, upgradeCost: 110 },
  { level: 7, name: 'Lv.7 연안 경비선', tierGroup: '중소형', maxHull: 148, chanceBonus: 8, upgradeCost: 125 },
  { level: 8, name: 'Lv.8 브리건틴', tierGroup: '중형 전투함', maxHull: 162, chanceBonus: 10, upgradeCost: 140 },
  { level: 9, name: 'Lv.9 중무장 판옥선', tierGroup: '중형 전투함', maxHull: 176, chanceBonus: 11, upgradeCost: 155 },
  { level: 10, name: 'Lv.10 캐러벨 전함', tierGroup: '중형 전투함', maxHull: 190, chanceBonus: 13, upgradeCost: 170 },
  { level: 11, name: 'Lv.11 프리깃', tierGroup: '중형 전투함', maxHull: 205, chanceBonus: 14, upgradeCost: 190 },
  { level: 12, name: 'Lv.12 장갑 정크 기함', tierGroup: '중형 전투함', maxHull: 220, chanceBonus: 16, upgradeCost: 210 },
  { level: 13, name: 'Lv.13 철갑 귀선(거북선형)', tierGroup: '대형 전함', maxHull: 240, chanceBonus: 18, upgradeCost: 230 },
  { level: 14, name: 'Lv.14 갤리온 전함', tierGroup: '대형 전함', maxHull: 260, chanceBonus: 19, upgradeCost: 255 },
  { level: 15, name: 'Lv.15 2층 갑판 전열함', tierGroup: '대형 전함', maxHull: 280, chanceBonus: 21, upgradeCost: 280 },
  { level: 16, name: 'Lv.16 동인도 무장 거함', tierGroup: '대형 전함', maxHull: 300, chanceBonus: 22, upgradeCost: 305 },
  { level: 17, name: 'Lv.17 황금 선미 전함', tierGroup: '대형 전함', maxHull: 325, chanceBonus: 24, upgradeCost: 330 },
  { level: 18, name: 'Lv.18 제독의 대함대 기함', tierGroup: '전설급', maxHull: 350, chanceBonus: 26, upgradeCost: 360 },
  { level: 19, name: 'Lv.19 대양의 지배자', tierGroup: '전설급', maxHull: 380, chanceBonus: 28, upgradeCost: 400 },
  { level: 20, name: 'Lv.20 전설의 유령 전함', tierGroup: '전설급', maxHull: 420, chanceBonus: 30, upgradeCost: 0 },
];

export interface WeaponTierSpec {
  level: number;
  name: string;
  combatBonus: number;
  deathGuard: number; // 즉사 회피 보정
  upgradeCost: number;
}

export const WEAPON_UPGRADES: WeaponTierSpec[] = [
  { level: 1, name: 'Lv.1 녹슨 단검', combatBonus: 0, deathGuard: 0, upgradeCost: 40 },
  { level: 2, name: 'Lv.2 선원용 사브르', combatBonus: 2, deathGuard: 0.02, upgradeCost: 55 },
  { level: 3, name: 'Lv.3 화승총(조총)', combatBonus: 4, deathGuard: 0.04, upgradeCost: 70 },
  { level: 4, name: 'Lv.4 쌍발 플린트락 권총', combatBonus: 6, deathGuard: 0.06, upgradeCost: 90 },
  { level: 5, name: 'Lv.5 명품 장검과 연발총', combatBonus: 9, deathGuard: 0.08, upgradeCost: 110 },
  { level: 6, name: 'Lv.6 화약 폭탄과 도끼창', combatBonus: 12, deathGuard: 0.1, upgradeCost: 135 },
  { level: 7, name: 'Lv.7 명장의 보검과 쌍권총', combatBonus: 15, deathGuard: 0.12, upgradeCost: 165 },
  { level: 8, name: 'Lv.8 개량형 연발 화승총 & 강철 갑옷', combatBonus: 18, deathGuard: 0.14, upgradeCost: 200 },
  { level: 9, name: 'Lv.9 황금 해적왕의 무구 세트', combatBonus: 21, deathGuard: 0.17, upgradeCost: 240 },
  { level: 10, name: 'Lv.10 전설의 심해 제독 신기 세트', combatBonus: 25, deathGuard: 0.2, upgradeCost: 0 },
];

export const PIRATE_EPITHETS: string[] = [
  '수영 못 하는',
  '지독한 배멀미의',
  '보물지도 거꾸로 읽는',
  '왼쪽 눈만 두 개인',
  '대포 쏘다 귀 먹은',
  '럼주 한 잔에 뻗는',
  '앵무새한테 욕먹는',
  '상어한테 물리고 살아남은',
  '해적 규율서 안 읽은',
  '감자 깎기 장인',
  '노 젓다 쥐 난',
  '나침반 고장 낸',
  '태풍 오면 배 밑에 숨는',
  '관아 수배 전단 1면',
  '화약통 옆에서 담배 피우는',
  '금화 이빨로 깨물다 이 부러진',
  '항해 일지 대신 가계부 쓰는',
  '갈매기한테 도시락 뺏긴',
  '선장 모자만 번지르르한',
  '풍향 반대로 읽는',
  '닻 내리는 걸 까먹은',
  '전리품 1/N 계산 틀린',
  '해군 식량창고 털이범',
  '낮잠 자다 출항 놓친',
  '칼보다 주먹이 먼저 나가는',
  '파도만 보면 멀미약 찾는',
  '해적선 돛에 빨래 너는',
  '보물 상자 열쇠 잃어버린',
  '선원 이름 죄다 헷갈리는',
  '대포알 대신 수박 넣은',
  '안대 쓰고 거리 감각 잃은',
  '구명조끼 껴입고 출항한',
  '갈매기랑 눈싸움하다 진',
  '적함 보고 손 흔들어 준',
  '소금물 마시고 배탈 난',
  '항구 외상값 1위',
];

export const REGION_BASE_NAMES: Record<SeaRegionId, string[]> = {
  ea: [
    '만득이',
    '돌쇠',
    '칠복이',
    '삼식이',
    '덕배',
    '판수',
    '귀동이',
    '막손이',
    '개똥이',
    '억쇠',
    '복남이',
    '왕서방',
    '린아저씨',
    '진팔이',
    '오칠이',
  ],
  caribbean: [
    '잭 라캄',
    '헨리 모건',
    '윌리엄 키드',
    '에드워드 로',
    '바솔로뮤 베인',
    '토마스 테우',
    '앤 보니',
    '찰스 베인',
    '빌리 본즈',
    '피터 블러드',
  ],
  north_atlantic: [
    '잭 라캄',
    '헨리 모건',
    '윌리엄 키드',
    '에드워드 로',
    '바솔로뮤 베인',
    '토마스 테우',
    '앤 보니',
    '찰스 베인',
    '빌리 본즈',
    '피터 블러드',
  ],
  south_china: [
    '장보',
    '정일',
    '곽파대',
    '오지청',
    '맥유기',
    '아평',
    '진아보',
    '황가',
    '류삼',
    '주칠',
  ],
  mediterranean: [
    '하이레딘',
    '울루치 알리',
    '드라구트',
    '무라드 레이스',
    '하산 아가',
    '무스타파',
    '오마르',
    '이브라힘',
    '유수프',
  ],
  indian: [
    '헨리 에브리',
    '토마스 튜',
    '알리 이븐 카심',
    '에드워드 잉글랜드',
    '존 보웬',
    '라지브',
    '카심',
    '니콜라스',
  ],
};

export function generatePirateName(
  regionId: SeaRegionId,
  background?: PirateBackgroundSpec | string
): {
  epithet: string;
  baseName: string;
  fullName: string;
} {
  const bgSpec =
    typeof background === 'string'
      ? PIRATE_BACKGROUNDS.find((b) => b.id === background)
      : background;
  const epithetPool =
    bgSpec && bgSpec.epithets.length > 0 ? bgSpec.epithets : PIRATE_EPITHETS;
  const epithet = epithetPool[Math.floor(Math.random() * epithetPool.length)];
  const names = REGION_BASE_NAMES[regionId] ?? REGION_BASE_NAMES.ea;
  const baseName = names[Math.floor(Math.random() * names.length)];
  return {
    epithet,
    baseName,
    fullName: `'${epithet}' ${baseName}`,
  };
}

export interface TreasureArtifact {
  id: string;
  name: string;
  bonus: number;
  desc: string;
}

export const TREASURE_ARTIFACTS: TreasureArtifact[] = [
  { id: 'spyglass', name: '정밀 망원경', bonus: 4, desc: '원거리 적함과 암초를 미리 포착 (+4%)' },
  { id: 'iron_buckler', name: '철갑 방패', bonus: 4, desc: '치명적 파편과 백병전 방어 (+4%)' },
  { id: 'lucky_compass', name: '행운의 나침반', bonus: 5, desc: '폭풍 속에서도 순풍을 찾는 나침반 (+5%)' },
];

export function getShipSpec(level: number): ShipTierSpec {
  return SHIP_UPGRADES[Math.max(0, Math.min(19, level - 1))];
}

export function getWeaponSpec(level: number): WeaponTierSpec {
  return WEAPON_UPGRADES[Math.max(0, Math.min(9, level - 1))];
}

export const SEA_REGIONS: SeaRegionSpec[] = [
  {
    id: 'ea',
    name: '조선 남해안 및 동중국해',
    eraLabel: '1550~1685년 · 거북선과 왜구의 격전지',
    desc: '해무와 다도해 급류 너머 조선 수군과 정성공 함대가 도사리는 동아시아 바다.',
    goldBonus: 25,
    hpBonus: 5,
    hullBonus: 5,
    loyaltyBonus: 5,
    infamyBonus: 15,
  },
  {
    id: 'caribbean',
    name: '카리브해 · 나소 공화국',
    eraLabel: '1715년 · 해적 황금시대',
    desc: '에메랄드빛 바다 위 스페인 보물선과 검은수염이 럼주를 부딪치는 천국.',
    goldBonus: 40,
    hpBonus: 5,
    hullBonus: 0,
    loyaltyBonus: 5,
    infamyBonus: 20,
  },
  {
    id: 'south_china',
    name: '남중국해 · 홍기방 해역',
    eraLabel: '1805년 · 여해적 정일수 대함대',
    desc: '1,800척 붉은 정크선과 동인도회사 무역선이 패권을 다투는 거대 해역.',
    goldBonus: 30,
    hpBonus: 0,
    hullBonus: 5,
    loyaltyBonus: 10,
    infamyBonus: 15,
  },
  {
    id: 'mediterranean',
    name: '지중해 · 바르바리 해안',
    eraLabel: '1540년 · 오스만 사략선 시대',
    desc: '바르바로사의 갤리선과 몰타 기사단이 코발트 바다 위에서 맞붙는 곳.',
    goldBonus: 30,
    hpBonus: 5,
    hullBonus: 10,
    loyaltyBonus: 0,
    infamyBonus: 15,
  },
  {
    id: 'indian',
    name: '인도양 · 마다가스카르 거점',
    eraLabel: '1695년 · 무굴 제국 황금 항로',
    desc: '다이아몬드를 실은 무굴 순례선과 거친 몬순 태풍이 공존하는 황금 바다.',
    goldBonus: 50,
    hpBonus: -5,
    hullBonus: -5,
    loyaltyBonus: 5,
    infamyBonus: 10,
  },
  {
    id: 'north_atlantic',
    name: '북대서양 · 영국 해협',
    eraLabel: '1588년 · 엘리자베스 사략선 시대',
    desc: '번개 치는 먹구름 아래 스페인 무적함대와 여왕의 사략선들이 부딪히는 해역.',
    goldBonus: 25,
    hpBonus: 0,
    hullBonus: 10,
    loyaltyBonus: 5,
    infamyBonus: 10,
  },
];

export const PIRATE_BACKGROUNDS: PirateBackgroundSpec[] = [
  {
    id: 'joseon_deserter',
    name: '조선 수군 탈영병',
    desc: '곤장 맞고 도망쳐 나왔지만 판옥선 조타와 화포만큼은 눈 감고도 다룬다.',
    sailStyle: 'patched',
    epithets: [
      '곤장 맞다 뜀박질친',
      '화포 소리에 경기 일으키는',
      '통제영 군량미 훔쳐 달아난',
      '노 젓기 싫어 탈영한',
      '판옥선 키 부러뜨린',
    ],
    goldMod: -10,
    hpMod: 10,
    hullMod: 10,
    loyaltyMod: 5,
    infamyMod: 15,
  },
  {
    id: 'waegwan_smuggler',
    name: '왜관 밀무역꾼',
    desc: '인삼과 은괴 시세를 귀신같이 꿰뚫어 보는 부산포 밤거리의 큰손.',
    sailStyle: 'pirate',
    epithets: [
      '가짜 인삼 팔다 걸린',
      '은괴 무게 속이다 들킨',
      '동래부 포졸 피해 뱃사람 된',
      '관아 수배 전단 1면',
      '세관원 뇌물 주다 들킨',
    ],
    goldMod: 65,
    hpMod: 0,
    hullMod: -5,
    loyaltyMod: 0,
    infamyMod: 10,
  },
  {
    id: 'ruined_captain',
    name: '몰락한 상선 선장',
    desc: '폭풍에 전 재산을 날렸지만 선원들 마음을 쥐락펴락하는 카리스마는 남았다.',
    sailStyle: 'navy',
    epithets: [
      '보물지도 거꾸로 읽는',
      '풍향 반대로 읽다 파산한',
      '사채업자 피해 바다로 튄',
      '항해 일지 대신 가계부 쓰는',
      '전리품 1/N 계산 틀린',
    ],
    goldMod: 15,
    hpMod: -5,
    hullMod: 5,
    loyaltyMod: 15,
    infamyMod: 5,
  },
  {
    id: 'royal_deserter',
    name: '왕립 해군 탈영병',
    desc: '딱딱한 군율이 싫어 해적 깃발로 갈아탄 전직 함대 사격 교관.',
    sailStyle: 'patched',
    epithets: [
      '제독 가발 훔쳐 쓴',
      '럼주 창고 털다 쫓겨난',
      '함장 명령 거꾸로 들은',
      '군함 닻 내리는 걸 까먹은',
      '해군 식량창고 털이범',
    ],
    goldMod: 0,
    hpMod: 10,
    hullMod: 12,
    loyaltyMod: 0,
    infamyMod: 20,
  },
  {
    id: 'indebted_fisher',
    name: '빚더미 어부',
    desc: '세금 독촉장을 불태우고 낚싯배 대신 칼을 쥔 생계형 바다 사나이.',
    sailStyle: 'patched',
    epithets: [
      '그물에 멸치만 걸리는',
      '수영 못 하는',
      '지독한 배멀미의',
      '갈매기한테 도시락 뺏긴',
      '소금물 마시고 배탈 난',
    ],
    goldMod: -15,
    hpMod: 12,
    hullMod: 5,
    loyaltyMod: 15,
    infamyMod: 0,
  },
  {
    id: 'licensed_gunner',
    name: '면허받은 사략선 포수',
    desc: '합법 약탈 면허를 훈장처럼 흔들며 백발백중 포격을 퍼붓는 베테랑.',
    sailStyle: 'navy',
    epithets: [
      '대포 쏘다 귀 먹은',
      '화약통 옆에서 담배 피우는',
      '아군 돛대에 포탄 쏜',
      '조준경 거꾸로 보는',
      '대포알 대신 수박 넣은',
    ],
    goldMod: 35,
    hpMod: 5,
    hullMod: 8,
    loyaltyMod: 5,
    infamyMod: 15,
  },
  {
    id: 'sole_survivor',
    name: '난파선 유일 생존자',
    desc: '폭풍우 속에서 혼자 살아남은 뒤로 바다 귀신조차 두렵지 않다.',
    sailStyle: 'patched',
    epithets: [
      '구명조끼 껴입고 출항한',
      '태풍 오면 배 밑에 숨는',
      '상어한테 물리고 살아남은',
      '갈매기랑 눈싸움하다 진',
      '파도만 보면 멀미약 찾는',
    ],
    goldMod: 0,
    hpMod: 15,
    hullMod: 12,
    loyaltyMod: 5,
    infamyMod: 10,
  },
  {
    id: 'tavern_cook',
    name: '항구 선술집 주방장',
    desc: '특제 스튜와 럼주 한 잔으로 흉악한 선원들도 순한 양으로 만든다.',
    sailStyle: 'pirate',
    epithets: [
      '감자 깎기 장인',
      '항구 외상값 1위',
      '럼주 한 잔에 뻗는',
      '해적선 돛에 빨래 너는',
      '앵무새한테 욕먹는',
    ],
    goldMod: 20,
    hpMod: 5,
    hullMod: 0,
    loyaltyMod: 22,
    infamyMod: 0,
  },
  {
    id: 'exile_scholar',
    name: '유배지 탈출 서생',
    desc: '붓 대신 해도를 쥐고 바다 위에서 병법을 시험하는 괴짜 전략가.',
    sailStyle: 'pirate',
    epithets: [
      '해적 규율서 안 읽은',
      '나침반 고장 낸',
      '선원 이름 죄다 헷갈리는',
      '안대 쓰고 거리 감각 잃은',
      '적함 보고 손 흔들어 준',
    ],
    goldMod: 25,
    hpMod: -5,
    hullMod: -5,
    loyaltyMod: 12,
    infamyMod: 10,
  },
  {
    id: 'eic_clerk',
    name: '동인도회사 해고 서기',
    desc: '비밀 보물선 항로와 금고 번호를 죄다 외워 나온 위험한 내부자.',
    sailStyle: 'navy',
    epithets: [
      '금화 이빨로 깨물다 이 부러진',
      '보물 상자 열쇠 잃어버린',
      '비밀 회계장부 훔쳐 나온',
      '보석 무게 눈속임 들킨',
      '금고 암호 까먹고 쫓겨난',
    ],
    goldMod: 75,
    hpMod: -5,
    hullMod: -5,
    loyaltyMod: -5,
    infamyMod: 10,
  },
  {
    id: 'one_armed_nav',
    name: '뱃노래꾼 외팔이 항해사',
    desc: '별자리만 보고도 암초를 피해 가는 소문난 낭만파 노장.',
    sailStyle: 'pirate',
    epithets: [
      '왼쪽 눈만 두 개인',
      '노 젓다 쥐 난',
      '별자리 반대로 짚는',
      '선장 모자만 번지르르한',
      '낮잠 자다 출항 놓친',
    ],
    goldMod: 15,
    hpMod: -5,
    hullMod: 10,
    loyaltyMod: 12,
    infamyMod: 12,
  },
  {
    id: 'noble_wanderer',
    name: '명문가 막내 방랑아',
    desc: '화려한 저택을 박차고 두둑한 금화 주머니만 훔쳐 나온 반항아.',
    sailStyle: 'navy',
    epithets: [
      '비단 옷에 흙칠한',
      '칼보다 주먹이 먼저 나가는',
      '저택 은식기 훔쳐 나온',
      '가문 족보에서 파인',
      '럼주 대신 포도주 찾는',
    ],
    goldMod: 90,
    hpMod: 0,
    hullMod: 0,
    loyaltyMod: -5,
    infamyMod: 5,
  },
];

export const EA_EVENTS = eaEventsRaw as PirateEvent[];
export const WORLD_EVENTS = worldEventsRaw as PirateEvent[];
export const BOSS_EVENTS = bossEventsRaw as PirateEvent[];

const REGION_EVENT_PREFIX: Record<SeaRegionId, string> = {
  ea: 'ea_',
  caribbean: 'car_',
  south_china: 'sc_',
  mediterranean: 'med_',
  indian: 'ind_',
  north_atlantic: 'atl_',
};

const REGION_MATCH_KEYWORDS: Record<SeaRegionId, string[]> = {
  ea: ['조선', '동중국해', '대만', '노량'],
  caribbean: ['카리브해'],
  south_china: ['남중국해'],
  mediterranean: ['지중해'],
  indian: ['인도양'],
  north_atlantic: ['북대서양'],
};

export function clampStat(v: number, max = 100): number {
  return Math.max(0, Math.min(max, Math.round(v)));
}

export function generateInitialSetup() {
  const age = 15 + Math.floor(Math.random() * 31); // 15 ~ 45세
  const region = SEA_REGIONS[Math.floor(Math.random() * SEA_REGIONS.length)];
  const background =
    PIRATE_BACKGROUNDS[Math.floor(Math.random() * PIRATE_BACKGROUNDS.length)];
  const pirateName = generatePirateName(region.id, background);

  const startShipLevel = 1;
  const startWeaponLevel = 1;
  const maxHull = getShipSpec(startShipLevel).maxHull;

  const ageRatio = (age - 15) / 30;
  const gold = Math.max(
    95,
    Math.round(120 + ageRatio * 120 + region.goldBonus + background.goldMod)
  );
  const hp = clampStat(92 - ageRatio * 20 + region.hpBonus + background.hpMod, 100);
  const hull = clampStat(
    72 - ageRatio * 10 + region.hullBonus + background.hullMod,
    maxHull
  );
  const loyalty = clampStat(68 + region.loyaltyBonus + background.loyaltyMod, 100);
  const infamy = Math.max(
    5,
    Math.round(10 + ageRatio * 35 + region.infamyBonus + background.infamyMod)
  );

  return {
    age,
    region,
    background,
    pirateName,
    gold,
    hp,
    hull,
    loyalty,
    infamy,
    shipLevel: startShipLevel,
    weaponLevel: startWeaponLevel,
  };
}

export function canBossAppear(params: {
  turn: number;
  shipLevel: number;
  weaponLevel: number;
  lastBossTurn: number | null;
}): boolean {
  const { turn, shipLevel, weaponLevel, lastBossTurn } = params;
  if (turn < 12) return false;
  if (shipLevel < 12 && weaponLevel < 6) return false;
  if (lastBossTurn !== null && turn - lastBossTurn <= 4) return false;
  return true;
}

export function pickNextPirateEvent(params: {
  regionId: SeaRegionId;
  usedIds: Set<string>;
  loyalty: number;
  infamy: number;
  turn: number;
  shipLevel: number;
  weaponLevel: number;
  lastBossTurn: number | null;
}): PirateEvent {
  const { regionId, usedIds, loyalty, infamy, turn, shipLevel, weaponLevel, lastBossTurn } =
    params;
  const prefix = REGION_EVENT_PREFIX[regionId];

  // 엄격한 보스전 등장 조건: 12턴 이상 + (함선 Lv.12 이상 또는 무기 Lv.6 이상) + 최소 4턴 쿨타임 + 최대 25% 확률
  const bossAllowed = canBossAppear({ turn, shipLevel, weaponLevel, lastBossTurn });
  if (bossAllowed) {
    const bossUnused = BOSS_EVENTS.filter((e) => !usedIds.has(e.id));
    if (bossUnused.length > 0 && Math.random() < 0.25) {
      const regionKeywords = REGION_MATCH_KEYWORDS[regionId];
      const matchingRegionBoss = bossUnused.filter((b) =>
        regionKeywords.some((kw) => b.region.includes(kw))
      );
      const bossPool = matchingRegionBoss.length > 0 ? matchingRegionBoss : bossUnused;
      return bossPool[Math.floor(Math.random() * bossPool.length)];
    }
  }

  if (loyalty <= 35 && !usedIds.has('global_mutiny_crisis') && Math.random() < 0.65) {
    const mutiny = WORLD_EVENTS.find((e) => e.id === 'global_mutiny_crisis');
    if (mutiny) return mutiny;
  }
  if (infamy >= 95 && !usedIds.has('global_gallows_escape') && Math.random() < 0.55) {
    const gallows = WORLD_EVENTS.find((e) => e.id === 'global_gallows_escape');
    if (gallows) return gallows;
  }

  const allEvents = [...EA_EVENTS, ...WORLD_EVENTS];
  const regionUnused = allEvents.filter(
    (e) => e.id.startsWith(prefix) && !usedIds.has(e.id)
  );
  if (regionUnused.length > 0) {
    return regionUnused[Math.floor(Math.random() * regionUnused.length)];
  }

  const globalUnused = WORLD_EVENTS.filter(
    (e) => e.id.startsWith('global_') && !usedIds.has(e.id)
  );
  if (globalUnused.length > 0) {
    return globalUnused[Math.floor(Math.random() * globalUnused.length)];
  }

  const anyUnused = [...allEvents, ...(bossAllowed ? BOSS_EVENTS : [])].filter(
    (e) => !usedIds.has(e.id)
  );
  const pool = anyUnused.length > 0 ? anyUnused : allEvents;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function checkChoiceRequirement(
  choice: PirateChoice,
  stats: { gold: number; infamy: number; shipLevel: number; weaponLevel: number }
): { met: boolean; lockLabel?: string } {
  const req = choice.requirement;
  if (!req) return { met: true };
  const val = stats[req.stat];
  if (val >= req.min) return { met: true };
  return { met: false, lockLabel: req.label };
}

export function calculateChoiceChance(
  choice: PirateChoice,
  stats: {
    gold: number;
    hp: number;
    hull: number;
    loyalty: number;
    infamy: number;
    shipLevel: number;
    weaponLevel: number;
    artifactBonus: number;
    missionChanceBonus?: number;
    turn: number;
  },
  isBossEvent = false
): number {
  const combatPower = stats.shipLevel * 2.2 + stats.weaponLevel * 2.5;
  const missionBonus = stats.missionChanceBonus ?? 0;

  if (isBossEvent) {
    const statBonusVal =
      choice.statBonus.stat === 'combatPower'
        ? combatPower * choice.statBonus.weight
        : (stats[choice.statBonus.stat] ?? 0) * choice.statBonus.weight +
          combatPower * 0.4;
    const rawBoss = choice.baseChance + statBonusVal + stats.artifactBonus + missionBonus;
    return Math.max(8, Math.min(94, Math.round(rawBoss)));
  }

  const statVal =
    choice.statBonus.stat === 'combatPower'
      ? combatPower
      : stats[choice.statBonus.stat] ?? 0;
  const shipBonus = getShipSpec(stats.shipLevel).chanceBonus;
  const weaponBonus = getWeaponSpec(stats.weaponLevel).combatBonus;
  const lateGamePenalty = Math.min(28, Math.max(0, (stats.turn - 2) * 3));

  const raw =
    choice.baseChance +
    statVal * choice.statBonus.weight +
    shipBonus +
    weaponBonus +
    stats.artifactBonus +
    missionBonus -
    lateGamePenalty;

  return Math.max(12, Math.min(95, Math.round(raw)));
}

export interface RolledChoiceResult {
  tier: OutcomeTier;
  tierLabel: string;
  finalChance: number;
  rollNumber: number;
  survivalDetail?: SurvivalOutcomeDetail;
  deathDetail?: InstantDeathOutcomeDetail;
  foundArtifact?: TreasureArtifact;
  bonusWeaponUp?: boolean;
}

export function rollChoiceOutcome(
  choice: PirateChoice,
  stats: {
    gold: number;
    hp: number;
    hull: number;
    loyalty: number;
    infamy: number;
    shipLevel: number;
    weaponLevel: number;
    ownedArtifactIds: string[];
    artifactBonus: number;
    missionChanceBonus?: number;
    turn: number;
  },
  bossEvent?: { isBoss?: boolean; minShipLevel?: number }
): RolledChoiceResult {
  const isBoss = Boolean(bossEvent?.isBoss);
  const finalChance = calculateChoiceChance(choice, stats, isBoss);
  const rollNumber = Math.floor(Math.random() * 100) + 1;

  const greatThreshold = Math.max(5, Math.round(finalChance * 0.3));
  const isHighRisk =
    choice.riskLevel.includes('극한') ||
    choice.riskLevel.includes('높음') ||
    choice.riskLevel.includes('보스');
  const underGearedBoss =
    isBoss && stats.shipLevel < (bossEvent?.minShipLevel ?? 12);
  const baseDeathRatio = underGearedBoss ? 0.56 : isHighRisk ? 0.36 : 0.22;
  const deathGuard = getWeaponSpec(stats.weaponLevel).deathGuard;
  const effectiveDeathRatio = Math.max(0.1, baseDeathRatio - deathGuard * 0.5);

  const instantDeathThreshold = Math.min(
    98,
    100 - Math.max(4, Math.round((100 - finalChance) * effectiveDeathRatio))
  );

  if (rollNumber <= greatThreshold) {
    // 대성공 시 일정 확률로 특수 보물 장비 또는 무기 자연 강화 획득!
    let foundArtifact: TreasureArtifact | undefined;
    let bonusWeaponUp = false;
    const unowned = TREASURE_ARTIFACTS.filter(
      (a) => !stats.ownedArtifactIds.includes(a.id)
    );
    if (unowned.length > 0 && Math.random() < 0.32) {
      foundArtifact = unowned[Math.floor(Math.random() * unowned.length)];
    } else if (stats.weaponLevel < 10 && Math.random() < 0.25) {
      bonusWeaponUp = true;
    }

    return {
      tier: 'great_success',
      tierLabel: '대성공',
      finalChance,
      rollNumber,
      survivalDetail: choice.outcomes.great_success,
      foundArtifact,
      bonusWeaponUp,
    };
  }
  if (rollNumber <= finalChance) {
    return {
      tier: 'success',
      tierLabel: '생존',
      finalChance,
      rollNumber,
      survivalDetail: choice.outcomes.success,
    };
  }
  if (choice.outcomes.instant_death && isHighRisk && rollNumber >= instantDeathThreshold) {
    return {
      tier: 'instant_death',
      tierLabel: '사망 (즉사)',
      finalChance,
      rollNumber,
      deathDetail: choice.outcomes.instant_death,
    };
  }
  return {
    tier: 'heavy_damage',
    tierLabel: '치명상',
    finalChance,
    rollNumber,
    survivalDetail: choice.outcomes.heavy_damage,
  };
}

export type ChoiceRiskBadge = '낮음' | '보통' | '높음' | '즉사 위험';

export interface ChoiceStatPreview {
  riskLabel: ChoiceRiskBadge;
  rewardText: string;
  hasInstantDeath: boolean;
}

const PREVIEW_STAT_FIELDS: Array<{
  key: keyof Omit<StatEffects, 'ageDelta'>;
  label: string;
}> = [
  { key: 'gold', label: '은화' },
  { key: 'hp', label: '체력' },
  { key: 'hull', label: '내구' },
  { key: 'loyalty', label: '충성' },
  { key: 'infamy', label: '악명' },
];

export function getChoiceStatPreview(choice: PirateChoice): ChoiceStatPreview {
  const successEff = choice.outcomes.success.effects;
  const greatEff = choice.outcomes.great_success.effects;

  const positiveArrows = PREVIEW_STAT_FIELDS
    .filter(({ key }) => successEff[key] > 0 || greatEff[key] > 0)
    .map(({ label }) => `${label}↑`);

  const coreArrows =
    positiveArrows.filter((a) => !a.startsWith('악명')).length > 0
      ? positiveArrows.filter((a) => !a.startsWith('악명')).slice(0, 3)
      : positiveArrows.slice(0, 3);

  const isDeadlyRisk = /높음|극한|보스/.test(choice.riskLevel);
  const hasInstantDeath =
    isDeadlyRisk && Boolean(choice.outcomes.instant_death?.deathReason);

  let riskLabel: ChoiceRiskBadge = '낮음';
  if (/극한|즉사/.test(choice.riskLevel) || (choice.riskLevel.includes('보스전') && choice.riskLevel.includes('권장'))) {
    riskLabel = '즉사 위험';
  } else if (/높음|보스/.test(choice.riskLevel)) {
    riskLabel = '높음';
  } else if (/보통/.test(choice.riskLevel)) {
    riskLabel = '보통';
  }

  const rewardText =
    coreArrows.length > 0 ? `핵심 보상: ${coreArrows.join(' ')}` : '핵심 보상: 안전 통과';

  return { riskLabel, rewardText, hasInstantDeath };
}

export interface DeathSceneMeta {
  sceneType: DeathSceneType;
  title: string;
  locationBadge: string;
  isLandDeath: boolean;
}

export function getDeathSceneType(
  deathReason: string,
  lastSceneType?: SceneType
): DeathSceneMeta {
  const t = deathReason;

  // 1. 독살·연회 함정
  if (/독살|독이 든|술잔|연회|중독/.test(t)) {
    return {
      sceneType: 'poison_trap',
      title: '화려한 연회장의 독잔에 쓰러진 최후',
      locationBadge: '화려한 연회장',
      isLandDeath: true,
    };
  }
  // 2. 처형·참수·교수형
  if (/처형|참수|교수형|효수|체포|군법|목이 베|목을 베|교수대/.test(t)) {
    return {
      sceneType: 'execution_gallows',
      title: '차가운 처형대의 이슬로 사라진 최후',
      locationBadge: '공개 처형장',
      isLandDeath: true,
    };
  }
  // 3. 주점·뒷골목 총격·칼부림
  if (
    /술집|주점|칼부림|총탄|권총|저격|골목|난투/.test(t) ||
    (lastSceneType === 'tavern' && /사망|피살|총격/.test(t))
  ) {
    return {
      sceneType: 'tavern_gunfight',
      title: '어두운 항구 뒷골목에서 맞이한 최후',
      locationBadge: '항구 주점 습격',
      isLandDeath: true,
    };
  }
  // 4. 선상 반란·암살·피살
  if (/반란|쿠데타|부하|선원|배신|암살|잠결|난자|언월도|장검/.test(t)) {
    return {
      sceneType: 'mutiny_betrayal',
      title: '믿었던 칼날에 쓰러진 선상의 최후',
      locationBadge: '선상 반란 · 피살',
      isLandDeath: false,
    };
  }
  // 5. 화약 폭발·포격·화염
  if (/폭발|폭사|화약|불길|화공|화염|소사|작열탄|유폭|포격|포화|총통/.test(t)) {
    return {
      sceneType: 'explosion_fire',
      title: '화염과 폭음 속에 산화한 최후',
      locationBadge: '화염 · 포격 전장',
      isLandDeath: false,
    };
  }
  // 6. 전염병·아사·갈증
  if (/전염병|괴혈병|아사|갈증|식수|열병|병사|굶주림|고갈/.test(t)) {
    return {
      sceneType: 'disease_starvation',
      title: '망망대해의 고독과 병마 속에 스러진 최후',
      locationBadge: '고요한 선실',
      isLandDeath: false,
    };
  }
  // 7. 기본값: 격침·수장·난파
  return {
    sceneType: 'sinking_wreck',
    title: '차가운 바닷속으로 가라앉은 최후',
    locationBadge: '심해 침몰',
    isLandDeath: false,
  };
}

export type HiddenMissionId =
  | 'first_miracle'
  | 'close_call'
  | 'immortal'
  | 'saint_captain'
  | 'pacifist'
  | 'gambler_comeback'
  | 'tycoon'
  | 'hell_return'
  | 'invincible_fleet'
  | 'boss_slayer';

export interface HiddenMissionSpec {
  id: HiddenMissionId;
  title: string;
  conditionText: string;
  rewardText: string;
}

export const HIDDEN_MISSIONS: HiddenMissionSpec[] = [
  {
    id: 'first_miracle',
    title: '첫 항해의 기적',
    conditionText: "출항 후 1턴째 선택에서 '대성공' 달성",
    rewardText: '즉시 은화 +100냥 · 선원 충성도 +15 상승',
  },
  {
    id: 'close_call',
    title: '구사일생',
    conditionText: '선장 체력(HP) 또는 함선 내구도 5 이하 상태로 턴 생존',
    rewardText: '즉시 은화 +150냥 · 체력 +25 회복',
  },
  {
    id: 'immortal',
    title: '불사신',
    conditionText: "한 판에서 '치명상' 판정 3회 이상 당하고 생존",
    rewardText: '즉시 체력 +35 회복 · 함선 내구도 +20 수리',
  },
  {
    id: 'saint_captain',
    title: '선상 성인군자',
    conditionText: '선원 충성도 100 달성',
    rewardText: '즉시 은화 +120냥 · 남은 턴 선택지 성공률 +5% 적용',
  },
  {
    id: 'pacifist',
    title: '평화주의 해적',
    conditionText: '10턴 이상 생존하며 악명 0 이하 유지',
    rewardText: '즉시 은화 +200냥 · 선원 충성도 +25 상승',
  },
  {
    id: 'gambler_comeback',
    title: '역전의 승부사',
    conditionText: "'위험도: 높음' 또는 '극한 도박' 선택지 연속 2회 성공",
    rewardText: '즉시 함선 개조 +1단계 무료 승급 · 무기 +1단계 무료 강화',
  },
  {
    id: 'tycoon',
    title: '바다의 벼락부자',
    conditionText: '보유 은화 1,000냥 돌파',
    rewardText: '즉시 함선 개조 +1단계 무료 승급 · 선원 충성도 +20 상승',
  },
  {
    id: 'hell_return',
    title: '지옥에서 돌아온 자',
    conditionText: '악명 300 돌파',
    rewardText: '즉시 무기 +1단계 무료 강화 · 은화 +250냥 지급',
  },
  {
    id: 'invincible_fleet',
    title: '무적의 선단',
    conditionText: '함선 Lv.15 이상 & 무기 Lv.7 이상 동시 달성',
    rewardText: '즉시 체력·함선 내구도 100% 완충 · 은화 +300냥 지급',
  },
  {
    id: 'boss_slayer',
    title: '대함대 학살자',
    conditionText: "보스전 이벤트에서 '대성공' 달성",
    rewardText: '즉시 무기 +2단계 무료 강화 · 악명 +50 상승',
  },
];

export type ClearEndingId =
  | 'veteran_homecoming'
  | 'pirate_king_ruler'
  | 'legendary_merchant'
  | 'royal_admiral';

export interface ClearEndingSpec {
  id: ClearEndingId;
  title: string;
  conditionText: string;
  summary: string;
}

export const CLEAR_ENDINGS: ClearEndingSpec[] = [
  {
    id: 'veteran_homecoming',
    title: '엔딩 1: 백전노장의 명예로운 귀향',
    conditionText: '65세 이상 생존 시 자동 달성 (자연 은퇴)',
    summary: '수많은 치명상과 포연 속에서도 끝까지 살아남아 고향 항구에서 명예롭게 노후를 맞이했습니다.',
  },
  {
    id: 'pirate_king_ruler',
    title: '엔딩 2: 대양의 절대자, 해적왕',
    conditionText: '함선 Lv.20 + 보스전 1회 이상 승리 + 악명 200 이상',
    summary: '최강 전함과 무패의 전설로 칠대양 모든 해적이 머리를 조아리는 대양의 절대 군주로 등극했습니다.',
  },
  {
    id: 'legendary_merchant',
    title: '엔딩 3: 전설의 해상 거상',
    conditionText: '보유 은화 2,000냥 이상 축적',
    summary: '왕실도 빚을 질 만큼 막대한 은화를 끌어모은 뒤 거대 상단과 저택을 일궈 해상 경제의 제왕이 되었습니다.',
  },
  {
    id: 'royal_admiral',
    title: '엔딩 4: 왕실의 수군 제독',
    conditionText: '15턴 이상 생존 + 악명 0 이하 + 선원 충성도 80 이상',
    summary: '티끌 없는 평판과 선원들의 절대적 충성을 인정받아 정식 사면과 함께 왕실 수군 제독 관직을 하사받았습니다.',
  },
];

export interface DeathRecordSpec {
  sceneType: DeathSceneType;
  label: string;
  location: string;
  hint: string;
}

export const DEATH_RECORDS: DeathRecordSpec[] = [
  {
    sceneType: 'sinking_wreck',
    label: '침몰 · 수장 · 난파',
    location: '심해 침몰',
    hint: '선체 내구도가 0이 되거나 폭풍·포격으로 침몰 사망',
  },
  {
    sceneType: 'execution_gallows',
    label: '공개 처형 · 교수형 · 참수',
    location: '공개 처형장',
    hint: '파산 체포되거나 관군·토벌대에 생포되어 처형',
  },
  {
    sceneType: 'mutiny_betrayal',
    label: '선상 반란 · 배신 · 피살',
    location: '선상 반란',
    hint: '선원 충성도가 0이 되거나 동맹의 배신에 칼을 맞음',
  },
  {
    sceneType: 'explosion_fire',
    label: '화약고 폭발 · 화공 소사',
    location: '화염 전장',
    hint: '적함 일제 포격이나 화약 유폭, 화공선 충돌로 폭사',
  },
  {
    sceneType: 'disease_starvation',
    label: '전염병 · 괴혈병 · 기아',
    location: '고요한 선실',
    hint: '선장 체력 고갈 또는 열병·아사·식수 부족으로 사망',
  },
  {
    sceneType: 'poison_trap',
    label: '독살 · 연회 암살 함정',
    location: '화려한 연회장',
    hint: '연회나 협상 자리에서 독이 든 술잔을 마시고 중독 사망',
  },
  {
    sceneType: 'tavern_gunfight',
    label: '항구 주점 총격전 · 난투',
    location: '항구 주점 습격',
    hint: '선술집 난투극이나 뒷골목 기습 총격전에 휘말려 사망',
  },
];

export interface PirateEncyclopediaData {
  missions: Partial<Record<HiddenMissionId, boolean>>;
  clearEndings: Partial<Record<ClearEndingId, boolean>>;
  deathEndings: Partial<Record<DeathSceneType, boolean>>;
}

export const ENCYCLOPEDIA_STORAGE_KEY = 'brainpick_pirate_encyclopedia_v1';

export const DEFAULT_ENCYCLOPEDIA: PirateEncyclopediaData = {
  missions: {},
  clearEndings: {},
  deathEndings: {},
};

export function loadEncyclopedia(): PirateEncyclopediaData {
  if (typeof window === 'undefined') return DEFAULT_ENCYCLOPEDIA;
  try {
    const raw = window.localStorage.getItem(ENCYCLOPEDIA_STORAGE_KEY);
    if (!raw) return DEFAULT_ENCYCLOPEDIA;
    const parsed = JSON.parse(raw) as Partial<PirateEncyclopediaData>;
    return {
      missions: parsed.missions ?? {},
      clearEndings: parsed.clearEndings ?? {},
      deathEndings: parsed.deathEndings ?? {},
    };
  } catch {
    return DEFAULT_ENCYCLOPEDIA;
  }
}

export function saveEncyclopedia(data: PirateEncyclopediaData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ENCYCLOPEDIA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

export function getEncyclopediaProgress(data: PirateEncyclopediaData) {
  const mCount = HIDDEN_MISSIONS.filter((m) => data.missions[m.id]).length;
  const cCount = CLEAR_ENDINGS.filter((c) => data.clearEndings[c.id]).length;
  const dCount = DEATH_RECORDS.filter((d) => data.deathEndings[d.sceneType]).length;
  const total = HIDDEN_MISSIONS.length + CLEAR_ENDINGS.length + DEATH_RECORDS.length; // 21
  const unlocked = mCount + cCount + dCount;
  const percent = Math.round((unlocked / total) * 100);
  return { mCount, cCount, dCount, unlocked, total, percent };
}

export function getEligibleCrownEnding(stats: {
  shipLevel: number;
  bossVictories: number;
  infamy: number;
  gold: number;
  turn: number;
  loyalty: number;
}): ClearEndingSpec | null {
  if (stats.shipLevel >= 20 && stats.bossVictories >= 1 && stats.infamy >= 200) {
    return CLEAR_ENDINGS.find((c) => c.id === 'pirate_king_ruler') ?? null;
  }
  if (stats.gold >= 2000) {
    return CLEAR_ENDINGS.find((c) => c.id === 'legendary_merchant') ?? null;
  }
  if (stats.turn >= 15 && stats.infamy <= 0 && stats.loyalty >= 80) {
    return CLEAR_ENDINGS.find((c) => c.id === 'royal_admiral') ?? null;
  }
  return null;
}

export interface PirateEndingResult {
  isGlory: boolean;
  clearEndingId?: ClearEndingId;
  deathSceneType?: DeathSceneType;
  sceneType: SceneType;
  title: string;
  subtitle: string;
  deathReason?: string;
  locationBadge?: string;
  isLandDeath?: boolean;
  summary: string;
}

export function evaluatePirateEnding(params: {
  reason: 'hp' | 'hull' | 'loyalty' | 'gold' | 'instant_death' | 'retired';
  deathReasonText?: string;
  lastSceneType?: SceneType;
  gold: number;
  infamy: number;
  age: number;
  turn?: number;
  loyalty?: number;
  shipLevel?: number;
  bossVictories?: number;
  regionName: string;
}): PirateEndingResult {
  const {
    reason,
    deathReasonText,
    lastSceneType,
    gold,
    infamy,
    age,
    turn = 1,
    loyalty = 50,
    shipLevel = 1,
    bossVictories = 0,
    regionName,
  } = params;

  if (reason !== 'retired') {
    const exactReason =
      reason === 'instant_death'
        ? deathReasonText || '무모한 도전 끝에 거친 바다에서 격침되어 즉사'
        : reason === 'hp'
        ? '누적된 치명상과 열병·체력 고갈로 인한 선상 병사'
        : reason === 'hull'
        ? '함선 대파 및 침몰로 인한 해상 수장'
        : reason === 'loyalty'
        ? '선원들의 선상 반란에 의한 배신과 피살'
        : '파산 후 항구에서 체포되어 교수형 집행';

    const meta = getDeathSceneType(exactReason, lastSceneType);

    return {
      isGlory: false,
      deathSceneType: meta.sceneType,
      sceneType: meta.sceneType,
      title: meta.title,
      subtitle: `${age}세 전사`,
      deathReason: exactReason,
      locationBadge: meta.locationBadge,
      isLandDeath: meta.isLandDeath,
      summary: `${regionName} 항해 중 피할 수 없는 비극으로 생을 마감했습니다. (${exactReason})`,
    };
  }

  const special = getEligibleCrownEnding({
    shipLevel,
    bossVictories,
    infamy,
    gold,
    turn,
    loyalty,
  });

  const chosen = special ?? CLEAR_ENDINGS[0];
  return {
    isGlory: true,
    clearEndingId: chosen.id,
    sceneType: 'ending_glory',
    title: chosen.title,
    subtitle: `${age}세 클리어 엔딩 달성 · 은화 ${gold.toLocaleString()}냥`,
    summary: `[${regionName}] ${chosen.summary}`,
  };
}
