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
  Trophy,
  AlertCircle,
  Sparkles,
  Award,
  Eraser,
} from 'lucide-react';
import {
  type BaseballMode,
  type BaseballDigits,
  type MemoState,
  type AttemptRecord,
  type DailySaveMap,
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

const MEMO_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
const KEYPAD_ROW_1 = ['1', '2', '3', '4', '5'] as const;
const KEYPAD_ROW_2 = ['6', '7', '8', '9', '0'] as const;

function createInitialMemo(): Record<string, MemoState> {
  const map: Record<string, MemoState> = {};
  for (const d of MEMO_DIGITS) map[d] = 'default';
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
  const [digits, setDigits] = useState<BaseballDigits>(3);
  const [secret, setSecret] = useState<string>('');

  const [currentInput, setCurrentInput] = useState<string[]>([]);
  const [history, setHistory] = useState<AttemptRecord[]>([]);
  const [memoMap, setMemoMap] = useState<Record<string, MemoState>>(createInitialMemo);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);

  const [dailySaves, setDailySaves] = useState<DailySaveMap>({});
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [shakeInput, setShakeInput] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const historyScrollRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dateKeyRef = useRef<string | null>(null);

  const maxAttempts = DIFFICULTY_CONFIG[digits].maxAttempts;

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

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const startRound = useCallback(
    (
      targetMode: BaseballMode,
      targetDigits: BaseballDigits,
      targetDateKey: string,
      savesSnapshot: DailySaveMap,
      options: { forceFresh?: boolean; openModalIfSaved?: boolean } = {}
    ) => {
      const { forceFresh = false, openModalIfSaved = false } = options;

      setCurrentInput([]);
      setMemoMap(createInitialMemo());
      setShakeInput(false);

      if (targetMode === 'daily') {
        const recordKey = getDailyRecordKey(targetDateKey, targetDigits);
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
        setSecret(generateDailySecret(targetDateKey, targetDigits));
      } else {
        setSecret(generateRandomSecret(targetDigits));
      }

      setHistory([]);
      setElapsedSeconds(0);
      setTimerStarted(false);
      setStatus('playing');
      setShowResultModal(false);
    },
    []
  );

  // 클라이언트 마운트 시 날짜/저장기록 초기화 및 자정 전환 감지
  useEffect(() => {
    const today = getLocalDateKey();
    const saves = loadDailySaves();
    dateKeyRef.current = today;

    const initTimer = setTimeout(() => {
      setDateKey(today);
      setDailySaves(saves);
      startRound('daily', 3, today, saves);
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

  // 플레이 중 경과 시간 타이머
  useEffect(() => {
    if (status !== 'playing' || !timerStarted) return;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [status, timerStarted]);

  // 시도 기록 추가 시 최신 기록으로 자동 스크롤
  useEffect(() => {
    const el = historyScrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [history.length]);

  const handleModeChange = (nextMode: BaseballMode) => {
    if (!dateKey || nextMode === mode) return;
    setMode(nextMode);
    startRound(nextMode, digits, dateKey, dailySaves);
  };

  const handleDigitsChange = (nextDigits: BaseballDigits) => {
    if (!dateKey || nextDigits === digits) return;
    setDigits(nextDigits);
    startRound(mode, nextDigits, dateKey, dailySaves);
  };

  const handleDigitPress = useCallback(
    (digit: string) => {
      if (status !== 'playing' || !secret) return;
      if (!timerStarted) setTimerStarted(true);

      setCurrentInput((prev) => {
        if (prev.length >= digits) return prev;
        if (prev.includes(digit)) return prev;
        return [...prev, digit];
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
      showToast(`${digits}자리 숫자를 모두 입력해주세요`);
      return;
    }

    const guessStr = currentInput.join('');
    if (history.some((h) => h.guess === guessStr)) {
      triggerShake();
      showToast('이미 입력한 숫자 조합이에요');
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

    const isWin = result.strikes === digits;
    const isLoss = !isWin && nextHistory.length >= maxAttempts;

    if (isWin || isLoss) {
      const finalStatus = isWin ? 'won' : 'lost';
      setStatus(finalStatus);
      setTimerStarted(false);

      if (mode === 'daily') {
        const recordKey = getDailyRecordKey(dateKey, digits);
        // 오늘의 첫 완료 기록이 아직 없을 때만 공식 기록 저장 (다시 풀기 시에도 기록 보존)
        if (!dailySaves[recordKey]) {
          const entry = {
            dateKey,
            digits,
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
      }, 220);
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
    dailySaves,
    elapsedSeconds,
    triggerShake,
    showToast,
  ]);

  // PC 키보드 지원 (모바일 OS 키보드는 띄우지 않음)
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
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigitPress(e.key);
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
  }, [showRulesModal, showResultModal, handleDigitPress, handleBackspace, handleSubmit]);

  const handleToggleMemo = (digit: string) => {
    setMemoMap((prev) => ({
      ...prev,
      [digit]: nextMemoState(prev[digit] ?? 'default'),
    }));
  };

  const handleResetMemo = () => {
    setMemoMap(createInitialMemo());
  };

  const handleReplay = () => {
    if (!dateKey) return;
    startRound(mode, digits, dateKey, dailySaves, { forceFresh: true });
  };

  const handleShareResult = async () => {
    if (!dateKey) return;
    const url =
      typeof window !== 'undefined'
        ? window.location.href
        : 'https://brainpick-six.vercel.app/test/number-baseball';
    const text = buildBaseballShareText({
      mode,
      digits,
      dateKey,
      won: status === 'won',
      maxAttempts,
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

  // 초기 하이드레이션 스켈레톤
  if (!dateKey || !secret) {
    return (
      <div className="max-w-[460px] mx-auto py-4 space-y-3">
        <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
        <div className="h-16 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="h-44 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="h-36 bg-slate-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const dailySavedRecord =
    mode === 'daily' ? dailySaves[getDailyRecordKey(dateKey, digits)] : undefined;
  const remainingAttempts = Math.max(0, maxAttempts - history.length);
  const rankInfo = getBrainRank(history.length, status === 'won');

  return (
    <div className="max-w-[460px] mx-auto select-none">
      {/* 1. 상단 모드 탭 + 도움말 */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex-1 grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/70">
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

      {/* 2. 난이도 토글 + 상태 바 */}
      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200/60">
          {([3, 4] as BaseballDigits[]).map((d) => {
            const active = digits === d;
            const clearedToday =
              mode === 'daily' && dailySaves[getDailyRecordKey(dateKey, d)]?.won;
            return (
              <button
                key={d}
                type="button"
                onClick={() => handleDigitsChange(d)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{DIFFICULTY_CONFIG[d].label}</span>
                {clearedToday && (
                  <Check
                    className={`w-3 h-3 ${active ? 'text-emerald-300' : 'text-emerald-600'}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-600 tabular-nums">
            <Clock className="w-3 h-3 text-slate-400" />
            {formatDuration(elapsedSeconds)}
          </span>
          <span
            className={`px-2.5 py-1 rounded-lg tabular-nums ${
              remainingAttempts <= 2 && status === 'playing'
                ? 'bg-rose-100 text-rose-700'
                : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            기회 {remainingAttempts}/{maxAttempts}
          </span>
        </div>
      </div>

      {/* 데일리 완료 알림 배너 (저장된 기록 표시) */}
      {mode === 'daily' && dailySavedRecord && (
        <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
            <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            오늘의 {digits}자리 기록 ({dateKey}):{' '}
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

      {/* 3. 상단 입력 슬롯 */}
      <div
        className={`flex items-center justify-center gap-2.5 sm:gap-3 mb-3 py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200/80 ${
          shakeInput ? 'animate-shake border-rose-400 bg-rose-50/50' : ''
        }`}
      >
        {Array.from({ length: digits }).map((_, idx) => {
          const val =
            status === 'playing'
              ? currentInput[idx]
              : secret[idx];
          const isCurrentTarget =
            status === 'playing' && idx === currentInput.length;
          const isRevealedEnd = status !== 'playing';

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
              className={`w-13 h-13 sm:w-15 sm:h-15 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl font-black tracking-tight transition-all duration-150 ${
                isRevealedEnd
                  ? status === 'won'
                    ? 'bg-emerald-500 text-white border-2 border-emerald-600 shadow-sm'
                    : 'bg-slate-700 text-white border-2 border-slate-800 shadow-sm'
                  : val !== undefined
                  ? 'bg-white text-slate-900 border-2 border-indigo-500 shadow-sm scale-[1.02] cursor-pointer hover:bg-rose-50'
                  : isCurrentTarget
                  ? 'bg-white text-slate-300 border-2 border-indigo-400 ring-4 ring-indigo-100'
                  : 'bg-slate-100/80 text-slate-300 border-2 border-dashed border-slate-300'
              }`}
              aria-label={`${idx + 1}번째 숫자 슬롯`}
            >
              {val ?? ''}
            </button>
          );
        })}
      </div>

      {/* 4. 시도 기록 리스트 (회차 | 입력한 숫자 | 판정 결과) */}
      <div className="mb-3 rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
        <div className="grid grid-cols-[52px_1fr_auto] items-center px-3 py-1.5 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400">
          <span>회차</span>
          <span>입력 숫자</span>
          <span className="text-right">판정 결과</span>
        </div>

        <div
          ref={historyScrollRef}
          className="h-[168px] sm:h-[200px] overflow-y-auto divide-y divide-slate-100 scroll-smooth"
        >
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 text-slate-400">
              <Sparkles className="w-5 h-5 mb-1.5 text-indigo-400" />
              <p className="text-xs font-bold text-slate-500">
                중복 없는 {digits}자리 숫자를 입력해보세요
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                단서를 모아 {maxAttempts}회 안에 암호를 해독하면 성공!
              </p>
            </div>
          ) : (
            history.map((item) => {
              const isLatest = item.round === history.length;
              return (
                <div
                  key={item.round}
                  className={`grid grid-cols-[52px_1fr_auto] items-center px-3 py-2 transition-colors ${
                    isLatest ? 'bg-indigo-50/40 animate-fade-in-up' : ''
                  }`}
                >
                  <span className="text-xs font-extrabold text-slate-400 tabular-nums">
                    {item.round}회
                  </span>

                  <div className="flex items-center gap-1.5">
                    {item.guess.split('').map((ch, i) => (
                      <span
                        key={i}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 text-slate-800 font-black text-sm sm:text-base flex items-center justify-center tabular-nums"
                      >
                        {ch}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-end gap-1.5">
                    {item.isOut ? (
                      <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-600 border border-slate-300 text-xs font-black tracking-wide">
                        OUT
                      </span>
                    ) : (
                      <>
                        {item.strikes > 0 && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-black tabular-nums">
                            {item.strikes}S
                          </span>
                        )}
                        {item.balls > 0 && (
                          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200 text-xs font-black tabular-nums">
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

      {/* 5. 추리 메모 바 (0~9 숫자 칩) */}
      <div className="mb-2.5 px-2.5 py-2 rounded-2xl bg-slate-50 border border-slate-200/80">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-slate-500">
            추리 메모 <span className="text-slate-400 font-medium">(탭: 제외 → 후보 → 해제)</span>
          </span>
          <button
            type="button"
            onClick={handleResetMemo}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <Eraser className="w-3 h-3" />
            초기화
          </button>
        </div>

        <div className="grid grid-cols-10 gap-1">
          {MEMO_DIGITS.map((d) => {
            const state = memoMap[d] ?? 'default';
            return (
              <button
                key={d}
                type="button"
                onClick={() => handleToggleMemo(d)}
                className={`h-8 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer tabular-nums ${
                  state === 'excluded'
                    ? 'bg-slate-200/60 text-slate-400 line-through opacity-45'
                    : state === 'candidate'
                    ? 'bg-indigo-600 text-white ring-2 ring-indigo-300 shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                }`}
                aria-label={`메모 숫자 ${d}`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. 하단 전용 숫자 키패드 (또는 종료 후 액션 바) */}
      {status === 'playing' ? (
        <div className="space-y-1.5">
          <div className="grid grid-cols-5 gap-1.5">
            {KEYPAD_ROW_1.map((d) => {
              const used = currentInput.includes(d);
              const excludedMemo = memoMap[d] === 'excluded';
              return (
                <button
                  key={d}
                  type="button"
                  disabled={used}
                  onClick={() => handleDigitPress(d)}
                  className={`h-11 sm:h-12 rounded-xl text-base sm:text-lg font-black transition-all tabular-nums ${
                    used
                      ? 'bg-slate-100 text-slate-300 border border-slate-200/60 cursor-not-allowed'
                      : excludedMemo
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 hover:bg-slate-200 active:scale-[0.96] cursor-pointer'
                      : 'bg-white text-slate-800 border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 active:scale-[0.96] shadow-2xs cursor-pointer'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {KEYPAD_ROW_2.map((d) => {
              const used = currentInput.includes(d);
              const excludedMemo = memoMap[d] === 'excluded';
              return (
                <button
                  key={d}
                  type="button"
                  disabled={used}
                  onClick={() => handleDigitPress(d)}
                  className={`h-11 sm:h-12 rounded-xl text-base sm:text-lg font-black transition-all tabular-nums ${
                    used
                      ? 'bg-slate-100 text-slate-300 border border-slate-200/60 cursor-not-allowed'
                      : excludedMemo
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 hover:bg-slate-200 active:scale-[0.96] cursor-pointer'
                      : 'bg-white text-slate-800 border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 active:scale-[0.96] shadow-2xs cursor-pointer'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={handleBackspace}
              disabled={currentInput.length === 0}
              className="h-11 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Delete className="w-4 h-4" />
              지우기
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              className={`h-11 sm:h-12 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                currentInput.length === digits
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200'
                  : 'bg-slate-800 text-white/85 hover:bg-slate-900'
              }`}
            >
              <CornerDownLeft className="w-4 h-4" />
              확인 ({currentInput.length}/{digits})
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
            <Trophy className="w-4 h-4" />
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
                <span className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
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
              0부터 9까지 <strong>서로 다른 숫자 {digits}개</strong>로 이루어진 비밀 암호를
              힌트만으로 추리해 맞혀보세요! (예: 정답이 <strong className="text-slate-900">123</strong>일 때)
            </p>

            <div className="space-y-2.5 mb-4">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-start gap-2.5">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-xs font-black shrink-0 mt-0.5">
                  1S
                </span>
                <div className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-emerald-800">스트라이크 (S)</strong>: 숫자와{' '}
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
                  <strong className="text-amber-800">볼 (B)</strong>: 숫자는 포함되지만{' '}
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
                  <strong className="text-slate-800">아웃 (OUT)</strong>: 입력한 숫자가 정답에{' '}
                  <strong>하나도 없음</strong>!
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    예) 789 입력 → 세 숫자 모두 제외 가능!
                  </div>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-indigo-50/70 text-[11px] text-indigo-800 font-medium leading-relaxed mb-4">
              <strong>팁:</strong> 키패드 위 <strong>추리 메모 바(0~9)</strong>를 눌러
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
              className={`w-16 h-16 rounded-2xl mx-auto mb-3.5 flex items-center justify-center text-white shadow-lg ${
                status === 'won'
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-200'
                  : 'bg-gradient-to-br from-slate-600 to-slate-800 shadow-slate-200'
              }`}
            >
              {status === 'won' ? (
                <Trophy className="w-8 h-8" />
              ) : (
                <AlertCircle className="w-8 h-8" />
              )}
            </div>

            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold mb-2">
              <Award className="w-3.5 h-3.5" />
              {rankInfo.title}
            </div>

            <h3 className="text-xl font-black text-slate-800 mb-1">
              {status === 'won' ? '암호 해독 성공!' : '기회를 모두 소진했어요'}
            </h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              {rankInfo.description}
            </p>

            {/* 정답 숫자 공개 */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5 mb-4">
              <div className="text-[11px] font-bold text-slate-400 mb-2">
                정답 암호 ({DIFFICULTY_CONFIG[digits].label})
              </div>
              <div className="flex items-center justify-center gap-2">
                {secret.split('').map((ch, idx) => (
                  <span
                    key={idx}
                    className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl font-black text-white shadow-xs ${
                      status === 'won' ? 'bg-emerald-500' : 'bg-slate-700'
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
