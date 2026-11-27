'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Undo2,
  Eraser,
  Pencil,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  AlertTriangle,
  RefreshCw,
  Check,
} from 'lucide-react';
import ResultCard from '@/components/ResultCard';
import {
  generateSudokuPuzzle,
  DIFFICULTY_CONFIG,
  type SudokuDifficulty,
} from './sudokuEngine';

interface HistoryEntry {
  board: number[];
  notes: number[][];
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function evaluateSudokuResult(
  difficulty: SudokuDifficulty,
  seconds: number,
  mistakes: number
) {
  const targetSec: Record<SudokuDifficulty, number> = {
    easy: 240,
    normal: 420,
    hard: 660,
    expert: 960,
    hell: 1200,
  };
  const basePercentile: Record<SudokuDifficulty, number> = {
    easy: 35,
    normal: 20,
    hard: 10,
    expert: 4,
    hell: 1,
  };

  if (difficulty === 'hell') {
    return {
      percentile: 1,
      grade: '상위 1% 스도쿠 신(GOD)',
      comment: '원코인 노힌트 헬 난이도를 깨셨다고요?! 경이로운 논리력이에요!',
      icon: 'trophy',
    };
  }

  const ratio = seconds / targetSec[difficulty];
  let percentile = basePercentile[difficulty];
  if (ratio < 0.7) percentile = Math.max(1, Math.round(percentile * 0.45));
  else if (ratio > 1.3) percentile = Math.min(75, Math.round(percentile * 1.8));
  percentile = Math.min(85, percentile + mistakes * 6);

  if (percentile <= 5) {
    return {
      percentile,
      grade: '상위 3% 인간 컴퓨터',
      comment: '압도적인 논리력과 연산 속도! 스도쿠 마스터 등급이에요',
      icon: 'trophy',
    };
  }
  if (percentile <= 15) {
    return {
      percentile,
      grade: '상위 12% 논리왕',
      comment: '빈틈없는 추론 실력! 어려운 퍼즐도 거뜬히 푸시겠네요',
      icon: 'sparkles',
    };
  }
  if (percentile <= 35) {
    return {
      percentile,
      grade: '상위 30% 브레인',
      comment: '차분하고 깔끔한 풀이에요! 다음 난이도에도 도전해보세요',
      icon: 'brain',
    };
  }
  return {
    percentile,
    grade: '성실한 퍼즐러',
    comment: '끝까지 포기하지 않고 완주한 집중력에 박수!',
    icon: 'award',
  };
}

export default function SudokuGame() {
  const [difficulty, setDifficulty] = useState<SudokuDifficulty>('easy');
  const [initialBoard, setInitialBoard] = useState<number[]>(() =>
    new Array(81).fill(0)
  );
  const [solution, setSolution] = useState<number[]>(() => new Array(81).fill(0));
  const [board, setBoard] = useState<number[]>(() => new Array(81).fill(0));
  const [notes, setNotes] = useState<number[][]>(() =>
    Array.from({ length: 81 }, () => [])
  );
  const [wrongCells, setWrongCells] = useState<Set<number>>(new Set());
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [seconds, setSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [status, setStatus] = useState<'playing' | 'failed' | 'won'>('playing');

  // 시각적 손맛용 상태
  const [popCell, setPopCell] = useState<number | null>(null);
  const [shakeCell, setShakeCell] = useState<number | null>(null);
  const [flashGroup, setFlashGroup] = useState<Set<number>>(new Set());
  const [combo, setCombo] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const maxMistakes = DIFFICULTY_CONFIG[difficulty].maxMistakes;
  const maxHints = DIFFICULTY_CONFIG[difficulty].maxHints;

  const startNewGame = useCallback((diff: SudokuDifficulty) => {
    const puzzle = generateSudokuPuzzle(diff);
    setDifficulty(diff);
    setInitialBoard(puzzle.initial);
    setSolution(puzzle.solution);
    setBoard([...puzzle.initial]);
    setNotes(Array.from({ length: 81 }, () => []));
    setWrongCells(new Set());
    setHistory([]);
    setSelectedIdx(null);
    setNotesMode(false);
    setMistakes(0);
    setHintsLeft(DIFFICULTY_CONFIG[diff].maxHints);
    setSeconds(0);
    setIsPaused(false);
    setStatus('playing');
    setPopCell(null);
    setShakeCell(null);
    setFlashGroup(new Set());
    setCombo(0);
    setIsReady(true);
  }, []);

  useEffect(() => {
    startNewGame('easy');
  }, [startNewGame]);

  useEffect(() => {
    if (!isReady || status !== 'playing' || isPaused) return;
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isReady, status, isPaused]);

  // 진행률 및 남은 숫자 개수 계산
  const { remainingCounts, filledCorrectCount, totalEmptyInitial } = useMemo(() => {
    const counts = new Array(10).fill(9);
    let filled = 0;
    let emptyInit = 0;
    for (let i = 0; i < 81; i++) {
      if (initialBoard[i] === 0) emptyInit++;
      const val = board[i];
      if (val >= 1 && val <= 9 && !wrongCells.has(i)) {
        counts[val] = Math.max(0, counts[val] - 1);
        if (initialBoard[i] === 0 && val === solution[i]) {
          filled++;
        }
      }
    }
    return {
      remainingCounts: counts,
      filledCorrectCount: filled,
      totalEmptyInitial: emptyInit || 1,
    };
  }, [board, wrongCells, initialBoard, solution]);

  const progressPct = Math.round((filledCorrectCount / totalEmptyInitial) * 100);

  const checkWin = useCallback(
    (nextBoard: number[], nextWrong: Set<number>) => {
      if (nextWrong.size > 0) return false;
      for (let i = 0; i < 81; i++) {
        if (nextBoard[i] !== solution[i]) return false;
      }
      return true;
    },
    [solution]
  );

  // 행/열/박스 완성 시 반짝임 효과
  const triggerCompletionFlash = useCallback(
    (nextBoard: number[], idx: number) => {
      const row = Math.floor(idx / 9);
      const col = idx % 9;
      const boxR = Math.floor(row / 3) * 3;
      const boxC = Math.floor(col / 3) * 3;

      const flashSet = new Set<number>();

      // 행 체크
      let rowDone = true;
      for (let c = 0; c < 9; c++) {
        const i = row * 9 + c;
        if (nextBoard[i] !== solution[i]) {
          rowDone = false;
          break;
        }
      }
      if (rowDone) {
        for (let c = 0; c < 9; c++) flashSet.add(row * 9 + c);
      }

      // 열 체크
      let colDone = true;
      for (let r = 0; r < 9; r++) {
        const i = r * 9 + col;
        if (nextBoard[i] !== solution[i]) {
          colDone = false;
          break;
        }
      }
      if (colDone) {
        for (let r = 0; r < 9; r++) flashSet.add(r * 9 + col);
      }

      // 3x3 박스 체크
      let boxDone = true;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const i = (boxR + r) * 9 + (boxC + c);
          if (nextBoard[i] !== solution[i]) {
            boxDone = false;
            break;
          }
        }
      }
      if (boxDone) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) flashSet.add((boxR + r) * 9 + (boxC + c));
        }
      }

      if (flashSet.size > 0) {
        setFlashGroup(flashSet);
        setTimeout(() => setFlashGroup(new Set()), 650);
      }
    },
    [solution]
  );

  const clearRelatedNotes = (
    prevNotes: number[][],
    idx: number,
    num: number
  ): number[][] => {
    const row = Math.floor(idx / 9);
    const col = idx % 9;
    const boxR = Math.floor(row / 3) * 3;
    const boxC = Math.floor(col / 3) * 3;

    return prevNotes.map((cellNotes, i) => {
      if (i === idx) return [];
      const r = Math.floor(i / 9);
      const c = i % 9;
      const inSameBox =
        r >= boxR && r < boxR + 3 && c >= boxC && c < boxC + 3;
      if (r === row || c === col || inSameBox) {
        return cellNotes.filter((n) => n !== num);
      }
      return cellNotes;
    });
  };

  const handleNumberInput = useCallback(
    (num: number) => {
      if (status !== 'playing' || isPaused || selectedIdx === null) return;
      if (initialBoard[selectedIdx] !== 0) return;
      if (board[selectedIdx] === solution[selectedIdx]) return;

      setHistory((prev) => [
        ...prev.slice(-49),
        {
          board: [...board],
          notes: notes.map((n) => [...n]),
        },
      ]);

      if (notesMode) {
        const nextBoard = [...board];
        if (nextBoard[selectedIdx] !== 0) {
          nextBoard[selectedIdx] = 0;
          const nextWrong = new Set(wrongCells);
          nextWrong.delete(selectedIdx);
          setWrongCells(nextWrong);
          setBoard(nextBoard);
        }
        const nextNotes = notes.map((n) => [...n]);
        const cur = nextNotes[selectedIdx];
        if (cur.includes(num)) {
          nextNotes[selectedIdx] = cur.filter((x) => x !== num);
        } else {
          nextNotes[selectedIdx] = [...cur, num].sort((a, b) => a - b);
        }
        setNotes(nextNotes);
        return;
      }

      const nextBoard = [...board];
      nextBoard[selectedIdx] = num;
      const nextWrong = new Set(wrongCells);

      if (num === solution[selectedIdx]) {
        nextWrong.delete(selectedIdx);
        const cleanedNotes = clearRelatedNotes(notes, selectedIdx, num);
        setBoard(nextBoard);
        setWrongCells(nextWrong);
        setNotes(cleanedNotes);
        setCombo((c) => c + 1);

        setPopCell(selectedIdx);
        setTimeout(() => setPopCell(null), 260);
        triggerCompletionFlash(nextBoard, selectedIdx);

        if (checkWin(nextBoard, nextWrong)) {
          setStatus('won');
        }
      } else {
        nextWrong.add(selectedIdx);
        setBoard(nextBoard);
        setWrongCells(nextWrong);
        setCombo(0);
        setShakeCell(selectedIdx);
        setTimeout(() => setShakeCell(null), 350);

        const nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);
        if (nextMistakes >= maxMistakes) {
          setStatus('failed');
        }
      }
    },
    [
      status,
      isPaused,
      selectedIdx,
      initialBoard,
      board,
      solution,
      notes,
      notesMode,
      wrongCells,
      mistakes,
      maxMistakes,
      checkWin,
      triggerCompletionFlash,
    ]
  );

  const handleErase = useCallback(() => {
    if (status !== 'playing' || isPaused || selectedIdx === null) return;
    if (initialBoard[selectedIdx] !== 0) return;
    if (board[selectedIdx] === solution[selectedIdx]) return;

    setHistory((prev) => [
      ...prev.slice(-49),
      { board: [...board], notes: notes.map((n) => [...n]) },
    ]);

    const nextBoard = [...board];
    nextBoard[selectedIdx] = 0;
    const nextWrong = new Set(wrongCells);
    nextWrong.delete(selectedIdx);
    const nextNotes = notes.map((n) => [...n]);
    nextNotes[selectedIdx] = [];

    setBoard(nextBoard);
    setWrongCells(nextWrong);
    setNotes(nextNotes);
  }, [status, isPaused, selectedIdx, initialBoard, board, solution, notes, wrongCells]);

  const handleUndo = useCallback(() => {
    if (status !== 'playing' || isPaused || history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setBoard(last.board);
    setNotes(last.notes);

    const nextWrong = new Set<number>();
    for (let i = 0; i < 81; i++) {
      if (last.board[i] !== 0 && last.board[i] !== solution[i]) {
        nextWrong.add(i);
      }
    }
    setWrongCells(nextWrong);
  }, [status, isPaused, history, solution]);

  const handleHint = useCallback(() => {
    if (status !== 'playing' || isPaused || hintsLeft <= 0) return;

    let targetIdx = selectedIdx;
    if (
      targetIdx === null ||
      (board[targetIdx] === solution[targetIdx] && board[targetIdx] !== 0)
    ) {
      targetIdx = board.findIndex((v, i) => v !== solution[i]);
    }
    if (targetIdx === -1 || targetIdx === null) return;

    setHistory((prev) => [
      ...prev.slice(-49),
      { board: [...board], notes: notes.map((n) => [...n]) },
    ]);

    const ans = solution[targetIdx];
    const nextBoard = [...board];
    nextBoard[targetIdx] = ans;
    const nextWrong = new Set(wrongCells);
    nextWrong.delete(targetIdx);
    const cleanedNotes = clearRelatedNotes(notes, targetIdx, ans);

    setSelectedIdx(targetIdx);
    setBoard(nextBoard);
    setWrongCells(nextWrong);
    setNotes(cleanedNotes);
    setHintsLeft((h) => h - 1);
    setPopCell(targetIdx);
    setTimeout(() => setPopCell(null), 260);
    triggerCompletionFlash(nextBoard, targetIdx);

    if (checkWin(nextBoard, nextWrong)) {
      setStatus('won');
    }
  }, [
    status,
    isPaused,
    hintsLeft,
    selectedIdx,
    board,
    solution,
    notes,
    wrongCells,
    checkWin,
    triggerCompletionFlash,
  ]);

  useEffect(() => {
    if (status !== 'playing' || isPaused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') {
        handleNumberInput(Number(e.key));
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleErase();
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        setNotesMode((v) => !v);
        return;
      }
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        e.preventDefault();
        setSelectedIdx((cur) => {
          if (cur === null) return 0;
          const r = Math.floor(cur / 9);
          const c = cur % 9;
          if (e.key === 'ArrowUp') return ((r + 8) % 9) * 9 + c;
          if (e.key === 'ArrowDown') return ((r + 1) % 9) * 9 + c;
          if (e.key === 'ArrowLeft') return r * 9 + ((c + 8) % 9);
          return r * 9 + ((c + 1) % 9);
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, isPaused, handleNumberInput, handleErase]);

  // ===== 클리어 결과 화면 =====
  if (status === 'won') {
    const diffLabel = DIFFICULTY_CONFIG[difficulty].label;
    const timeStr = formatTime(seconds);
    const evalRes = evaluateSudokuResult(difficulty, seconds, mistakes);
    return (
      <ResultCard
        result={{
          testTitle: '클래식 스도쿠',
          testSlug: 'sudoku',
          score: seconds,
          customScoreDisplay: `${diffLabel} · ${timeStr}`,
          grade: evalRes.grade,
          percentile: evalRes.percentile,
          comment: `${evalRes.comment} (실수 ${mistakes}/${maxMistakes})`,
          gradeEmoji: evalRes.icon,
          customShareText: `스도쿠 ${diffLabel} 난이도 ${timeStr} 만에 클리어 🧩 상위 ${evalRes.percentile}% 논리 두뇌 인증! 너도 깨볼래? 👉`,
        }}
        onRetry={() => startNewGame(difficulty)}
      />
    );
  }

  const selectedValue = selectedIdx !== null ? board[selectedIdx] : 0;
  const selRow = selectedIdx !== null ? Math.floor(selectedIdx / 9) : -1;
  const selCol = selectedIdx !== null ? selectedIdx % 9 : -1;
  const selBoxR = selRow >= 0 ? Math.floor(selRow / 3) : -1;
  const selBoxC = selCol >= 0 ? Math.floor(selCol / 3) : -1;

  return (
    <div className="max-w-[460px] mx-auto select-none">
      {/* 1. 난이도 알약 탭 + 새 게임 버튼 */}
      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-0.5">
          {(Object.keys(DIFFICULTY_CONFIG) as SudokuDifficulty[]).map((key) => {
            const active = difficulty === key;
            const isHell = key === 'hell';
            return (
              <button
                key={key}
                type="button"
                onClick={() => startNewGame(key)}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? isHell
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-white text-indigo-600 shadow-xs'
                    : isHell
                    ? 'text-rose-600 hover:bg-rose-50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {DIFFICULTY_CONFIG[key].label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => startNewGame(difficulty)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors cursor-pointer"
          title="새 퍼즐 시작"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          새 게임
        </button>
      </div>

      {/* 2. 상태 바: 실수 / 진행률 / 콤보 / 타이머 / 일시정지 */}
      <div className="flex items-center justify-between gap-2 mb-2.5 px-0.5">
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg ${
              difficulty === 'hell' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100'
            }`}
          >
            <span className="text-[11px] font-bold opacity-75">실수</span>
            <span
              className={`text-xs font-black ${
                mistakes >= maxMistakes - 1 ? 'text-rose-600' : 'text-slate-800'
              }`}
            >
              {mistakes}/{maxMistakes}
            </span>
          </div>
          {maxHints === 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold">
              노힌트
            </span>
          )}
          {combo >= 3 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold animate-scale-in">
              {combo} 콤보!
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-400">
            {progressPct}%
          </span>
          <span className="font-mono text-xs sm:text-sm font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">
            {formatTime(seconds)}
          </span>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
            aria-label={isPaused ? '재개' : '일시정지'}
          >
            {isPaused ? (
              <Play className="w-4 h-4 fill-current" />
            ) : (
              <Pause className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* 진행률 바 */}
      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 3. 9x9 스도쿠 보드 (3x3 서브그리드 2px 칼각 구분) */}
      <div className="relative aspect-square w-full bg-slate-800 p-[2.5px] rounded-xl overflow-hidden shadow-md">
        <div className="grid grid-cols-3 grid-rows-3 gap-[2.5px] w-full h-full bg-slate-800">
          {Array.from({ length: 9 }).map((_, boxIndex) => {
            const boxR = Math.floor(boxIndex / 3);
            const boxC = boxIndex % 3;

            return (
              <div
                key={boxIndex}
                className="grid grid-cols-3 grid-rows-3 gap-[1px] bg-slate-200"
              >
                {Array.from({ length: 9 }).map((__, cellInBox) => {
                  const r = boxR * 3 + Math.floor(cellInBox / 3);
                  const c = boxC * 3 + (cellInBox % 3);
                  const idx = r * 9 + c;

                  const val = board[idx];
                  const isFixed = initialBoard[idx] !== 0;
                  const isSelected = selectedIdx === idx;
                  const isWrong = wrongCells.has(idx);
                  const isSameNumber =
                    selectedValue !== 0 && val === selectedValue && !isWrong;
                  const isRelated =
                    selectedIdx !== null &&
                    (r === selRow ||
                      c === selCol ||
                      (boxR === selBoxR && boxC === selBoxC));
                  const isFlashing = flashGroup.has(idx);

                  let bgClass = 'bg-white hover:bg-slate-50';
                  if (isFlashing) {
                    bgClass = 'bg-emerald-100';
                  } else if (isSelected) {
                    bgClass = 'bg-indigo-200 ring-2 ring-inset ring-indigo-600 z-[1]';
                  } else if (isWrong) {
                    bgClass = 'bg-rose-50';
                  } else if (isSameNumber) {
                    bgClass = 'bg-indigo-100/90';
                  } else if (isRelated) {
                    bgClass = 'bg-slate-100/85';
                  }

                  const cellNotes = notes[idx];

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`relative flex items-center justify-center w-full h-full ${bgClass} transition-colors duration-100 cursor-pointer ${
                        shakeCell === idx ? 'animate-shake' : ''
                      } ${popCell === idx ? 'animate-tile-reveal' : ''}`}
                    >
                      {val !== 0 ? (
                        <span
                          className={`text-lg sm:text-[22px] leading-none font-extrabold ${
                            isWrong
                              ? 'text-rose-600'
                              : isFixed
                              ? 'text-slate-900'
                              : 'text-indigo-600'
                          }`}
                        >
                          {val}
                        </span>
                      ) : cellNotes.length > 0 ? (
                        <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-[2px]">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
                            const hasNote = cellNotes.includes(n);
                            const highlightNote =
                              hasNote && selectedValue !== 0 && selectedValue === n;
                            return (
                              <span
                                key={n}
                                className={`flex items-center justify-center text-[8px] sm:text-[10px] leading-none font-bold rounded-[2px] ${
                                  highlightNote
                                    ? 'text-indigo-700 bg-indigo-200/80 font-black'
                                    : 'text-slate-500'
                                }`}
                              >
                                {hasNote ? n : ''}
                              </span>
                            );
                          })}
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* 일시정지 오버레이 */}
        {isPaused && status === 'playing' && (
          <div className="absolute inset-0 bg-slate-900/92 backdrop-blur-xs flex flex-col items-center justify-center text-white z-10">
            <p className="text-lg font-extrabold mb-1">일시정지 중</p>
            <p className="text-xs text-slate-400 mb-4">
              {DIFFICULTY_CONFIG[difficulty].label} · {formatTime(seconds)}
            </p>
            <button
              type="button"
              onClick={() => setIsPaused(false)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 font-bold text-sm cursor-pointer shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              계속하기
            </button>
          </div>
        )}

        {/* 게임 오버 오버레이 */}
        {status === 'failed' && (
          <div className="absolute inset-0 bg-slate-900/92 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6 text-center z-20 animate-scale-in">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-3">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold mb-1">
              실수 {maxMistakes}회 초과!
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mb-5">
              아쉽지만 이번 판은 여기까지예요. 다시 도전해 볼까요?
            </p>
            <button
              type="button"
              onClick={() => startNewGame(difficulty)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 font-bold text-sm cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-4 h-4" />
              새 게임 도전하기
            </button>
          </div>
        )}
      </div>

      {/* 4. 하단 컨트롤 툴바 (4개 버튼) */}
      <div className="grid grid-cols-4 gap-2 my-3.5">
        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0}
          className="flex flex-col items-center justify-center py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-colors cursor-pointer"
        >
          <Undo2 className="w-4 h-4 mb-1" />
          <span className="text-[11px] font-bold">실행 취소</span>
        </button>

        <button
          type="button"
          onClick={handleErase}
          className="flex flex-col items-center justify-center py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
        >
          <Eraser className="w-4 h-4 mb-1" />
          <span className="text-[11px] font-bold">지우개</span>
        </button>

        <button
          type="button"
          onClick={() => setNotesMode((v) => !v)}
          className={`relative flex flex-col items-center justify-center py-2.5 rounded-xl transition-colors cursor-pointer ${
            notesMode
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <span
            className={`absolute top-1.5 right-1.5 px-1.5 py-[1px] rounded-full text-[9px] font-black ${
              notesMode
                ? 'bg-white text-indigo-600'
                : 'bg-slate-300/80 text-slate-600'
            }`}
          >
            {notesMode ? 'ON' : 'OFF'}
          </span>
          <Pencil className="w-4 h-4 mb-1" />
          <span className="text-[11px] font-bold">메모</span>
        </button>

        <button
          type="button"
          onClick={handleHint}
          disabled={hintsLeft <= 0}
          className="relative flex flex-col items-center justify-center py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-colors cursor-pointer"
        >
          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black flex items-center justify-center">
            {hintsLeft}
          </span>
          <Lightbulb className="w-4 h-4 mb-1 text-amber-500" />
          <span className="text-[11px] font-bold">힌트</span>
        </button>
      </div>

      {/* 5. 하단 숫자 패드 (1~9) */}
      <div className="grid grid-cols-9 gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const left = remainingCounts[num];
          const done = left <= 0;
          const isSameSelected = selectedValue === num;
          return (
            <button
              key={num}
              type="button"
              disabled={done}
              onClick={() => handleNumberInput(num)}
              className={`flex flex-col items-center justify-center py-2 sm:py-2.5 rounded-xl border-2 transition-all ${
                done
                  ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-default'
                  : isSameSelected
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm active:scale-95 cursor-pointer'
                  : 'bg-white hover:bg-indigo-50 border-slate-200 border-b-[3px] text-slate-800 active:scale-95 cursor-pointer'
              }`}
            >
              <span className="text-base sm:text-lg font-black leading-none mb-1">
                {num}
              </span>
              {done ? (
                <Check className="w-3 h-3 text-emerald-500" />
              ) : (
                <span
                  className={`text-[9px] font-bold ${
                    isSameSelected ? 'text-indigo-100' : 'text-slate-400'
                  }`}
                >
                  {left}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="hidden sm:block text-center text-[11px] text-slate-400 mt-3">
        단축키: 방향키 이동 · 숫자 1~9 입력 · Backspace 지우기 · N 메모 전환
      </p>
    </div>
  );
}
