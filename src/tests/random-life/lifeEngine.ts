import rawLifeData from './lifeData.json';

export interface CountrySpec {
  id: string;
  name: string;
  region: string;
  weight: number;
  wealth: number;
  health: number;
  happiness: number;
  tag: string;
}

export interface BackgroundSpec {
  id: string;
  name: string;
  tierLabel: string;
  weight: number;
  wealth: number;
  health: number;
  happiness: number;
  desc: string;
}

export interface TraitSpec {
  id: string;
  name: string;
  type: 'positive' | 'negative' | 'quirky';
  wealthMod: number;
  healthMod: number;
  happinessMod: number;
  desc: string;
}

export interface EventOutcome {
  prob: number;
  text: string;
  wealth: number;
  health: number;
  happiness: number;
  achievement?: string;
}

export interface EventChoice {
  label: string;
  outcomes: EventOutcome[];
}

export interface LifeEventSpec {
  id: string;
  age: 10 | 20 | 30 | 40 | 50 | 60;
  title: string;
  description: string;
  choices: EventChoice[] | null;
  outcomes?: EventOutcome[];
}

export interface JobSpec {
  id: string;
  name: string;
  minWealth: number;
  maxWealth: number;
  epitaph: string;
}

export const LIFE_DATA = rawLifeData as {
  countries: CountrySpec[];
  backgrounds: BackgroundSpec[];
  traits: TraitSpec[];
  events: LifeEventSpec[];
  jobs: JobSpec[];
};

export const AGE_STAGES: Array<10 | 20 | 30 | 40 | 50 | 60> = [
  10, 20, 30, 40, 50, 60,
];

export function clampStat(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function pickWeighted<T extends { weight: number }>(items: T[]): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

export function pickRandomTraits(count = 2): TraitSpec[] {
  const pool = [...LIFE_DATA.traits];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function pickEventForAge(
  age: 10 | 20 | 30 | 40 | 50 | 60,
  usedIds: Set<string>
): LifeEventSpec {
  const candidates = LIFE_DATA.events.filter(
    (e) => e.age === age && !usedIds.has(e.id)
  );
  const pool =
    candidates.length > 0
      ? candidates
      : LIFE_DATA.events.filter((e) => e.age === age);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function resolveOutcome(
  outcomes: EventOutcome[],
  traits: TraitSpec[]
): EventOutcome {
  // '황금손' / '행운의 별' 보유 시 긍정 결과 확률 소폭 보정
  const luckBonus = traits.reduce((acc, t) => {
    if (t.id === 'golden_hand' || t.id === 'lucky_star') return acc + 0.08;
    if (t.id === 'minus_hand') return acc - 0.08;
    return acc;
  }, 0);

  if (outcomes.length === 1) return outcomes[0];

  const firstProb = Math.max(0.08, Math.min(0.92, outcomes[0].prob + luckBonus));
  let r = Math.random();
  if (r <= firstProb) return outcomes[0];
  r -= firstProb;

  const restTotal = outcomes.slice(1).reduce((s, o) => s + o.prob, 0) || 1;
  let acc = 0;
  for (let i = 1; i < outcomes.length; i++) {
    acc += (outcomes[i].prob / restTotal) * (1 - firstProb);
    if (r <= acc) return outcomes[i];
  }
  return outcomes[outcomes.length - 1];
}

export function formatNetWorth(wealth: number): string {
  if (wealth <= 0) return '자산 0원 (신용 회복 필요)';
  if (wealth < 15) return `약 ${Math.max(100, wealth * 200)}만 원`;
  if (wealth < 40) return `약 ${Math.round((wealth - 10) * 180)}만 원`;
  if (wealth < 65) {
    const eok = ((wealth - 32) * 0.25).toFixed(1);
    return `약 ${eok}억 원`;
  }
  if (wealth < 85) {
    const eok = Math.round(8 + (wealth - 65) * 2.2);
    return `약 ${eok}억 원`;
  }
  const eok = Math.round(55 + (wealth - 85) * 12);
  return `약 ${eok}억 원`;
}

export function pickFinalJob(wealth: number): JobSpec {
  const matches = LIFE_DATA.jobs.filter(
    (j) => wealth >= j.minWealth && wealth <= j.maxWealth
  );
  if (matches.length > 0) {
    return matches[Math.floor(Math.random() * matches.length)];
  }
  // 가장 가까운 직업 선택
  return [...LIFE_DATA.jobs].sort((a, b) => {
    const midA = (a.minWealth + a.maxWealth) / 2;
    const midB = (b.minWealth + b.maxWealth) / 2;
    return Math.abs(midA - wealth) - Math.abs(midB - wealth);
  })[0];
}

export function buildThreadsShareText(params: {
  countryName: string;
  backgroundName: string;
  traitNames: string[];
  endingReasonLabel: string;
  wealth: number;
  health: number;
  happiness: number;
  jobName: string;
  netWorthText: string;
  bestAchievement: string;
  epitaph: string;
  url: string;
}): string {
  const {
    countryName,
    backgroundName,
    traitNames,
    endingReasonLabel,
    wealth,
    health,
    happiness,
    jobName,
    netWorthText,
    bestAchievement,
    epitaph,
    url,
  } = params;

  // 쓰레드 공유용: 이모지 없이 깔끔한 텍스트 줄바꿈 + 링크 형식
  return [
    '[브레인픽 랜덤 인생 시뮬레이션 결과]',
    '',
    `출생: ${countryName} · ${backgroundName}`,
    `고유 특성: ${traitNames.join(' / ')}`,
    `결산 시점: ${endingReasonLabel} (부 ${wealth} · 건강 ${health} · 행복 ${happiness})`,
    '',
    `최종 직업: ${jobName}`,
    `총자산: ${netWorthText}`,
    `생애 최고 업적: ${bestAchievement}`,
    `한 줄 묘비명: "${epitaph}"`,
    '',
    `내 인생도 뽑아보기: ${url}`,
  ].join('\n');
}
