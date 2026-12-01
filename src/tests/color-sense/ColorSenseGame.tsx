'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Eye,
  Clock,
  Trophy,
  Copy,
  RotateCcw,
  Play,
  AlertTriangle,
  Check,
  Sparkles,
} from 'lucide-react';
import TestIcon from '@/components/TestIcon';

const TOTAL_SECONDS = 30;
const PENALTY_SECONDS = 2;
const BEST_STORAGE_KEY = 'brainpick_color_sense_best';

interface BestRecord {
  stage: number;
  score: number;
}

interface RoundPuzzle {
  gridSize: number;
  baseColor: string;
  targetColor: string;
  targetIndex: number;
}

function getGridSizeForStage(stage: number): number {
  if (stage <= 1) return 2;
  if (stage <= 2) return 3;
  if (stage <= 4) return 4;
  if (stage <= 6) return 5;
  if (stage <= 9) return 6;
  if (stage <= 13) return 7;
  return 8;
}

function generateRoundPuzzle(stage: number): RoundPuzzle {
  const gridSize = getGridSizeForStage(stage);
  const totalTiles = gridSize * gridSize;
  const targetIndex = Math.floor(Math.random() * totalTiles);

  const hue = Math.floor(Math.random() * 360);
  const sat = 52 + Math.floor(Math.random() * 32); // 52~83%
  const light = 40 + Math.floor(Math.random() * 24); // 40~63%

  // 스테이지가 오를수록 명도·채도 차이를 부드럽게 축소
  const deltaL = Math.max(2.0, 20 * Math.pow(0.92, stage - 1));
  const deltaS = deltaL * 0.45;

  const signL =
    light + deltaL > 84 ? -1 : light - deltaL < 20 ? 1 : Math.random() < 0.5 ? 1 : -1;
  const signS = sat + deltaS > 94 ? -1 : 1;

  const targetL = Math.max(18, Math.min(86, light + signL * deltaL));
  const targetS = Math.max(30, Math.min(96, sat + signS * deltaS));

  return {
    gridSize,
    baseColor: `hsl(${hue}, ${sat}%, ${light}%)`,
    targetColor: `hsl(${hue}, ${targetS.toFixed(1)}%, ${targetL.toFixed(1)}%)`,
    targetIndex,
  };
}

function evaluateColorGrade(stage: number) {
  if (stage >= 35) {
    return {
      title: '상위 0.1% 인간 스포이드',
      percentile: 1,
      icon: 'eye',
      comment: '미세한 RGB 1단위 차이까지 잡아내는 경이로운 시각 세포의 소유자!',
    };
  }
  if (stage >= 25) {
    return {
      title: '디자이너급 절대 색감',
      percentile: 8,
      icon: 'sparkles',
      comment: '현업 디자이너·일러스트레이터 부럽지 않은 예리한 색채 감각이에요!',
    };
  }
  if (stage >= 15) {
    return {
      title: '일반인 평균',
      percentile: 45,
      icon: 'target',
      comment: '무난하고 균형 잡힌 색감! 조금만 집중하면 25단계도 거뜬해요.',
    };
  }
  return {
    title: '모니터 밝기 확인 요망',
    percentile: 82,
    icon: 'alert',
    comment: '혹시 야간 모드나 블루라이트 필터가 켜져 있진 않나요? 밝기를 높이고 재도전!',
  };
}

const DEFAULT_PUZZLE: RoundPuzzle = {
  gridSize: 2,
  baseColor: 'hsl(220, 65%, 52%)',
  targetColor: 'hsl(220, 72%, 68%)',
  targetIndex: 0,
};

export default function ColorSenseGame() {
  const [status, setStatus] = useState<'idle' | 'playing' | 'finished'>('idle');
  const [stage, setStage] = useState(1);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(TOTAL_SECONDS * 1000);
  const [puzzle, setPuzzle] = useState<RoundPuzzle>(DEFAULT_PUZZLE);
  const [bestRecord, setBestRecord] = useState<BestRecord>({ stage: 0, score: 0 });
  const [isNewBest, setIsNewBest] = useState(false);

  const [shakeGrid, setShakeGrid] = useState(false);
  const [penaltyFlash, setPenaltyFlash] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const timeLeftRef = useRef<number>(TOTAL_SECONDS * 1000);
  const stageRef = useRef(1);
  const scoreRef = useRef(0);
  const bestRef = useRef<BestRecord>({ stage: 0, score: 0 });
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const penaltyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  };

  // 최고 기록 로드
  useEffect(() => {
    const loadTimer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(BEST_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as BestRecord;
          if (typeof parsed.stage === 'number' && typeof parsed.score === 'number') {
            bestRef.current = parsed;
            setBestRecord(parsed);
          }
        }
      } catch {
        // ignore
      }
    }, 0);

    return () => {
      clearTimeout(loadTimer);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      if (penaltyTimerRef.current) clearTimeout(penaltyTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const finishGame = useCallback(() => {
    setStatus('finished');
    setTimeLeftMs(0);

    const finalStage = stageRef.current;
    const finalScore = scoreRef.current;
    const prevBest = bestRef.current;

    if (
      finalStage > prevBest.stage ||
      (finalStage === prevBest.stage && finalScore > prevBest.score)
    ) {
      const nextBest = { stage: finalStage, score: finalScore };
      bestRef.current = nextBest;
      setBestRecord(nextBest);
      setIsNewBest(true);
      try {
        localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(nextBest));
      } catch {
        // ignore
      }
    }
  }, []);

  // 30초 카운트다운 타이머
  useEffect(() => {
    if (status !== 'playing') return;

    let lastTick = performance.now();
    const intervalId = setInterval(() => {
      const now = performance.now();
      const dt = now - lastTick;
      lastTick = now;

      const remaining = timeLeftRef.current - dt;
      timeLeftRef.current = remaining;

      if (remaining <= 0) {
        clearInterval(intervalId);
        finishGame();
      } else {
        setTimeLeftMs(remaining);
      }
    }, 50);

    return () => clearInterval(intervalId);
  }, [status, finishGame]);

  const startGame = () => {
    stageRef.current = 1;
    scoreRef.current = 0;
    timeLeftRef.current = TOTAL_SECONDS * 1000;

    setStage(1);
    setScore(0);
    setMistakes(0);
    setTimeLeftMs(TOTAL_SECONDS * 1000);
    setPuzzle(generateRoundPuzzle(1));
    setIsNewBest(false);
    setShakeGrid(false);
    setPenaltyFlash(false);
    setCopied(false);
    setStatus('playing');
  };

  const handleTileClick = (idx: number) => {
    if (status !== 'playing') return;

    if (idx === puzzle.targetIndex) {
      const nextStage = stageRef.current + 1;
      const gained = 100 + stageRef.current * 15;
      const nextScore = scoreRef.current + gained;

      stageRef.current = nextStage;
      scoreRef.current = nextScore;

      setStage(nextStage);
      setScore(nextScore);
      setPuzzle(generateRoundPuzzle(nextStage));
      return;
    }

    // 오답 패널티 (-2초)
    setMistakes((m) => m + 1);
    const remaining = timeLeftRef.current - PENALTY_SECONDS * 1000;
    timeLeftRef.current = remaining;

    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShakeGrid(true);
    shakeTimerRef.current = setTimeout(() => setShakeGrid(false), 320);

    if (penaltyTimerRef.current) clearTimeout(penaltyTimerRef.current);
    setPenaltyFlash(true);
    penaltyTimerRef.current = setTimeout(() => setPenaltyFlash(false), 650);

    if (remaining <= 0) {
      finishGame();
    } else {
      setTimeLeftMs(remaining);
    }
  };

  const handleCopyResult = async () => {
    const grade = evaluateColorGrade(stage);
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = `브레인픽 절대 색감 테스트 ${stage}단계 (${score.toLocaleString()}점) 달성! 등급: '${grade.title}' (상위 ${grade.percentile}%) 🎨 내 눈은 몇 단계까지 볼까? 👉 ${url}`;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    showToast('결과가 복사되었어요! 친구에게 공유해보세요');
    setTimeout(() => setCopied(false), 2400);
  };

  // ===== 1. 시작 화면 =====
  if (status === 'idle') {
    return (
      <div className="max-w-md mx-auto py-6 text-center animate-fade-in-up">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-rose-500 via-amber-500 to-emerald-500 text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-amber-200 animate-float">
          <Eye className="w-10 h-10" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-3 tracking-tight">
          당신은 상위 0.1% 인간 스포이드?
        </h2>
        <p className="text-slate-500 text-sm sm:text-base mb-6 leading-relaxed">
          30초 동안 수많은 타일 중 <strong>혼자만 색이 다른 1칸</strong>을 찾으세요!
          <br />
          스테이지가 오를수록 격자는 최대 8×8로 커지고 색상 차이는 미세해집니다.
        </p>

        <div className="grid grid-cols-3 gap-2 mb-7 text-left">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-indigo-600 font-black text-xs mb-0.5">제한 시간</div>
            <div className="text-xs font-bold text-slate-700">총 30초 승부</div>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-rose-600 font-black text-xs mb-0.5">오답 패널티</div>
            <div className="text-xs font-bold text-slate-700">남은 시간 -2초</div>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="text-amber-600 font-black text-xs mb-0.5">최고 기록</div>
            <div className="text-xs font-bold text-slate-700">
              {bestRecord.stage > 0 ? `${bestRecord.stage}단계` : '도전 전'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="px-9 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl font-extrabold text-base hover:opacity-95 active:scale-[0.98] transition-all shadow-lg shadow-indigo-200 inline-flex items-center gap-2 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          테스트 시작하기
        </button>
      </div>
    );
  }

  // ===== 2. 결과 화면 =====
  if (status === 'finished') {
    const grade = evaluateColorGrade(stage);
    const cleared = Math.max(0, stage - 1);
    const totalClicks = cleared + mistakes;
    const accuracy =
      totalClicks > 0 ? Math.round((cleared / totalClicks) * 100) : 0;

    return (
      <div className="max-w-md mx-auto py-3 animate-scale-in">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 text-center">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
            <TestIcon name={grade.icon} className="w-10 h-10" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold mb-2">
            도달 스테이지 {stage}단계 · 상위 {grade.percentile}%
          </div>

          <h2 className="text-2xl font-black text-slate-800 mb-1.5 tracking-tight">
            {grade.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-5">
            {grade.comment}
          </p>

          {isNewBest && (
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold mb-4">
              <Trophy className="w-3.5 h-3.5" />
              최고 기록 경신!
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 mb-6">
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70">
              <div className="text-[10px] font-bold text-slate-400">점수</div>
              <div className="text-base sm:text-lg font-black text-slate-800 tabular-nums">
                {score.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70">
              <div className="text-[10px] font-bold text-slate-400">정확도</div>
              <div className="text-base sm:text-lg font-black text-slate-800 tabular-nums">
                {accuracy}%
              </div>
            </div>
            <div className="bg-amber-50 rounded-2xl p-3 border border-amber-200/80">
              <div className="text-[10px] font-bold text-amber-700">최고 기록</div>
              <div className="text-base sm:text-lg font-black text-amber-900 tabular-nums">
                {bestRecord.stage}단계
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleCopyResult}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-200 active:scale-[0.98] transition-all cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              {copied ? '복사 완료!' : '결과 복사하기'}
            </button>
            <button
              type="button"
              onClick={startGame}
              className="w-full py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              다시 도전하기
            </button>
          </div>
        </div>

        {toastMsg && (
          <div className="fixed bottom-6 left-1/2 z-50 animate-toast pointer-events-none">
            <div className="bg-slate-900/90 backdrop-blur-sm text-white px-5 py-2.5 rounded-full shadow-lg text-xs sm:text-sm font-bold whitespace-nowrap">
              {toastMsg}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===== 3. 플레이 화면 =====
  const timeSecondsText = (timeLeftMs / 1000).toFixed(1);
  const timePct = Math.max(
    0,
    Math.min(100, (timeLeftMs / (TOTAL_SECONDS * 1000)) * 100)
  );
  const isLowTime = timeLeftMs <= 7000;
  const gapClass = puzzle.gridSize >= 7 ? 'gap-1 sm:gap-1.5' : 'gap-1.5 sm:gap-2';
  const radiusClass =
    puzzle.gridSize >= 7 ? 'rounded-lg sm:rounded-xl' : 'rounded-xl sm:rounded-2xl';

  return (
    <div className="max-w-md w-full mx-auto select-none">
      {/* 상단 상태 바 */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-black">
            {stage}단계 ({puzzle.gridSize}×{puzzle.gridSize})
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold tabular-nums">
            {score.toLocaleString()}점
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {penaltyFlash && (
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-black animate-scale-in">
              <AlertTriangle className="w-3 h-3" />
              -2초!
            </span>
          )}
          <div
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl font-mono text-sm font-black tabular-nums ${
              isLowTime
                ? 'bg-rose-100 text-rose-600 animate-pulse'
                : 'bg-slate-900 text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {timeSecondsText}s
          </div>
        </div>
      </div>

      {/* 제한 시간 게이지 바 */}
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3.5">
        <div
          className={`h-full transition-all duration-75 ${
            isLowTime
              ? 'bg-rose-500'
              : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'
          }`}
          style={{ width: `${timePct}%` }}
        />
      </div>

      {/* 정사각형 반응형 그리드 (모바일에서도 오터치 없도록 화면 폭에 맞춤) */}
      <div
        className={`w-full max-w-md mx-auto aspect-square grid ${gapClass} p-2 sm:p-2.5 bg-slate-100 rounded-2xl border border-slate-200/80 ${
          shakeGrid ? 'animate-shake' : ''
        }`}
        style={{
          gridTemplateColumns: `repeat(${puzzle.gridSize}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: puzzle.gridSize * puzzle.gridSize }).map((_, idx) => {
          const isTarget = idx === puzzle.targetIndex;
          return (
            <button
              key={`${stage}-${idx}`}
              type="button"
              onClick={() => handleTileClick(idx)}
              aria-label={`색상 타일 ${idx + 1}`}
              className={`w-full h-full ${radiusClass} shadow-2xs transition-transform duration-100 active:scale-95 cursor-pointer touch-manipulation`}
              style={{
                backgroundColor: isTarget ? puzzle.targetColor : puzzle.baseColor,
              }}
            />
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 font-semibold px-1">
        <span>다른 색 타일 1개를 빠르게 터치하세요</span>
        <span className="inline-flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          오답 시 -2초 패널티
        </span>
      </div>
    </div>
  );
}
