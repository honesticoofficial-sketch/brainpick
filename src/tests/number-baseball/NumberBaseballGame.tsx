'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Calendar,
  Infinity as InfinityIcon,
  HelpCircle,
  Clock,
  Check,
  X,
  Delete,
  CornerDownLeft,
  RotateCcw,
  Share2,
  AlertCircle,
  Award,
  Eraser,
} from 'lucide-react';
import {
  type BaseballMode,
  type BaseballDifficulty,
  type MemoState,
  type AttemptRecord,
  type DailySaveMap,
  DIFFICULTY_ORDER,
  DIFFICULTY_CONFIG,
  getLocalDateKey,
  generateDailySecret,
  generateRandomSecret,
  evaluateGuess,
  getBrainRank,
  formatDuration,
  getDailyRecordKey,
  loadDailySaves,
  saveDailyRecord,
  buildBaseballShareText,
} from './baseballEngine';
import { ProBaseballSVG, ProBatAndBallSVG } from './BaseballArtwork';

const KEYPAD_ROW_1 = ['1', '2', '3', '4', '5'] as const;
const KEYPAD_ROW_2 = ['6', '7', '8', '9', '0'] as const;
const KEYPAD_ROW_HEX = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

function createInitialMemo(symbols: readonly string[]): Record<string, MemoState> {
  const map: Record<string, MemoState> = {};
  for (const s of symbols) map[s] = 'default';
  return map;
}

function nextMemoState(prev: MemoState): MemoState {
  if (prev === 'default') return 'excluded';
  if (prev === 'excluded') return 'candidate';
  return 'default';
}

export default function NumberBaseballGame() {
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [mode, setMode] = useState<BaseballMode>('daily');
  const [difficulty, setDifficulty] = useState<BaseballDifficulty>('3');
  const [secret, setSecret] = useState<string>('');

  const [currentInput, setCurrentInput] = useState<string[]>([]);
  const [history, setHistory] = useState<AttemptRecord[]>([]);
  const [memoMap, setMemoMap] = useState<Record<string, MemoState>>(() =>
    createInitialMemo(DIFFICULTY_CONFIG['3'].symbols)
  );
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);

  const [dailySaves, setDailySaves] = useState<DailySaveMap>({});
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [shakeInput, setShakeInput] = useState(false);
  const [boardFlash, setBoardFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const historyScrollRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dateKeyRef = useRef<string | null>(null);

  const cfg = DIFFICULTY_CONFIG[difficulty];
  const digits = cfg.digits;
  const maxAttempts = cfg.maxAttempts;
  const symbols = cfg.symbols;

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  const triggerShake = useCallback(() => {
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShakeInput(true);
    shakeTimerRef.current = setTimeout(() => {
      setShakeInput(false);
    }, 380);
  }, []);

  const triggerFlash = useCallback(() => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setBoardFlash(true);
    flashTimerRef.current = setTimeout(() => {
      setBoardFlash(false);
    }, 280);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, []);

  const startRound = useCallback(
    (
      targetMode: BaseballMode,
      targetDifficulty: BaseballDifficulty,
      targetDateKey: string,
      savesSnapshot: DailySaveMap,
      options: { forceFresh?: boolean; openModalIfSaved?: boolean } = {}
    ) => {
      const { forceFresh = false, openModalIfSaved = false } = options;
      const targetCfg = DIFFICULTY_CONFIG[targetDifficulty];

      setCurrentInput([]);
      setMemoMap(createInitialMemo(targetCfg.symbols));
      setShakeInput(false);
      setBoardFlash(false);

      if (targetMode === 'daily') {
        const recordKey = getDailyRecordKey(targetDateKey, targetDifficulty);
        const saved = savesSnapshot[recordKey];
        if (saved && !forceFresh) {
          setSecret(saved.secret);
          setHistory(saved.history);
          setElapsedSeconds(saved.elapsedSeconds);
          setTimerStarted(false);
          setStatus(saved.won ? 'won' : 'lost');
          setShowResultModal(openModalIfSaved);
          return;
        }
        setSecret(generateDailySecret(targetDateKey, targetDifficulty));
      } else {
        setSecret(generateRandomSecret(targetDifficulty));
      }

      setHistory([]);
      setElapsedSeconds(0);
      setTimerStarted(false);
      setStatus('playing');
      setShowResultModal(false);
    },
    []
  );

  useEffect(() => {
    const today = getLocalDateKey();
    const saves = loadDailySaves();
    dateKeyRef.current = today;

    const initTimer = setTimeout(() => {
      setDateKey(today);
      setDailySaves(saves);
      startRound('daily', '3', today, saves);
    }, 0);

    const checkRollover = () => {
      const nextDay = getLocalDateKey();
      if (dateKeyRef.current && dateKeyRef.current !== nextDay) {
        dateKeyRef.current = nextDay;
        const freshSaves = loadDailySaves();
        setDateKey(nextDay);
        setDailySaves(freshSaves);
      }
    };

    const intervalId = setInterval(checkRollover, 30_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkRollover();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearTimeout(initTimer);
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [startRound]);

  useEffect(() => {
    if (status !== 'playing' || !timerStarted) return;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [status, timerStarted]);

  useEffect(() => {
    const el = historyScrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [history.length]);

  const handleModeChange = (nextMode: BaseballMode) => {
    if (!dateKey || nextMode === mode) return;
    setMode(nextMode);
    startRound(nextMode, difficulty, dateKey, dailySaves);
  };

  const handleDifficultyChange = (nextDiff: BaseballDifficulty) => {
    if (!dateKey || nextDiff === difficulty) return;
    setDifficulty(nextDiff);
    startRound(mode, nextDiff, dateKey, dailySaves);
  };

  const handleSymbolPress = useCallback(
    (sym: string) => {
      if (status !== 'playing' || !secret) return;
      if (!timerStarted) setTimerStarted(true);

      setCurrentInput((prev) => {
        if (prev.length >= digits) return prev;
        if (prev.includes(sym)) return prev;
        return [...prev, sym];
      });
    },
    [status, secret, timerStarted, digits]
  );

  const handleBackspace = useCallback(() => {
    if (status !== 'playing') return;
    setCurrentInput((prev) => (prev.length === 0 ? prev : prev.slice(0, -1)));
  }, [status]);

  const handleSubmit = useCallback(() => {
    if (status !== 'playing' || !secret || !dateKey) return;
    if (currentInput.length < digits) {
      triggerShake();
      showToast(`${digits}자리 암호를 모두 입력해주세요`);
      return;
    }

    const guessStr = currentInput.join('');
    if (history.some((h) => h.guess === guessStr)) {
      triggerShake();
      showToast('이미 입력한 조합이에요');
      return;
    }

    const result = evaluateGuess(guessStr, secret);
    const nextRound = history.length + 1;
    const nextRecord: AttemptRecord = {
      round: nextRound,
      guess: guessStr,
      strikes: result.strikes,
      balls: result.balls,
      isOut: result.isOut,
    };
    const nextHistory = [...history, nextRecord];
    setHistory(nextHistory);
    setCurrentInput([]);
    triggerFlash();

    const isWin = result.strikes === digits;
    const isLoss = !isWin && nextHistory.length >= maxAttempts;

    if (isWin || isLoss) {
      const finalStatus = isWin ? 'won' : 'lost';
      setStatus(finalStatus);
      setTimerStarted(false);

      if (mode === 'daily') {
        const recordKey = getDailyRecordKey(dateKey, difficulty);
        if (!dailySaves[recordKey]) {
          const entry = {
            dateKey,
            difficulty,
            won: isWin,
            attemptsCount: nextHistory.length,
            elapsedSeconds,
            secret,
            history: nextHistory,
          };
          saveDailyRecord(entry);
          setDailySaves((prev) => ({ ...prev, [recordKey]: entry }));
        }
      }

      setTimeout(() => {
        setShowResultModal(true);
      }, 260);
    }
  }, [
    status,
    secret,
    dateKey,
    currentInput,
    digits,
    history,
    maxAttempts,
    mode,
    difficulty,
    dailySaves,
    elapsedSeconds,
    triggerShake,
    triggerFlash,
    showToast,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showRulesModal || showResultModal) {
        if (e.key === 'Escape') {
          setShowRulesModal(false);
          setShowResultModal(false);
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const upper = e.key.toUpperCase();
      if (/^[0-9]$/.test(upper)) {
        e.preventDefault();
        handleSymbolPress(upper);
      } else if (cfg.isHex && /^[A-F]$/.test(upper)) {
        e.preventDefault();
        handleSymbolPress(upper);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showRulesModal,
    showResultModal,
    cfg.isHex,
    handleSymbolPress,
    handleBackspace,
    handleSubmit,
  ]);

  const handleToggleMemo = (sym: string) => {
    setMemoMap((prev) => ({
      ...prev,
      [sym]: nextMemoState(prev[sym] ?? 'default'),
    }));
  };

  const handleResetMemo = () => {
    setMemoMap(createInitialMemo(symbols));
  };

  const handleReplay = () => {
    if (!dateKey) return;
    startRound(mode, difficulty, dateKey, dailySaves, { forceFresh: true });
  };

  const handleShareResult = async () => {
    if (!dateKey) return;
    const url =
      typeof window !== 'undefined'
        ? window.location.href
        : 'https://brainpick-six.vercel.app/test/number-baseball';
    const text = buildBaseballShareText({
      mode,
      difficulty,
      dateKey,
      won: status === 'won',
      elapsedSeconds,
      history,
      url,
    });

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
    showToast('복사되었습니다');
  };

  if (!dateKey || !secret) {
    return (
      <div className="max-w-[460px] mx-auto py-3 space-y-3">
        <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
        <div className="h-36 bg-emerald-900/10 rounded-2xl animate-pulse" />
        <div className="h-44 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="h-36 bg-slate-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const dailySavedRecord =
    mode === 'daily' ? dailySaves[getDailyRecordKey(dateKey, difficulty)] : undefined;
  const remainingAttempts = Math.max(0, maxAttempts - history.length);
  const rankInfo = getBrainRank(history.length, status === 'won', difficulty);
  const latestAttempt = history[history.length - 1] ?? null;

  const calloutText = (() => {
    if (status === 'won') return `HOME RUN! ${history.length}회 만에 암호 해독!`;
    if (status === 'lost') return `GAME OVER · 정답은 ${secret} 입니다`;
    if (!latestAttempt) {
      return cfg.isHex
        ? '해커 모드! 0~9·A~F 중 서로 다른 4자리를 입력하세요'
        : `PLAY BALL! 중복 없는 ${digits}자리 숫자를 입력하세요`;
    }
    if (latestAttempt.isOut) return `${latestAttempt.round}회 OUT! 방금 조합은 모두 제외하세요`;
    const parts: string[] = [];
    if (latestAttempt.strikes > 0) parts.push(`${latestAttempt.strikes} STRIKE`);
    if (latestAttempt.balls > 0) parts.push(`${latestAttempt.balls} BALL`);
    return `${latestAttempt.round}회 판정: ${parts.join(' · ')}`;
  })();

  const isFiveDigits = digits === 5;

  return (
    <div className="max-w-[460px] mx-auto select-none">
      {/* 1. 상단 모드 탭 + 도움말 */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex-1 grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
          <button
            type="button"
            onClick={() => handleModeChange('daily')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              mode === 'daily'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>오늘의 암호</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('infinite')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              mode === 'infinite'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <InfinityIcon className="w-3.5 h-3.5 shrink-0" />
            <span>무한 모드</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowRulesModal(true)}
          className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 border border-slate-200/80 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          aria-label="게임 규칙 안내"
          title="게임 규칙 안내"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* 2. 야구장 잔디 그린 스코어보드 메인 보드 */}
      <div
        className={`relative rounded-2xl bg-gradient-to-br from-[#166534] via-[#15803D] to-[#14532D] text-white p-3 sm:p-3.5 mb-2.5 shadow-md border border-emerald-700/80 overflow-hidden transition-all ${
          shakeInput ? 'animate-shake ring-2 ring-rose-500/80' : ''
        } ${boardFlash ? 'ring-2 ring-amber-300' : ''}`}
      >
        {/* 배경 야구장 파울라인·내야 아크 데코 */}
        <svg
          viewBox="0 0 360 140"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
          aria-hidden="true"
        >
          <path
            d="M 215 140 Q 290 62 365 108"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <circle cx="330" cy="24" r="34" fill="#fef08a" opacity="0.18" />
        </svg>

        {/* 스코어보드 상단 1줄: 4단 난이도 선택 */}
        <div className="relative z-10 grid grid-cols-4 gap-1 bg-black/20 p-1 rounded-xl border border-white/15 mb-2">
          {DIFFICULTY_ORDER.map((diffKey) => {
            const dCfg = DIFFICULTY_CONFIG[diffKey];
            const active = difficulty === diffKey;
            const clearedToday =
              mode === 'daily' && dailySaves[getDailyRecordKey(dateKey, diffKey)]?.won;
            return (
              <button
                key={diffKey}
                type="button"
                onClick={() => handleDifficultyChange(diffKey)}
                className={`inline-flex items-center justify-center gap-0.5 py-1 px-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? dCfg.isHex
                      ? 'bg-amber-300 text-slate-900 shadow-xs font-extrabold'
                      : 'bg-white text-emerald-900 shadow-xs font-extrabold'
                    : 'text-emerald-100/90 hover:text-white'
                }`}
              >
                <span>{dCfg.shortLabel}</span>
                {clearedToday && (
                  <Check
                    className={`w-3 h-3 shrink-0 ${
                      active ? 'text-emerald-700' : 'text-amber-300'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 스코어보드 상단 2줄: 타이머 & 남은 기회 */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-2 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/20 text-emerald-50">
            {cfg.isHex ? '0~9 + A~F (16진수)' : `0~9 중복 없는 ${digits}자리`}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/20 text-white tabular-nums">
              <Clock className="w-3 h-3 text-emerald-200" />
              {formatDuration(elapsedSeconds)}
            </span>
            <span
              className={`px-2 py-0.5 rounded-md tabular-nums font-extrabold ${
                remainingAttempts <= 2 && status === 'playing'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'bg-amber-300 text-slate-900'
              }`}
            >
              기회 {remainingAttempts}/{maxAttempts}
            </span>
          </div>
        </div>

        {/* 스코어보드 중단: 화이트 카드형 입력 슬롯 + BSO 카운트 보드 */}
        <div className="relative z-10 flex items-center justify-between gap-2 bg-white/15 backdrop-blur-xs border border-white/25 rounded-xl p-2 sm:p-2.5">
          {/* 입력 슬롯 */}
          <div className={`flex items-center ${isFiveDigits ? 'gap-1 sm:gap-1.5' : 'gap-1.5 sm:gap-2'}`}>
            {Array.from({ length: digits }).map((_, idx) => {
              const val = status === 'playing' ? currentInput[idx] : secret[idx];
              const isCurrentTarget =
                status === 'playing' && idx === currentInput.length;
              const isRevealedEnd = status !== 'playing';
              const sizeClass = isFiveDigits
                ? 'w-9 h-11 sm:w-11 sm:h-13 text-lg sm:text-2xl'
                : 'w-11 h-13 sm:w-13 sm:h-14 text-2xl sm:text-[26px]';

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (status === 'playing' && val !== undefined) {
                      setCurrentInput((prev) => prev.filter((_, i) => i !== idx));
                    }
                  }}
                  disabled={status !== 'playing' || val === undefined}
                  className={`${sizeClass} rounded-xl flex items-center justify-center font-black tabular-nums transition-all duration-150 ${
                    isRevealedEnd
                      ? status === 'won'
                        ? 'bg-amber-300 text-slate-900 border-2 border-amber-200 shadow-sm'
                        : 'bg-rose-500 text-white border-2 border-rose-300'
                      : val !== undefined
                      ? 'bg-white text-slate-900 border-2 border-white shadow-sm animate-tile-reveal cursor-pointer hover:bg-rose-50'
                      : isCurrentTarget
                      ? 'bg-white/90 text-emerald-700 border-2 border-amber-300 ring-2 ring-amber-200/60'
                      : 'bg-white/25 text-white/60 border border-white/30'
                  }`}
                  aria-label={`${idx + 1}번째 암호 슬롯`}
                >
                  {val ?? (isCurrentTarget ? '_' : '')}
                </button>
              );
            })}
          </div>

          {/* 우측 BSO 카운트 보드 */}
          <div className="flex flex-col gap-1 bg-emerald-950/60 border border-white/15 rounded-lg px-2 py-1.5 shrink-0">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-black text-emerald-300 w-2.5">S</span>
              <div className="flex items-center gap-0.5 sm:gap-1">
                {Array.from({ length: digits }).map((_, i) => {
                  const lit = latestAttempt ? i < latestAttempt.strikes : false;
                  return (
                    <span
                      key={i}
                      className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-colors ${
                        lit ? 'bg-emerald-400' : 'bg-white/20'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-black text-amber-300 w-2.5">B</span>
              <div className="flex items-center gap-0.5 sm:gap-1">
                {Array.from({ length: digits }).map((_, i) => {
                  const lit = latestAttempt ? i < latestAttempt.balls : false;
                  return (
                    <span
                      key={i}
                      className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-colors ${
                        lit ? 'bg-amber-300' : 'bg-white/20'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-black text-rose-200 w-2.5">O</span>
              <div className="flex items-center gap-1">
                <span
                  className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-colors ${
                    latestAttempt?.isOut ? 'bg-rose-400' : 'bg-white/20'
                  }`}
                />
                <span className="text-[9px] font-bold text-emerald-100/80">
                  {latestAttempt?.isOut ? 'OUT' : '-'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 스코어보드 하단: 이닝 트랙 & 실시간 중계 문구 */}
        <div className="relative z-10 mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-white truncate">
            <ProBaseballSVG className="w-4 h-4 shrink-0 drop-shadow-xs" idPrefix="hud-ball" />
            <span className="truncate">{calloutText}</span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0" aria-label="이닝 진행">
            {Array.from({ length: maxAttempts }).map((_, idx) => {
              const rec = history[idx];
              let dotClass = 'bg-white/25';
              if (rec) {
                if (rec.strikes === digits) dotClass = 'bg-amber-300';
                else if (rec.isOut) dotClass = 'bg-slate-300';
                else if (rec.strikes > 0) dotClass = 'bg-emerald-300';
                else dotClass = 'bg-amber-300';
              } else if (idx === history.length && status === 'playing') {
                dotClass = 'bg-white animate-pulse';
              }
              return (
                <span
                  key={idx}
                  className={`w-1.5 h-2.5 rounded-[2px] transition-colors ${dotClass}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* 데일리 완료 기록 배너 */}
      {mode === 'daily' && dailySavedRecord && (
        <div className="mb-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
            <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            오늘의 {cfg.shortLabel} 기록 ({dateKey}):{' '}
            {dailySavedRecord.won
              ? `${dailySavedRecord.attemptsCount}회 성공`
              : '도전 실패'}
          </span>
          {status !== 'playing' && (
            <button
              type="button"
              onClick={() => setShowResultModal(true)}
              className="font-extrabold text-emerald-700 underline underline-offset-2 hover:text-emerald-900 shrink-0 cursor-pointer"
            >
              결과 보기
            </button>
          )}
        </div>
      )}

      {/* 3. 시도 기록 리스트 */}
      <div className="mb-2.5 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="grid grid-cols-[50px_1fr_auto] items-center px-3 py-1.5 bg-slate-50 border-b border-slate-200/70 text-[11px] font-extrabold text-slate-500">
          <span>회차</span>
          <span>입력한 암호</span>
          <span className="text-right">판정 결과</span>
        </div>

        <div
          ref={historyScrollRef}
          className="h-[144px] sm:h-[172px] overflow-y-auto divide-y divide-slate-100 scroll-smooth"
        >
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 text-slate-400">
              <ProBatAndBallSVG className="w-12 h-12 mb-1 drop-shadow-xs" idPrefix="empty-emblem" />
              <p className="text-xs font-bold text-slate-600">
                아래 키패드로 {digits}자리 첫 투구를 던져보세요!
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {maxAttempts}회 안에 비밀 암호를 해독하면 홈런입니다
              </p>
            </div>
          ) : (
            history.map((item) => {
              const isLatest = item.round === history.length;
              return (
                <div
                  key={item.round}
                  className={`grid grid-cols-[50px_1fr_auto] items-center px-3 py-1.5 sm:py-2 transition-colors ${
                    isLatest
                      ? 'bg-indigo-50/55 animate-fade-in-up'
                      : item.round % 2 === 0
                      ? 'bg-slate-50/40'
                      : 'bg-white'
                  }`}
                >
                  <span className="inline-flex items-center justify-center w-9 py-0.5 rounded-md bg-slate-100 text-[11px] font-extrabold text-slate-600 tabular-nums">
                    {item.round}회
                  </span>

                  <div className={`flex items-center ${isFiveDigits ? 'gap-1' : 'gap-1.5'}`}>
                    {item.guess.split('').map((ch, i) => {
                      const memo = memoMap[ch];
                      const chipSize = isFiveDigits
                        ? 'w-6 h-7 sm:w-7 sm:h-8 text-xs sm:text-sm'
                        : 'w-7 h-7 sm:w-8 sm:h-8 text-sm sm:text-base';
                      return (
                        <span
                          key={i}
                          className={`${chipSize} rounded-lg font-black flex items-center justify-center tabular-nums border ${
                            memo === 'candidate'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                              : memo === 'excluded'
                              ? 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                              : 'bg-white text-slate-800 border-slate-200 shadow-2xs'
                          }`}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-end gap-1">
                    {item.isOut ? (
                      <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-600 border border-slate-300 text-xs font-black tracking-wide">
                        OUT
                      </span>
                    ) : (
                      <>
                        {item.strikes > 0 && (
                          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300 text-xs font-black tabular-nums">
                            {item.strikes}S
                          </span>
                        )}
                        {item.balls > 0 && (
                          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-300 text-xs font-black tabular-nums">
                            {item.balls}B
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 4. 추리 메모 바 (0~9 또는 0~9 + A~F) */}
      <div className="mb-2 px-2.5 py-2 rounded-2xl bg-slate-100/90 border border-slate-200">
        <div className="flex items-center justify-between mb-1.5 gap-2">
          <div className="flex items-center gap-2 text-[11px] font-extrabold text-slate-600">
            <span>추리 메모</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400">
              <span className="w-2 h-2 rounded-full bg-slate-300" />
              제외
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              후보
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetMemo}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <Eraser className="w-3 h-3" />
            초기화
          </button>
        </div>

        <div className={`grid gap-1 ${cfg.isHex ? 'grid-cols-8' : 'grid-cols-10'}`}>
          {symbols.map((sym) => {
            const state = memoMap[sym] ?? 'default';
            return (
              <button
                key={sym}
                type="button"
                onClick={() => handleToggleMemo(sym)}
                className={`h-7 sm:h-8 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer tabular-nums border ${
                  state === 'excluded'
                    ? 'bg-slate-200/70 border-slate-300/60 text-slate-400 line-through opacity-55'
                    : state === 'candidate'
                    ? 'bg-emerald-500 border-emerald-600 text-white shadow-xs ring-2 ring-emerald-200'
                    : 'bg-white border-slate-200 border-b-2 text-slate-700 hover:border-slate-300'
                }`}
                aria-label={`메모 ${sym}`}
              >
                {sym}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. 하단 전용 입체 키패드 */}
      {status === 'playing' ? (
        <div className="space-y-1.5">
          {[KEYPAD_ROW_1, KEYPAD_ROW_2].map((row, rowIdx) => (
            <div key={rowIdx} className="grid grid-cols-5 gap-1.5">
              {row.map((d) => {
                const used = currentInput.includes(d);
                const memo = memoMap[d] ?? 'default';
                const keyH = cfg.isHex ? 'h-10 sm:h-11' : 'h-11 sm:h-12';
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={used}
                    onClick={() => handleSymbolPress(d)}
                    className={`relative ${keyH} rounded-xl text-base sm:text-lg font-black transition-all tabular-nums border-2 ${
                      used
                        ? 'bg-slate-100 border-slate-200/60 text-slate-300 cursor-not-allowed'
                        : memo === 'excluded'
                        ? 'bg-slate-50 border-slate-200 border-b-[3px] text-slate-400 hover:bg-slate-100 active:translate-y-[1px] active:border-b-2 cursor-pointer'
                        : memo === 'candidate'
                        ? 'bg-emerald-50 border-emerald-400 border-b-[3px] text-emerald-800 hover:bg-emerald-100 active:translate-y-[1px] active:border-b-2 shadow-2xs cursor-pointer'
                        : 'bg-white border-slate-200 border-b-[3px] text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40 active:translate-y-[1px] active:border-b-2 shadow-2xs cursor-pointer'
                    }`}
                  >
                    {d}
                    {!used && memo === 'candidate' && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {/* 해커 모드 전용 A~F 알파벳 행 */}
          {cfg.isHex && (
            <div className="grid grid-cols-6 gap-1.5">
              {KEYPAD_ROW_HEX.map((ch) => {
                const used = currentInput.includes(ch);
                const memo = memoMap[ch] ?? 'default';
                return (
                  <button
                    key={ch}
                    type="button"
                    disabled={used}
                    onClick={() => handleSymbolPress(ch)}
                    className={`relative h-10 sm:h-11 rounded-xl text-sm sm:text-base font-black transition-all border-2 ${
                      used
                        ? 'bg-slate-100 border-slate-200/60 text-slate-300 cursor-not-allowed'
                        : memo === 'excluded'
                        ? 'bg-slate-50 border-slate-200 border-b-[3px] text-slate-400 hover:bg-slate-100 active:translate-y-[1px] active:border-b-2 cursor-pointer'
                        : memo === 'candidate'
                        ? 'bg-emerald-50 border-emerald-400 border-b-[3px] text-emerald-800 hover:bg-emerald-100 active:translate-y-[1px] active:border-b-2 shadow-2xs cursor-pointer'
                        : 'bg-amber-50/70 border-amber-200 border-b-[3px] text-amber-900 hover:border-amber-400 hover:bg-amber-100/70 active:translate-y-[1px] active:border-b-2 shadow-2xs cursor-pointer'
                    }`}
                  >
                    {ch}
                    {!used && memo === 'candidate' && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={handleBackspace}
              disabled={currentInput.length === 0}
              className="h-11 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 border-b-[3px] text-slate-700 font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all active:translate-y-[1px] active:border-b disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Delete className="w-4 h-4" />
              지우기
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              className={`h-11 sm:h-12 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all active:translate-y-[1px] cursor-pointer ${
                currentInput.length === digits
                  ? 'bg-gradient-to-r from-emerald-600 to-green-600 hover:opacity-95 border border-emerald-700 border-b-[3px] text-white shadow-md shadow-emerald-200'
                  : 'bg-slate-800 hover:bg-slate-900 border border-slate-900 border-b-[3px] text-white/90'
              }`}
            >
              <CornerDownLeft className="w-4 h-4" />
              투구 확인 ({currentInput.length}/{digits})
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowResultModal(true)}
            className="h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-indigo-200 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Award className="w-4 h-4" />
            결과 / 공유
          </button>
          <button
            type="button"
            onClick={handleReplay}
            className="h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            다시 하기
          </button>
        </div>
      )}

      {/* ===== 규칙 안내 모달 ('?') ===== */}
      {showRulesModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowRulesModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-slate-100 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-emerald-700 flex items-center justify-center shadow-xs">
                  <ProBatAndBallSVG className="w-8 h-8" idPrefix="rules-emblem" />
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-800">
                  숫자 야구 10초 규칙
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              {cfg.isHex ? (
                <>
                  <strong>0~9와 알파벳 A~F(총 16개)</strong> 중{' '}
                  <strong>서로 다른 4자리</strong> 비밀 암호를 추리해 맞혀보세요!
                </>
              ) : (
                <>
                  0부터 9까지 <strong>서로 다른 숫자 {digits}개</strong>로 이루어진 비밀
                  암호를 힌트만으로 추리해 맞혀보세요!
                </>
              )}{' '}
              (예: 정답이 <strong className="text-slate-900">123</strong>일 때)
            </p>

            <div className="space-y-2.5 mb-4">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-start gap-2.5">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-xs font-black shrink-0 mt-0.5">
                  1S
                </span>
                <div className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-emerald-800">스트라이크 (S)</strong>: 문자와{' '}
                  <strong>자리 위치</strong>가 모두 정확히 일치!
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    예) <strong>1</strong>56 입력 → &apos;1&apos; 위치까지 일치 (1S)
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-2.5">
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-xs font-black shrink-0 mt-0.5">
                  1B
                </span>
                <div className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-amber-800">볼 (B)</strong>: 정답에 포함되지만{' '}
                  <strong>자리는 다름</strong>!
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    예) <strong>3</strong>45 입력 → &apos;3&apos;은 있지만 자리가 다름 (1B)
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 flex items-start gap-2.5">
                <span className="px-2 py-0.5 rounded-full bg-slate-500 text-white text-xs font-black shrink-0 mt-0.5">
                  OUT
                </span>
                <div className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-800">아웃 (OUT)</strong>: 입력한 문자가 정답에{' '}
                  <strong>하나도 없음</strong>!
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    예) 789 입력 → 세 문자 모두 제외 가능!
                  </div>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-indigo-50/70 text-[11px] text-indigo-800 font-medium leading-relaxed mb-4">
              <strong>팁:</strong> 키패드 위 <strong>추리 메모 바</strong>를 눌러
              제외된 숫자를 지우거나 유력한 후보를 표시해보세요!
            </div>

            <button
              type="button"
              onClick={() => setShowRulesModal(false)}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm cursor-pointer transition-colors"
            >
              이해했어요, 바로 시작!
            </button>
          </div>
        </div>
      )}

      {/* ===== 게임 종료 결과 모달 ===== */}
      {showResultModal && status !== 'playing' && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowResultModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-scale-in relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowResultModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
              aria-label="모달 닫기"
            >
              <X className="w-4 h-4" />
            </button>

            <div
              className={`w-18 h-18 rounded-2xl mx-auto mb-3.5 flex items-center justify-center text-white shadow-lg ${
                status === 'won'
                  ? 'bg-gradient-to-br from-emerald-600 to-green-700 shadow-emerald-200'
                  : 'bg-gradient-to-br from-slate-600 to-slate-800 shadow-slate-200'
              }`}
            >
              {status === 'won' ? (
                <ProBatAndBallSVG className="w-14 h-14 drop-shadow-sm" idPrefix="win-emblem" />
              ) : (
                <AlertCircle className="w-8 h-8" />
              )}
            </div>

            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold mb-2">
              <Award className="w-3.5 h-3.5" />
              {rankInfo.title}
            </div>

            <h3 className="text-xl font-black text-slate-800 mb-1">
              {status === 'won' ? '홈런! 암호 해독 성공!' : '아쉽게 삼진 아웃!'}
            </h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              {rankInfo.description}
            </p>

            {/* 정답 공개 */}
            <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-3.5 mb-4">
              <div className="text-[11px] font-bold text-emerald-700 mb-2">
                정답 암호 ({cfg.label})
              </div>
              <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                {secret.split('').map((ch, idx) => (
                  <span
                    key={idx}
                    className={`${
                      isFiveDigits ? 'w-10 h-10 text-lg' : 'w-11 h-11 text-xl'
                    } rounded-xl flex items-center justify-center font-black shadow-xs ${
                      status === 'won'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-700 text-white'
                    }`}
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>

            {/* 기록 요약 */}
            <div className="grid grid-cols-2 gap-2 mb-5">
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                <div className="text-[11px] font-bold text-slate-400">총 시도</div>
                <div className="text-base font-black text-slate-800 tabular-nums">
                  {history.length} / {maxAttempts}회
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                <div className="text-[11px] font-bold text-slate-400">걸린 시간</div>
                <div className="text-base font-black text-slate-800 tabular-nums">
                  {formatDuration(elapsedSeconds)}
                </div>
              </div>
            </div>

            {/* 공유 & 다시 하기 */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleShareResult}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-200 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                결과 공유하기
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                다시 하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 토스트 알림 */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-[60] animate-toast pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur-sm text-white px-5 py-2.5 rounded-full shadow-lg text-xs sm:text-sm font-bold whitespace-nowrap">
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}
