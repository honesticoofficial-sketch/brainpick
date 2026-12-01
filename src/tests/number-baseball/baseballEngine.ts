export type BaseballMode = 'daily' | 'infinite';
export type BaseballDigits = 3 | 4;
export type MemoState = 'default' | 'excluded' | 'candidate';

export interface AttemptRecord {
  round: number;
  guess: string;
  strikes: number;
  balls: number;
  isOut: boolean;
}

export interface DailySaveEntry {
  dateKey: string;
  digits: BaseballDigits;
  won: boolean;
  attemptsCount: number;
  elapsedSeconds: number;
  secret: string;
  history: AttemptRecord[];
}

export type DailySaveMap = Record<string, DailySaveEntry>;

export const DAILY_STORAGE_KEY = 'brainpick_baseball_daily_v1';

export const DIFFICULTY_CONFIG: Record<
  BaseballDigits,
  { label: string; badge: string; maxAttempts: number }
> = {
  3: { label: '3자리 (쉬움)', badge: '쉬움', maxAttempts: 9 },
  4: { label: '4자리 (보통)', badge: '보통', maxAttempts: 10 },
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generateDailySecret(dateKey: string, digits: BaseballDigits): string {
  const pool = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  let state = hashString(`brainpick-baseball-daily-${dateKey}-${digits}`) || 1;
  const nextRand = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, digits).join('');
}

export function generateRandomSecret(digits: BaseballDigits): string {
  const pool = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, digits).join('');
}

export function evaluateGuess(
  guess: string,
  secret: string
): { strikes: number; balls: number; isOut: boolean } {
  let strikes = 0;
  let balls = 0;
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === secret[i]) {
      strikes += 1;
    } else if (secret.includes(guess[i])) {
      balls += 1;
    }
  }
  return {
    strikes,
    balls,
    isOut: strikes === 0 && balls === 0,
  };
}

export interface BrainRankInfo {
  title: string;
  description: string;
  tier: 'genius' | 'detective' | 'fighter' | 'fail';
}

export function getBrainRank(attemptsCount: number, won: boolean): BrainRankInfo {
  if (!won) {
    return {
      title: '아쉬운 암호 해독가',
      description: '아깝게 기회를 모두 사용했어요. 추리 메모를 활용해 다시 도전해보세요!',
      tier: 'fail',
    };
  }
  if (attemptsCount <= 3) {
    return {
      title: '천재 해커',
      description: '단 3회 이내에 암호를 뚫어낸 압도적 직관과 논리의 소유자!',
      tier: 'genius',
    };
  }
  if (attemptsCount <= 6) {
    return {
      title: '예리한 명탐정',
      description: '정확한 소거법과 추리력으로 군더더기 없이 정답을 맞혔어요!',
      tier: 'detective',
    };
  }
  return {
    title: '끈기의 승부사',
    description: '끝까지 흔들리지 않는 집중력으로 마침내 비밀 암호를 해독했어요!',
    tier: 'fighter',
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getDailyRecordKey(dateKey: string, digits: BaseballDigits): string {
  return `${dateKey}_${digits}`;
}

export function loadDailySaves(): DailySaveMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as DailySaveMap) : {};
  } catch {
    return {};
  }
}

export function saveDailyRecord(entry: DailySaveEntry): void {
  if (typeof window === 'undefined') return;
  try {
    const current = loadDailySaves();
    const key = getDailyRecordKey(entry.dateKey, entry.digits);
    // 오늘 날짜의 기록만 유지해 storage 비대화 방지
    const pruned: DailySaveMap = {};
    for (const [k, v] of Object.entries(current)) {
      if (v && v.dateKey === entry.dateKey) {
        pruned[k] = v;
      }
    }
    pruned[key] = entry;
    localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(pruned));
  } catch {
    // ignore storage errors
  }
}

export function attemptToEmojiRow(attempt: AttemptRecord, digits: BaseballDigits): string {
  const outs = Math.max(0, digits - attempt.strikes - attempt.balls);
  const circles =
    '🟢'.repeat(attempt.strikes) +
    '🟡'.repeat(attempt.balls) +
    '⚪'.repeat(outs);

  const label = attempt.isOut
    ? 'OUT'
    : [
        attempt.strikes > 0 ? `${attempt.strikes}S` : '',
        attempt.balls > 0 ? `${attempt.balls}B` : '',
      ]
        .filter(Boolean)
        .join(' ');

  return `${attempt.round}회 ${circles} (${label})`;
}

export function buildBaseballShareText(params: {
  mode: BaseballMode;
  digits: BaseballDigits;
  dateKey: string;
  won: boolean;
  maxAttempts: number;
  elapsedSeconds: number;
  history: AttemptRecord[];
  url: string;
}): string {
  const { mode, digits, dateKey, won, maxAttempts, elapsedSeconds, history, url } = params;
  const rank = getBrainRank(history.length, won);
  const modeLabel =
    mode === 'daily' ? `오늘의 암호 (${dateKey})` : '무한 모드';
  const resultLabel = won
    ? `${history.length}/${maxAttempts}회 성공`
    : `도전 실패 (${maxAttempts}/${maxAttempts}회)`;
  const rows = history.map((h) => attemptToEmojiRow(h, digits)).join('\n');

  return [
    `[브레인픽] 숫자 야구 · ${modeLabel}`,
    `${DIFFICULTY_CONFIG[digits].label} | ${resultLabel} | ${formatDuration(elapsedSeconds)}`,
    `두뇌 등급: ${rank.title}`,
    '',
    rows,
    '',
    url,
  ].join('\n');
}
