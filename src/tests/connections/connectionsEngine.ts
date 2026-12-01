import puzzlesData from './puzzles.json';

export type ConnectionsDifficulty = 'yellow' | 'green' | 'blue' | 'purple';

export interface ConnectionsGroup {
  difficulty: ConnectionsDifficulty;
  category: string;
  explanation: string;
  words: [string, string, string, string];
}

export interface ConnectionsPuzzle {
  id: number;
  title: string;
  groups: [ConnectionsGroup, ConnectionsGroup, ConnectionsGroup, ConnectionsGroup];
}

export const PUZZLES = puzzlesData as ConnectionsPuzzle[];

export interface DifficultyStyle {
  label: string;
  levelLabel: string;
  emoji: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  badgeBg: string;
  badgeText: string;
  squareClass: string;
}

export const DIFFICULTY_STYLES: Record<ConnectionsDifficulty, DifficultyStyle> = {
  yellow: {
    label: '쉬움',
    levelLabel: '1단계 · 직관',
    emoji: '🟨',
    cardBg: 'bg-amber-300/90',
    cardBorder: 'border-amber-400',
    cardText: 'text-amber-950',
    badgeBg: 'bg-amber-950/12',
    badgeText: 'text-amber-950',
    squareClass: 'bg-amber-400',
  },
  green: {
    label: '보통',
    levelLabel: '2단계 · 연상',
    emoji: '🟩',
    cardBg: 'bg-emerald-300/90',
    cardBorder: 'border-emerald-400',
    cardText: 'text-emerald-950',
    badgeBg: 'bg-emerald-950/12',
    badgeText: 'text-emerald-950',
    squareClass: 'bg-emerald-500',
  },
  blue: {
    label: '어려움',
    levelLabel: '3단계 · 추리',
    emoji: '🟦',
    cardBg: 'bg-sky-300/90',
    cardBorder: 'border-sky-400',
    cardText: 'text-sky-950',
    badgeBg: 'bg-sky-950/12',
    badgeText: 'text-sky-950',
    squareClass: 'bg-sky-500',
  },
  purple: {
    label: '함정',
    levelLabel: '4단계 · 발상',
    emoji: '🟪',
    cardBg: 'bg-violet-300/90',
    cardBorder: 'border-violet-400',
    cardText: 'text-violet-950',
    badgeBg: 'bg-violet-950/12',
    badgeText: 'text-violet-950',
    squareClass: 'bg-violet-500',
  },
};

export const DIFFICULTY_ORDER: ConnectionsDifficulty[] = [
  'yellow',
  'green',
  'blue',
  'purple',
];

const EPOCH_UTC = Date.UTC(2026, 11, 1); // 2026-12-01 (Day #1)
const MS_PER_DAY = 86_400_000;

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyPuzzleInfo(dateKey: string): {
  puzzleNumber: number;
  puzzleIndex: number;
  puzzle: ConnectionsPuzzle;
} {
  const parts = dateKey.split('-').map(Number);
  const utc =
    parts.length === 3 && parts.every((n) => !Number.isNaN(n))
      ? Date.UTC(parts[0], parts[1] - 1, parts[2])
      : EPOCH_UTC;
  const daysDiff = Math.floor((utc - EPOCH_UTC) / MS_PER_DAY);
  const puzzleNumber = daysDiff >= 0 ? daysDiff + 1 : 1;
  const len = PUZZLES.length;
  const puzzleIndex = ((daysDiff % len) + len) % len;
  return {
    puzzleNumber,
    puzzleIndex,
    puzzle: PUZZLES[puzzleIndex],
  };
}

/** 날짜 문자열 기반 결정론적 시드 난수 생성기 */
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle<T>(items: readonly T[], seedKey: string): T[] {
  const arr = [...items];
  let state = hashString(seedKey) || 1;
  const nextRand = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export type GuessEvaluation =
  | { kind: 'solved'; group: ConnectionsGroup }
  | { kind: 'one-away' }
  | { kind: 'wrong' };

export function evaluateGuess(
  selectedWords: string[],
  remainingGroups: ConnectionsGroup[]
): GuessEvaluation {
  const selectedSet = new Set(selectedWords);
  let maxOverlap = 0;

  for (const group of remainingGroups) {
    let overlap = 0;
    for (const w of group.words) {
      if (selectedSet.has(w)) overlap++;
    }
    if (overlap === 4) {
      return { kind: 'solved', group };
    }
    if (overlap > maxOverlap) {
      maxOverlap = overlap;
    }
  }

  if (maxOverlap === 3) {
    return { kind: 'one-away' };
  }
  return { kind: 'wrong' };
}

export function getWordDifficultyMap(
  puzzle: ConnectionsPuzzle
): Record<string, ConnectionsDifficulty> {
  const map: Record<string, ConnectionsDifficulty> = {};
  for (const g of puzzle.groups) {
    for (const w of g.words) {
      map[w] = g.difficulty;
    }
  }
  return map;
}

export function buildAttemptEmojis(
  attempts: string[][],
  wordDiffMap: Record<string, ConnectionsDifficulty>
): string[] {
  return attempts.map((row) =>
    row.map((w) => DIFFICULTY_STYLES[wordDiffMap[w] ?? 'yellow'].emoji).join('')
  );
}

export function buildShareText(params: {
  puzzleLabel: string;
  dateKey: string;
  isDaily: boolean;
  won: boolean;
  mistakesUsed: number;
  maxMistakes: number;
  attempts: string[][];
  wordDiffMap: Record<string, ConnectionsDifficulty>;
  url: string;
}): string {
  const {
    puzzleLabel,
    dateKey,
    isDaily,
    won,
    mistakesUsed,
    maxMistakes,
    attempts,
    wordDiffMap,
    url,
  } = params;

  const emojiRows = buildAttemptEmojis(attempts, wordDiffMap);
  const header = isDaily
    ? `브레인픽 커넥션즈 ${puzzleLabel} (${dateKey})`
    : `브레인픽 커넥션즈 ${puzzleLabel}`;
  const statusLine = won
    ? `클리어! (실수 ${mistakesUsed}/${maxMistakes})`
    : `도전 실패 (${attempts.length}회 시도)`;

  return [header, statusLine, ...emojiRows, `나도 풀기 👉 ${url}`].join('\n');
}
