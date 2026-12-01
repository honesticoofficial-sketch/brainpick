import eaEventsRaw from './eaEvents.json';
import worldEventsRaw from './worldEvents.json';

export type SeaRegionId =
  | 'ea'
  | 'caribbean'
  | 'south_china'
  | 'mediterranean'
  | 'indian'
  | 'north_atlantic';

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
  | 'ending_death';

export type OutcomeTier =
  | 'great_success'
  | 'success'
  | 'fail'
  | 'critical_fail';

export interface StatEffects {
  gold: number;
  hull: number;
  loyalty: number;
  infamy: number;
  ageDelta: number;
}

export interface EventOutcomeDetail {
  text: string;
  effects: StatEffects;
}

export interface PirateChoice {
  text: string;
  riskLevel: '낮음' | '보통' | '높음' | '도박수';
  baseChance: number;
  statBonus: {
    stat: 'gold' | 'hull' | 'loyalty' | 'infamy';
    weight: number;
  };
  outcomes: Record<OutcomeTier, EventOutcomeDetail>;
}

export interface PirateEvent {
  id: string;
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
  hullBonus: number;
  loyaltyBonus: number;
  infamyBonus: number;
}

export interface PirateBackgroundSpec {
  id: string;
  name: string;
  desc: string;
  goldMod: number;
  hullMod: number;
  loyaltyMod: number;
  infamyMod: number;
}

export const SEA_REGIONS: SeaRegionSpec[] = [
  {
    id: 'ea',
    name: '조선 남해안 및 동중국해',
    eraLabel: '1550~1685년 (왜구·조선 수군·정지룡·정성공 시대)',
    desc: '짙은 해무와 다도해의 급류, 거북선과 명·청 함대가 교차하는 격동의 동아시아 바다',
    goldBonus: 20,
    hullBonus: 5,
    loyaltyBonus: 5,
    infamyBonus: 15,
  },
  {
    id: 'caribbean',
    name: '카리브해 · 나소 공화국',
    eraLabel: '1715년 (해적 황금시대)',
    desc: '에메랄드빛 바다 위 스페인 보물선단과 검은수염이 활보하는 해적들의 낙원',
    goldBonus: 35,
    hullBonus: 0,
    loyaltyBonus: 5,
    infamyBonus: 20,
  },
  {
    id: 'south_china',
    name: '남중국해 · 홍기방 해역',
    eraLabel: '1805년 (청나라 시대 · 여해적 정일수 대함대)',
    desc: '1,800척 붉은 깃발 정크선 함대와 동인도회사 무역선이 맞부딪치는 거대 해역',
    goldBonus: 25,
    hullBonus: 5,
    loyaltyBonus: 10,
    infamyBonus: 15,
  },
  {
    id: 'mediterranean',
    name: '지중해 · 바르바리 해안',
    eraLabel: '1540년 (오스만 사략선 시대)',
    desc: '바르바로사 형제와 몰타 기사단의 갤리선이 부딪치는 푸른 고대의 바다',
    goldBonus: 25,
    hullBonus: 10,
    loyaltyBonus: 0,
    infamyBonus: 15,
  },
  {
    id: 'indian',
    name: '인도양 · 마다가스카르 거점',
    eraLabel: '1695년 (무굴 제국 무역로)',
    desc: '향신료와 다이아몬드를 실은 무굴 순례선과 몬순 태풍이 공존하는 황금 항로',
    goldBonus: 45,
    hullBonus: -5,
    loyaltyBonus: 5,
    infamyBonus: 10,
  },
  {
    id: 'north_atlantic',
    name: '북대서양 · 영국 해협',
    eraLabel: '1588년 (엘리자베스 사략선 · 영-스페인 전쟁)',
    desc: '먹구름과 거친 파도 속에서 스페인 무적함대와 여왕의 사략선들이 맞서는 바다',
    goldBonus: 20,
    hullBonus: 10,
    loyaltyBonus: 5,
    infamyBonus: 10,
  },
];

export const PIRATE_BACKGROUNDS: PirateBackgroundSpec[] = [
  { id: 'joseon_deserter', name: '조선 수군 탈영병', desc: '판옥선 조타와 화포 다루는 법을 몸으로 익힌 탈영 수군', goldMod: -10, hullMod: 10, loyaltyMod: 5, infamyMod: 15 },
  { id: 'waegwan_smuggler', name: '왜관 밀무역꾼', desc: '인삼과 은의 시세를 꿰뚫고 있는 눈치 빠른 밀수꾼', goldMod: 65, hullMod: -5, loyaltyMod: 0, infamyMod: 10 },
  { id: 'ruined_captain', name: '몰락한 상선 선장', desc: '빚 때문에 배를 잃었지만 항해술과 지휘력만큼은 일품', goldMod: 10, hullMod: 5, loyaltyMod: 15, infamyMod: 5 },
  { id: 'royal_deserter', name: '왕립 해군 탈영병', desc: '엄격한 채찍질에서 탈출해 해적선으로 넘어온 정규군 출신', goldMod: 0, hullMod: 12, loyaltyMod: 0, infamyMod: 20 },
  { id: 'indebted_fisher', name: '빚더미 어부', desc: '세금 독촉을 피해 거친 바다로 뛰어들 수밖에 없었던 생존자', goldMod: -20, hullMod: 5, loyaltyMod: 15, infamyMod: 0 },
  { id: 'licensed_gunner', name: '면허받은 사략선 포수', desc: '백발백중 포격 실력을 자랑하던 왕실 사략선의 베테랑 포수', goldMod: 30, hullMod: 8, loyaltyMod: 5, infamyMod: 15 },
  { id: 'sole_survivor', name: '난파선 유일 생존자', desc: '폭풍우 속에서 혼자 살아남은 뒤 바다를 두려워하지 않게 된 사나이', goldMod: -5, hullMod: 15, loyaltyMod: 5, infamyMod: 10 },
  { id: 'tavern_cook', name: '항구 선술집 주방장', desc: '맛있는 요리와 럼주 배합으로 선원들 마음을 사로잡는 선상 셰프', goldMod: 15, hullMod: 0, loyaltyMod: 22, infamyMod: 0 },
  { id: 'exile_scholar', name: '유배지 탈출 서생', desc: '책을 버리고 해도를 쥔 비상한 두뇌파 전략가', goldMod: 25, hullMod: -5, loyaltyMod: 10, infamyMod: 10 },
  { id: 'eic_clerk', name: '동인도회사 해고 서기', desc: '무역선의 항로와 금고 비밀번호를 죄다 외우고 나온 내부자', goldMod: 75, hullMod: -5, loyaltyMod: -5, infamyMod: 10 },
  { id: 'one_armed_nav', name: '뱃노래꾼 외팔이 항해사', desc: '별자리만 보고도 폭풍우를 피해 가는 낭만파 노장', goldMod: 10, hullMod: 10, loyaltyMod: 12, infamyMod: 12 },
  { id: 'noble_wanderer', name: '명문가 막내 방랑아', desc: '따분한 귀족 저택을 박차고 두둑한 금화 주머니만 챙겨 나온 반항아', goldMod: 90, hullMod: 0, loyaltyMod: -5, infamyMod: 5 },
];

export const EA_EVENTS = eaEventsRaw as PirateEvent[];
export const WORLD_EVENTS = worldEventsRaw as PirateEvent[];

const REGION_EVENT_PREFIX: Record<SeaRegionId, string> = {
  ea: 'ea_',
  caribbean: 'car_',
  south_china: 'sc_',
  mediterranean: 'med_',
  indian: 'ind_',
  north_atlantic: 'atl_',
};

export function clampPct(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function generateInitialSetup() {
  const age = 15 + Math.floor(Math.random() * 31); // 15 ~ 45세
  const region = SEA_REGIONS[Math.floor(Math.random() * SEA_REGIONS.length)];
  const background =
    PIRATE_BACKGROUNDS[Math.floor(Math.random() * PIRATE_BACKGROUNDS.length)];

  // 나이가 어릴수록 초기 내구도·체력 유리, 많을수록 초기 은화·악명 유리
  const ageRatio = (age - 15) / 30; // 0 (15세) ~ 1 (45세)
  const gold = Math.max(
    90,
    Math.round(110 + ageRatio * 120 + region.goldBonus + background.goldMod)
  );
  const hull = clampPct(
    86 - ageRatio * 18 + region.hullBonus + background.hullMod
  );
  const loyalty = clampPct(
    68 + region.loyaltyBonus + background.loyaltyMod
  );
  const infamy = Math.max(
    5,
    Math.round(10 + ageRatio * 35 + region.infamyBonus + background.infamyMod)
  );

  return { age, region, background, gold, hull, loyalty, infamy };
}

export function pickNextPirateEvent(params: {
  regionId: SeaRegionId;
  usedIds: Set<string>;
  loyalty: number;
  infamy: number;
}): PirateEvent {
  const { regionId, usedIds, loyalty, infamy } = params;
  const prefix = REGION_EVENT_PREFIX[regionId];

  // 위기 상황(충성도 낮음 / 악명 높음)일 때 공통 위기 이벤트 등장 확률 부여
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

  // 해당 해역을 모두 소진했다면 다른 인접 해역/전체 풀에서 미사용 이벤트 연결
  const anyUnused = allEvents.filter((e) => !usedIds.has(e.id));
  const pool = anyUnused.length > 0 ? anyUnused : allEvents;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function calculateChoiceChance(
  choice: PirateChoice,
  stats: { gold: number; hull: number; loyalty: number; infamy: number }
): number {
  const statVal = stats[choice.statBonus.stat] ?? 0;
  const raw = choice.baseChance + statVal * choice.statBonus.weight;
  return Math.max(8, Math.min(94, Math.round(raw)));
}

export function rollChoiceOutcome(
  choice: PirateChoice,
  stats: { gold: number; hull: number; loyalty: number; infamy: number }
): {
  tier: OutcomeTier;
  tierLabel: string;
  finalChance: number;
  rollNumber: number;
  detail: EventOutcomeDetail;
} {
  const finalChance = calculateChoiceChance(choice, stats);
  const rollNumber = Math.floor(Math.random() * 100) + 1; // 1 ~ 100

  let tier: OutcomeTier;
  let tierLabel: string;

  // 대성공: 성공 확률의 상위 30% 구간, 치명적 실패: 실패 구간의 하위 30% 구간
  const greatThreshold = Math.max(6, Math.round(finalChance * 0.3));
  const critFailThreshold = Math.min(96, 100 - Math.max(6, Math.round((100 - finalChance) * 0.3)));

  if (rollNumber <= greatThreshold) {
    tier = 'great_success';
    tierLabel = '대성공!';
  } else if (rollNumber <= finalChance) {
    tier = 'success';
    tierLabel = '성공';
  } else if (rollNumber >= critFailThreshold) {
    tier = 'critical_fail';
    tierLabel = '치명적 실패!';
  } else {
    tier = 'fail';
    tierLabel = '실패';
  }

  return {
    tier,
    tierLabel,
    finalChance,
    rollNumber,
    detail: choice.outcomes[tier],
  };
}

export interface PirateEndingResult {
  isGlory: boolean;
  sceneType: 'ending_glory' | 'ending_death';
  title: string;
  subtitle: string;
  summary: string;
}

export function evaluatePirateEnding(params: {
  reason: 'hull' | 'loyalty' | 'gold' | 'retired';
  gold: number;
  infamy: number;
  age: number;
  regionName: string;
}): PirateEndingResult {
  const { reason, gold, infamy, age, regionName } = params;

  if (reason === 'hull') {
    return {
      isGlory: false,
      sceneType: 'ending_death',
      title: '난파선과 함께 잠든 바다의 혼',
      subtitle: `${age}세 · 함선 내구도 0 도달`,
      summary: `${regionName}의 거친 파도 속에서 끝내 선체가 부서지며 깊은 심해로 가라앉았습니다. 바다는 당신의 이름을 삼켰습니다.`,
    };
  }
  if (reason === 'loyalty') {
    return {
      isGlory: false,
      sceneType: 'ending_death',
      title: '선상 반란에 버려진 비운의 선장',
      subtitle: `${age}세 · 선원 충성도 0 도달`,
      summary: `분노한 선원들이 밤사이 닻을 올리고 당신을 작은 거룻배에 태워 외딴 무인도 앞에 내려놓았습니다.`,
    };
  }
  if (reason === 'gold') {
    return {
      isGlory: false,
      sceneType: 'ending_death',
      title: '빚쟁이와 교수대 앞의 최후',
      subtitle: `${age}세 · 파산 및 체포`,
      summary: `금고가 완전히 바닥난 채 항구에 상륙했다가 빚쟁이와 현상금 사냥꾼에게 붙잡혀 항구 감옥에서 생을 마감했습니다.`,
    };
  }

  // 은퇴(생존 완주) 엔딩 분기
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
    summary: `수많은 풍파와 포연 속에서도 끝까지 살아남아, 고향 항구에 아늑한 선술집을 열고 젊은 선원들에게 모험담을 들려주었습니다.`,
  };
}
