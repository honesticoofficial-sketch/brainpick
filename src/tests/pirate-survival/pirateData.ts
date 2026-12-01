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
  | 'ending_death_sinking'
  | 'ending_death_execution'
  | 'ending_death_mutiny'
  | 'ending_death_explosion'
  | 'ending_death_disease'
  | 'ending_death_poison';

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

export interface PirateChoice {
  text: string;
  riskLevel: string;
  baseChance: number;
  statBonus: {
    stat: 'gold' | 'hp' | 'hull' | 'loyalty' | 'infamy' | 'combatPower';
    weight: number;
  };
  outcomes: {
    great_success: SurvivalOutcomeDetail;
    success: SurvivalOutcomeDetail;
    heavy_damage: SurvivalOutcomeDetail;
    instant_death: InstantDeathOutcomeDetail;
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
  { level: 6, name: 'Lv.6 강철 커틀러스 & 머스킷', combatBonus: 12, deathGuard: 0.1, upgradeCost: 135 },
  { level: 7, name: 'Lv.7 은장 도검 & 쌍권총', combatBonus: 15, deathGuard: 0.12, upgradeCost: 165 },
  { level: 8, name: 'Lv.8 왕실 근위대 세이버 세트', combatBonus: 18, deathGuard: 0.14, upgradeCost: 200 },
  { level: 9, name: 'Lv.9 황금 세공 화승포 무구', combatBonus: 21, deathGuard: 0.17, upgradeCost: 240 },
  { level: 10, name: 'Lv.10 전설의 함장 무구 세트', combatBonus: 25, deathGuard: 0.2, upgradeCost: 0 },
];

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

  const ageRatio = (age - 15) / 30;
  const gold = Math.max(
    95,
    Math.round(120 + ageRatio * 120 + region.goldBonus + background.goldMod)
  );
  const hp = clampStat(92 - ageRatio * 20 + region.hpBonus + background.hpMod, 100);
  const hull = clampStat(72 - ageRatio * 10 + region.hullBonus + background.hullMod, 80);
  const loyalty = clampStat(68 + region.loyaltyBonus + background.loyaltyMod, 100);
  const infamy = Math.max(
    5,
    Math.round(10 + ageRatio * 35 + region.infamyBonus + background.infamyMod)
  );

  return { age, region, background, gold, hp, hull, loyalty, infamy };
}

export function pickNextPirateEvent(params: {
  regionId: SeaRegionId;
  usedIds: Set<string>;
  loyalty: number;
  infamy: number;
  turn: number;
  shipLevel: number;
}): PirateEvent {
  const { regionId, usedIds, loyalty, infamy, turn, shipLevel } = params;
  const prefix = REGION_EVENT_PREFIX[regionId];

  // 후반부(8턴 이상 또는 함선 Lv.12 이상) 보스급 역사 해전 이벤트 합류
  if (turn >= 8 || shipLevel >= 12) {
    const bossUnused = BOSS_EVENTS.filter((e) => !usedIds.has(e.id));
    if (bossUnused.length > 0 && Math.random() < (turn >= 10 ? 0.58 : 0.44)) {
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

  const anyUnused = [...allEvents, ...(turn >= 8 || shipLevel >= 12 ? BOSS_EVENTS : [])].filter(
    (e) => !usedIds.has(e.id)
  );
  const pool = anyUnused.length > 0 ? anyUnused : allEvents;
  return pool[Math.floor(Math.random() * pool.length)];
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
    turn: number;
  },
  isBossEvent = false
): number {
  const combatPower = stats.shipLevel * 2.2 + stats.weaponLevel * 2.5;

  if (isBossEvent) {
    const statBonusVal =
      choice.statBonus.stat === 'combatPower'
        ? combatPower * choice.statBonus.weight
        : (stats[choice.statBonus.stat] ?? 0) * choice.statBonus.weight +
          combatPower * 0.4;
    const rawBoss = choice.baseChance + statBonusVal + stats.artifactBonus;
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
    stats.artifactBonus -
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
  if (rollNumber >= instantDeathThreshold) {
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

export function classifyDeathScene(
  reason: 'hp' | 'hull' | 'loyalty' | 'gold' | 'instant_death',
  deathReasonText = ''
): DeathSceneType {
  if (reason === 'hull') return 'ending_death_sinking';
  if (reason === 'loyalty') return 'ending_death_mutiny';
  if (reason === 'gold') return 'ending_death_execution';
  if (reason === 'hp') return 'ending_death_disease';

  const t = deathReasonText;
  if (/독살|독이|중독|술잔/.test(t)) return 'ending_death_poison';
  if (/폭발|폭사|유폭|소사|불길|화염|화약|포격|포화|총통|조총|저격|포탄|권총/.test(t)) {
    return 'ending_death_explosion';
  }
  if (/처형|참수|교수형|효수|생포|군법|체포/.test(t)) {
    return 'ending_death_execution';
  }
  if (/반란|쿠데타|암살|피살|베여|칼에|단검|찔려|장검/.test(t)) {
    return 'ending_death_mutiny';
  }
  if (/전염병|괴혈병|아사|갈증|식수|굶주림|병사|열병/.test(t)) {
    return 'ending_death_disease';
  }
  return 'ending_death_sinking';
}

export interface PirateEndingResult {
  isGlory: boolean;
  sceneType: SceneType;
  title: string;
  subtitle: string;
  deathReason?: string;
  summary: string;
}

export function evaluatePirateEnding(params: {
  reason: 'hp' | 'hull' | 'loyalty' | 'gold' | 'instant_death' | 'retired';
  deathReasonText?: string;
  gold: number;
  infamy: number;
  age: number;
  regionName: string;
}): PirateEndingResult {
  const { reason, deathReasonText, gold, infamy, age, regionName } = params;

  if (reason !== 'retired') {
    const exactReason =
      reason === 'instant_death'
        ? deathReasonText || '무모한 도전 끝에 거친 바다에서 즉사'
        : reason === 'hp'
        ? '누적된 치명상과 체력 고갈로 인한 선상 사망'
        : reason === 'hull'
        ? '함선 대파 및 침몰로 인한 해상 수장'
        : reason === 'loyalty'
        ? '선원들의 선상 반란에 의한 처형 및 수장'
        : '파산 후 항구에서 체포되어 교수형 집행';

    const sceneType = classifyDeathScene(reason, exactReason);

    const titleMap: Record<typeof reason, string> = {
      instant_death: '바다 위에서 맞이한 즉사 최후',
      hp: '치명상과 과로로 쓰러진 선장',
      hull: '난파선과 함께 잠든 바다의 혼',
      loyalty: '선상 반란에 처형된 비운의 선장',
      gold: '빈털터리 체포와 교수대의 최후',
    };

    return {
      isGlory: false,
      sceneType,
      title: titleMap[reason],
      subtitle: `${age}세 전사`,
      deathReason: exactReason,
      summary: `${regionName} 항해 중 피할 수 없는 비극으로 생을 마감했습니다. (${exactReason})`,
    };
  }

  if (gold >= 500 && infamy >= 100) {
    return {
      isGlory: true,
      sceneType: 'ending_glory',
      title: '대양을 지배한 전설의 해적왕',
      subtitle: `${age}세 명예로운 은퇴 · 은화 ${gold.toLocaleString()}냥`,
      summary: `수십 척의 함대와 막대한 금은보화를 거느린 채 ${regionName}의 살아있는 전설로 은퇴해, 항구마다 당신의 노래가 울려 퍼집니다.`,
    };
  }
  if (gold >= 400 && infamy < 100) {
    return {
      isGlory: true,
      sceneType: 'ending_glory',
      title: '황금 함대의 비밀 해상 거상',
      subtitle: `${age}세 명예로운 은퇴 · 은화 ${gold.toLocaleString()}냥`,
      summary: `사면과 무역으로 과거를 완벽히 세탁한 뒤 거대한 상단과 저택을 일구며 가장 풍요로운 여생을 보냈습니다.`,
    };
  }
  if (infamy >= 90) {
    return {
      isGlory: true,
      sceneType: 'ending_glory',
      title: '현상금 1순위의 유령 선장',
      subtitle: `${age}세 명예로운 은퇴 · 악명 ${infamy}`,
      summary: `조정과 왕실 해군의 추격을 끝까지 따돌린 뒤 아무도 모르는 비밀 섬에서 자유로운 노년을 보냈습니다.`,
    };
  }
  return {
    isGlory: true,
    sceneType: 'ending_glory',
    title: '바다를 건넌 백전노장 선술집 주인',
    subtitle: `${age}세 무사 귀환 · 은화 ${gold.toLocaleString()}냥`,
    summary: `수많은 치명상과 포연 속에서도 끝까지 살아남아, 고향 항구에 아늑한 선술집을 열고 젊은 선원들에게 모험담을 들려주었습니다.`,
  };
}
