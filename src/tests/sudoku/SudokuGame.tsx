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
  };
  const basePercentile: Record<SudokuDifficulty, number> = {
    easy: 35,
    normal: 20,
    hard: 10,
    expert: 4,
  };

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
    setHintsLeft(3);
    setSeconds(0);
    setIsPaused(false);
    setStatus('playing');
  }, []);

  // 첫 마운트 시 퍼즐 생성
  useEffect(() => {
    startNewGame('easy');
  }, [startNewGame]);

  // 경과 타이머
  useEffect(() => {
    if (status !== 'playing' || isPaused) return;
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [status, isPaused]);

  // 숫자별 남은 개수 계산 (정답 기준 9개 - 현재 올바르게 채워진 개수)
  const remainingCounts = useMemo(() => {
    const counts = new Array(10).fill(9);
    for (let i = 0; i < 81; i++) {
      const val = board[i];
      if (val >= 1 && val <= 9 && !wrongCells.has(i)) {
        counts[val] = Math.max(0, counts[val] - 1);
      }
    }
    return counts;
  }, [board, wrongCells]);

  // 클리어 체크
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

  // 같은 행/열/3x3 박스의 관련 메모 자동 제거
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

  // 숫자 입력 처리
  const handleNumberInput = useCallback(
    (num: number) => {
      if (status !== 'playing' || isPaused || selectedIdx === null) return;
      if (initialBoard[selectedIdx] !== 0) return; // 초기 고정 칸 수정 불가
      if (board[selectedIdx] === solution[selectedIdx]) return; // 이미 정답 맞힌 칸 보호

      // 히스토리 저장
      setHistory((prev) => [
        ...prev.slice(-49),
        {
          board: [...board],
          notes: notes.map((n) => [...n]),
        },
      ]);

      if (notesMode) {
        // 메모 모드 토글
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

      // 일반 입력 모드
      const nextBoard = [...board];
      nextBoard[selectedIdx] = num;
      const nextWrong = new Set(wrongCells);

      if (num === solution[selectedIdx]) {
        nextWrong.delete(selectedIdx);
        const cleanedNotes = clearRelatedNotes(notes, selectedIdx, num);
        setBoard(nextBoard);
        setWrongCells(nextWrong);
        setNotes(cleanedNotes);

        if (checkWin(nextBoard, nextWrong)) {
          setStatus('won');
        }
      } else {
        nextWrong.add(selectedIdx);
        setBoard(nextBoard);
        setWrongCells(nextWrong);
        const nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);
        if (nextMistakes >= 3) {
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
      checkWin,
    ]
  );

  // 지우개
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

  // 실행 취소 (Undo)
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

  // 힌트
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
  ]);

  // PC 키보드 지원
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
          comment: `${evalRes.comment} (실수 ${mistakes}/3)`,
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
      {/* 상단 상태 바 */}
      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
        <select
          value={difficulty}
          onChange={(e) => startNewGame(e.target.value as SudokuDifficulty)}
          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs sm:text-sm font-bold text-slate-700 outline-none cursor-pointer border border-slate-200"
          aria-label="난이도 선택"
        >
          {(Object.keys(DIFFICULTY_CONFIG) as SudokuDifficulty[]).map((key) => (
            <option key={key} value={key}>
              난이도: {DIFFICULTY_CONFIG[key].label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-3 text-xs sm:text-sm font-bold">
          <span
            className={`${
              mistakes >= 2 ? 'text-rose-600' : 'text-slate-600'
            }`}
          >
            실수 {mistakes}/3
          </span>
          <span className="font-mono text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
            {formatTime(seconds)}
          </span>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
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

      {/* 9x9 스도쿠 보드 */}
      <div className="relative aspect-square w-full bg-slate-800 p-[2px] rounded-xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-9 grid-rows-9 w-full h-full bg-slate-300">
          {board.map((val, idx) => {
            const r = Math.floor(idx / 9);
            const c = idx % 9;
            const boxR = Math.floor(r / 3);
            const boxC = Math.floor(c / 3);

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

            let bgClass = 'bg-white hover:bg-slate-50';
            if (isSelected) bgClass = 'bg-indigo-200/90';
            else if (isSameNumber) bgClass = 'bg-indigo-100';
            else if (isRelated) bgClass = 'bg-slate-100';

            // 3x3 굵은 경계선
            const borderRight =
              c === 2 || c === 5
                ? 'border-r-2 border-r-slate-800'
                : c === 8
                ? ''
                : 'border-r border-r-slate-200';
            const borderBottom =
              r === 2 || r === 5
                ? 'border-b-2 border-b-slate-800'
                : r === 8
                ? ''
                : 'border-b border-b-slate-200';

            const cellNotes = notes[idx];

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`relative flex items-center justify-center w-full h-full ${bgClass} ${borderRight} ${borderBottom} transition-colors cursor-pointer`}
              >
                {val !== 0 ? (
                  <span
                    className={`text-base sm:text-xl font-extrabold ${
                      isWrong
                        ? 'text-rose-500'
                        : isFixed
                        ? 'text-slate-900'
                        : 'text-indigo-600'
                    }`}
                  >
                    {val}
                  </span>
                ) : cellNotes.length > 0 ? (
                  <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-[1px]">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <span
                        key={n}
                        className="flex items-center justify-center text-[8px] sm:text-[10px] leading-none font-semibold text-slate-500"
                      >
                        {cellNotes.includes(n) ? n : ''}
                      </span>
                    ))}
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* 일시정지 오버레이 */}
        {isPaused && status === 'playing' && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xs flex flex-col items-center justify-center text-white z-10">
            <p className="text-lg font-extrabold mb-3">일시정지 중</p>
            <button
              type="button"
              onClick={() => setIsPaused(false)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 font-bold text-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              계속하기
            </button>
          </div>
        )}

        {/* 게임 오버 (실수 3회) 오버레이 */}
        {status === 'failed' && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6 text-center z-20 animate-scale-in">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-3">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold mb-1">게임 오버!</h3>
            <p className="text-xs sm:text-sm text-slate-300 mb-5">
              실수 3회를 모두 사용했어요. 다시 도전해 보세요!
            </p>
            <button
              type="button"
              onClick={() => startNewGame(difficulty)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 font-bold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              새 게임 도전하기
            </button>
          </div>
        )}
      </div>

      {/* 하단 컨트롤 툴바 (4개 버튼) */}
      <div className="grid grid-cols-4 gap-2 my-4">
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
          <Pencil className="w-4 h-4 mb-1" />
          <span className="text-[11px] font-bold">
            메모 {notesMode ? 'ON' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleHint}
          disabled={hintsLeft <= 0}
          className="relative flex flex-col items-center justify-center py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-colors cursor-pointer"
        >
          <Lightbulb className="w-4 h-4 mb-1 text-amber-500" />
          <span className="text-[11px] font-bold">힌트 ({hintsLeft})</span>
        </button>
      </div>

      {/* 하단 숫자 패드 (1~9) + 남은 입력 개수 */}
      <div className="grid grid-cols-9 gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const left = remainingCounts[num];
          const done = left <= 0;
          return (
            <button
              key={num}
              type="button"
              disabled={done}
              onClick={() => handleNumberInput(num)}
              className={`flex flex-col items-center justify-center py-2 sm:py-2.5 rounded-xl border transition-all ${
                done
                  ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-default'
                  : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-800 active:scale-95 shadow-2xs cursor-pointer'
              }`}
            >
              <span className="text-base sm:text-lg font-extrabold leading-none mb-0.5">
                {num}
              </span>
              <span className="text-[9px] font-semibold text-slate-400">
                {done ? '완료' : left}
              </span>
            </button>
          );
        })}
      </div>

      <p className="hidden sm:block text-center text-[11px] text-slate-400 mt-3">
        단축키: 방향키 이동 · 숫자 1~9 입력 · Backspace 지우기 · N 메모 모드 전환
      </p>
    </div>
  );
}
