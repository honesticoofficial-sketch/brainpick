export type SudokuDifficulty = 'easy' | 'normal' | 'hard' | 'expert' | 'hell';

export const DIFFICULTY_CONFIG: Record<
  SudokuDifficulty,
  {
    label: string;
    holes: number;
    maxMistakes: number;
    maxHints: number;
    weight: number;
  }
> = {
  easy: { label: '쉬움', holes: 34, maxMistakes: 5, maxHints: 3, weight: 1 },
  normal: { label: '보통', holes: 44, maxMistakes: 3, maxHints: 2, weight: 1.4 },
  hard: { label: '어려움', holes: 52, maxMistakes: 3, maxHints: 1, weight: 1.9 },
  expert: { label: '전문가', holes: 58, maxMistakes: 2, maxHints: 1, weight: 2.5 },
  hell: { label: '헬', holes: 62, maxMistakes: 1, maxHints: 0, weight: 3.5 },
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isValidPlacement(board: number[], idx: number, num: number): boolean {
  const row = Math.floor(idx / 9);
  const col = idx % 9;

  for (let c = 0; c < 9; c++) {
    if (board[row * 9 + c] === num) return false;
  }
  for (let r = 0; r < 9; r++) {
    if (board[r * 9 + col] === num) return false;
  }

  const boxR = Math.floor(row / 3) * 3;
  const boxC = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[(boxR + r) * 9 + (boxC + c)] === num) return false;
    }
  }
  return true;
}

function getCandidates(board: number[], idx: number): number[] {
  const used = new Set<number>();
  const row = Math.floor(idx / 9);
  const col = idx % 9;

  for (let c = 0; c < 9; c++) {
    const v = board[row * 9 + c];
    if (v) used.add(v);
  }
  for (let r = 0; r < 9; r++) {
    const v = board[r * 9 + col];
    if (v) used.add(v);
  }
  const boxR = Math.floor(row / 3) * 3;
  const boxC = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const v = board[(boxR + r) * 9 + (boxC + c)];
      if (v) used.add(v);
    }
  }

  const res: number[] = [];
  for (let n = 1; n <= 9; n++) {
    if (!used.has(n)) res.push(n);
  }
  return res;
}

function solveRandom(board: number[]): boolean {
  const emptyIdx = board.indexOf(0);
  if (emptyIdx === -1) return true;

  const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const num of nums) {
    if (isValidPlacement(board, emptyIdx, num)) {
      board[emptyIdx] = num;
      if (solveRandom(board)) return true;
      board[emptyIdx] = 0;
    }
  }
  return false;
}

/**
 * MRV(최소 잔여 값) 휴리스틱을 이용한 유일해 검증기.
 * 해가 limit(2)개 이상 발견되면 즉시 중단하여 매우 빠르게 동작합니다.
 */
function countSolutions(board: number[], limit = 2): number {
  let bestIdx = -1;
  let bestCands: number[] | null = null;

  for (let i = 0; i < 81; i++) {
    if (board[i] === 0) {
      const cands = getCandidates(board, i);
      if (cands.length === 0) return 0; // 막힘
      if (!bestCands || cands.length < bestCands.length) {
        bestIdx = i;
        bestCands = cands;
        if (cands.length === 1) break;
      }
    }
  }

  if (bestIdx === -1) return 1; // 완성!

  let total = 0;
  for (const num of bestCands!) {
    board[bestIdx] = num;
    total += countSolutions(board, limit - total);
    board[bestIdx] = 0;
    if (total >= limit) return total;
  }
  return total;
}

export interface SudokuPuzzle {
  initial: number[]; // 초기 고정 숫자 (0 = 빈칸)
  solution: number[]; // 완성 정답 보드
}

export function generateSudokuPuzzle(difficulty: SudokuDifficulty): SudokuPuzzle {
  const targetHoles = DIFFICULTY_CONFIG[difficulty].holes;

  let bestPuzzle: number[] = [];
  let bestSolution: number[] = [];
  let bestHoleCount = -1;

  const maxAttempts = difficulty === 'hell' ? 12 : 5;

  // 목표 빈칸 수에 최대한 가깝고 유일해가 보장되는 퍼즐 생성
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = new Array(81).fill(0);
    solveRandom(solution);

    const puzzle = [...solution];
    const indices = shuffle(Array.from({ length: 81 }, (_, i) => i));
    let removed = 0;

    for (const idx of indices) {
      if (removed >= targetHoles) break;
      const backup = puzzle[idx];
      puzzle[idx] = 0;

      const checkBoard = [...puzzle];
      if (countSolutions(checkBoard, 2) === 1) {
        removed++;
      } else {
        puzzle[idx] = backup;
      }
    }

    if (removed > bestHoleCount) {
      bestHoleCount = removed;
      bestPuzzle = puzzle;
      bestSolution = solution;
    }
    if (removed >= targetHoles) break;
  }

  return { initial: bestPuzzle, solution: bestSolution };
}
