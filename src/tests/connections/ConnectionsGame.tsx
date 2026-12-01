'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Shuffle,
  RotateCcw,
  Check,
  Heart,
  Copy,
  Calendar,
  HelpCircle,
  Trophy,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';
import {
  PUZZLES,
  DIFFICULTY_STYLES,
  DIFFICULTY_ORDER,
  getLocalDateKey,
  getDailyPuzzleInfo,
  seededShuffle,
  shuffleArray,
  evaluateGuess,
  getWordDifficultyMap,
  buildShareText,
  type ConnectionsDifficulty,
  type ConnectionsPuzzle,
} from './connectionsEngine';

const MAX_MISTAKES = 4;

interface SavedGameState {
  solvedDifficulties: ConnectionsDifficulty[];
  mistakesUsed: number;
  attempts: string[][];
  remainingWords: string[];
  status: 'playing' | 'won' | 'lost';
}

function getAllWords(puzzle: ConnectionsPuzzle): string[] {
  return puzzle.groups.flatMap((g) => [...g.words]);
}

function getWordSizeClass(word: string): string {
  const len = word.length;
  if (len <= 2) return 'text-[13px] sm:text-base';
  if (len === 3) return 'text-[12px] sm:text-[15px]';
  return 'text-[10.5px] sm:text-[13px]';
}

export default function ConnectionsGame() {
  const [dateKey, setDateKey] = useState<string | null>(null);
  // null이면 오늘의 데일리 퍼즐, 숫자(0~6)면 연습 모드 회차
  const [practiceIndex, setPracticeIndex] = useState<number | null>(null);
  const [showArchiveMenu, setShowArchiveMenu] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const [remainingWords, setRemainingWords] = useState<string[]>([]);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [solvedDifficulties, setSolvedDifficulties] = useState<ConnectionsDifficulty[]>([]);
  const [mistakesUsed, setMistakesUsed] = useState(0);
  const [attempts, setAttempts] = useState<string[][]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const [shakeWords, setShakeWords] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dateKeyRef = useRef<string | null>(null);
  const practiceIndexRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const applyPuzzleState = useCallback(
    (
      targetDateKey: string,
      targetPracticeIdx: number | null,
      options: { forceFresh?: boolean; randomOrder?: boolean } = {}
    ) => {
      const { forceFresh = false, randomOrder = false } = options;
      const daily = targetPracticeIdx === null;
      const targetPuzzle = daily
        ? getDailyPuzzleInfo(targetDateKey).puzzle
        : PUZZLES[targetPracticeIdx];
      const targetStorageKey = daily
        ? `brainpick_connections_daily_${targetDateKey}`
        : null;

      dateKeyRef.current = targetDateKey;
      practiceIndexRef.current = targetPracticeIdx;
      setDateKey(targetDateKey);
      setPracticeIndex(targetPracticeIdx);
      setSelectedWords([]);
      setShakeWords([]);
      setCopied(false);

      if (!forceFresh && targetStorageKey) {
        try {
          const raw = localStorage.getItem(targetStorageKey);
          if (raw) {
            const parsed = JSON.parse(raw) as SavedGameState;
            const allWords = new Set(getAllWords(targetPuzzle));
            const validRemaining =
              Array.isArray(parsed.remainingWords) &&
              parsed.remainingWords.every((w) => allWords.has(w));
            if (validRemaining) {
              setSolvedDifficulties(parsed.solvedDifficulties || []);
              setMistakesUsed(parsed.mistakesUsed || 0);
              setAttempts(parsed.attempts || []);
              setRemainingWords(parsed.remainingWords);
              setStatus(parsed.status || 'playing');
              return;
            }
          }
        } catch {
          // ignore corrupted storage
        }
      }

      const seed = daily
        ? `daily-${targetDateKey}-${targetPuzzle.id}`
        : `practice-${targetPracticeIdx}-${targetPuzzle.id}`;
      setSolvedDifficulties([]);
      setMistakesUsed(0);
      setAttempts([]);
      setRemainingWords(
        randomOrder
          ? shuffleArray(getAllWords(targetPuzzle))
          : seededShuffle(getAllWords(targetPuzzle), seed)
      );
      setStatus('playing');
    },
    []
  );

  // 클라이언트 마운트 시 오늘 날짜 확인 + 자정 자동 전환 감지
  useEffect(() => {
    const today = getLocalDateKey();
    const initTimer = setTimeout(() => {
      applyPuzzleState(today, null);
    }, 0);

    const checkRollover = () => {
      const nextDay = getLocalDateKey();
      const prevDay = dateKeyRef.current;
      if (prevDay && prevDay !== nextDay) {
        if (practiceIndexRef.current === null) {
          applyPuzzleState(nextDay, null);
        } else {
          dateKeyRef.current = nextDay;
          setDateKey(nextDay);
        }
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
  }, [applyPuzzleState]);

  const isDaily = practiceIndex === null;
  const activeDailyInfo = dateKey ? getDailyPuzzleInfo(dateKey) : null;
  const activePuzzle: ConnectionsPuzzle | null = isDaily
    ? activeDailyInfo?.puzzle ?? null
    : PUZZLES[practiceIndex];

  const storageKey =
    isDaily && dateKey ? `brainpick_connections_daily_${dateKey}` : null;

  // 데일리 진행 상태 자동 저장
  useEffect(() => {
    if (!storageKey || !activePuzzle || (remainingWords.length === 0 && status === 'playing')) {
      return;
    }
    try {
      const payload: SavedGameState = {
        solvedDifficulties,
        mistakesUsed,
        attempts,
        remainingWords,
        status,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    storageKey,
    activePuzzle,
    solvedDifficulties,
    mistakesUsed,
    attempts,
    remainingWords,
    status,
  ]);

  const toggleWord = (word: string) => {
    if (status !== 'playing') return;
    setSelectedWords((prev) => {
      if (prev.includes(word)) {
        return prev.filter((w) => w !== word);
      }
      if (prev.length >= 4) {
        showToast('최대 4개까지 선택할 수 있어요');
        return prev;
      }
      return [...prev, word];
    });
  };

  const handleShuffle = () => {
    if (status !== 'playing' || remainingWords.length <= 1) return;
    setRemainingWords((prev) => shuffleArray(prev));
  };

  const handleDeselect = () => {
    if (selectedWords.length === 0) return;
    setSelectedWords([]);
  };

  const handleSubmit = () => {
    if (!activePuzzle || status !== 'playing' || selectedWords.length !== 4) return;

    // 이미 시도한 조합 중복 체크
    const currentSorted = [...selectedWords].sort().join('|');
    const alreadyTried = attempts.some(
      (prev) => [...prev].sort().join('|') === currentSorted
    );
    if (alreadyTried) {
      showToast('이미 시도한 조합이에요!');
      return;
    }

    const solvedSet = new Set(solvedDifficulties);
    const remainingGroups = activePuzzle.groups.filter(
      (g) => !solvedSet.has(g.difficulty)
    );

    const evaluation = evaluateGuess(selectedWords, remainingGroups);
    const nextAttempts = [...attempts, [...selectedWords]];
    setAttempts(nextAttempts);

    if (evaluation.kind === 'solved') {
      const matched = evaluation.group;
      const matchedSet = new Set(matched.words);
      const nextSolved = [...solvedDifficulties, matched.difficulty];
      const nextRemaining = remainingWords.filter((w) => !matchedSet.has(w));

      setSolvedDifficulties(nextSolved);
      setRemainingWords(nextRemaining);
      setSelectedWords([]);

      if (nextSolved.length === 4) {
        setStatus('won');
        showToast('축하합니다! 모든 그룹을 맞혔어요!');
      } else {
        showToast(`정답! "${matched.category}"`);
      }
      return;
    }

    // 오답 처리
    const nextMistakes = mistakesUsed + 1;
    setMistakesUsed(nextMistakes);

    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShakeWords([...selectedWords]);
    shakeTimerRef.current = setTimeout(() => {
      setShakeWords([]);
    }, 420);

    if (nextMistakes >= MAX_MISTAKES) {
      // 모든 미해결 그룹 공개
      const allSolvedOrder: ConnectionsDifficulty[] = [
        ...solvedDifficulties,
        ...DIFFICULTY_ORDER.filter((d) => !solvedSet.has(d)),
      ];
      setSolvedDifficulties(allSolvedOrder);
      setRemainingWords([]);
      setSelectedWords([]);
      setStatus('lost');
      showToast('기회를 모두 사용했어요. 정답을 확인해보세요!');
      return;
    }

    if (evaluation.kind === 'one-away') {
      showToast('하나만 다릅니다!');
    } else {
      showToast('아쉽네요! 공통점을 다시 찾아보세요');
    }
  };

  const handleResetGame = () => {
    if (!activePuzzle || !dateKey) return;
    if (storageKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
    applyPuzzleState(dateKey, practiceIndex, {
      forceFresh: true,
      randomOrder: true,
    });
  };

  const handleCopyResult = async () => {
    if (!activePuzzle || !dateKey) return;
    const wordDiffMap = getWordDifficultyMap(activePuzzle);
    const puzzleLabel = isDaily
      ? `#${activeDailyInfo?.puzzleNumber ?? 1}`
      : `연습 #${activePuzzle.id}`;
    const url = typeof window !== 'undefined' ? window.location.href : '';

    const text = buildShareText({
      puzzleLabel,
      dateKey,
      isDaily,
      won: status === 'won',
      mistakesUsed,
      maxMistakes: MAX_MISTAKES,
      attempts,
      wordDiffMap,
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
    setCopied(true);
    showToast('결과가 복사되었어요! 친구에게 공유해보세요');
    setTimeout(() => setCopied(false), 2500);
  };

  // 초기 하이드레이션 로딩
  if (!dateKey || !activePuzzle) {
    return (
      <div className="max-w-[520px] mx-auto py-8">
        <div className="h-10 bg-slate-100 rounded-xl animate-pulse mb-4" />
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 16 }).map((_, idx) => (
            <div
              key={idx}
              className="h-14 sm:h-16 bg-slate-100 rounded-xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const wordDiffMap = getWordDifficultyMap(activePuzzle);
  const solvedGroups = solvedDifficulties
    .map((diff) => activePuzzle.groups.find((g) => g.difficulty === diff))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const remainingMistakes = MAX_MISTAKES - mistakesUsed;

  return (
    <div className="max-w-[520px] mx-auto select-none">
      {/* 1. 상단 데일리 정보 바 + 회차 전환 & 도움말 */}
      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-extrabold">
            <Calendar className="w-3.5 h-3.5" />
            {isDaily
              ? `오늘의 문제 #${activeDailyInfo?.puzzleNumber ?? 1} · ${dateKey}`
              : `연습 회차 #${activePuzzle.id} · ${activePuzzle.title}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowArchiveMenu((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              7일 회차
              {showArchiveMenu ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showArchiveMenu && (
              <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-30">
                <button
                  type="button"
                  onClick={() => {
                    applyPuzzleState(dateKey, null);
                    setShowArchiveMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    isDaily
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  오늘의 데일리 ({dateKey})
                </button>
                <div className="my-1 border-t border-slate-100" />
                {PUZZLES.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      applyPuzzleState(dateKey, idx);
                      setShowArchiveMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer truncate ${
                      !isDaily && practiceIndex === idx
                        ? 'bg-indigo-50 text-indigo-700 font-bold'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    #{p.id} · {p.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="게임 방법"
            title="게임 방법"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 접이식 게임 안내 */}
      {showGuide && (
        <div className="mb-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed animate-fade-in-up">
          <p className="font-bold text-slate-800 mb-1">
            공통 주제를 가진 4개 단어 그룹을 모두 찾아보세요!
          </p>
          <ul className="list-disc pl-4 space-y-0.5">
            <li>16개의 단어 중 연결되는 4개를 선택해 제출하세요.</li>
            <li>3개가 맞으면 &quot;하나만 다릅니다!&quot; 힌트가 나타납니다.</li>
            <li>
              난이도 순서: 노랑(직관) → 초록(연상) → 파랑(추리) → 보라(함정/발상)
            </li>
            <li>매일 자정(00:00) 새로운 데일리 문제가 자동 출제됩니다.</li>
          </ul>
        </div>
      )}

      {/* 안내 문구 & 남은 기회 */}
      <div className="flex items-center justify-between gap-2 mb-3 px-0.5">
        <p className="text-xs sm:text-sm font-bold text-slate-600">
          공통 주제를 가진 단어 4개를 고르세요
        </p>

        <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-full shrink-0">
          <span className="text-[11px] font-bold text-slate-500">기회</span>
          <div className="flex items-center gap-1" aria-label={`남은 기회 ${remainingMistakes}개`}>
            {Array.from({ length: MAX_MISTAKES }).map((_, i) => {
              const active = i < remainingMistakes;
              return (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 transition-all ${
                    active
                      ? 'text-rose-500 fill-rose-500'
                      : 'text-slate-300 fill-slate-200 animate-heart-pop'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. 맞춘 그룹 상단 배너 영역 */}
      {solvedGroups.length > 0 && (
        <div className="space-y-2 mb-2.5">
          {solvedGroups.map((group) => {
            const style = DIFFICULTY_STYLES[group.difficulty];
            return (
              <div
                key={group.difficulty}
                className={`rounded-2xl border ${style.cardBg} ${style.cardBorder} ${style.cardText} px-3.5 py-3 text-center shadow-xs animate-scale-in`}
              >
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${style.badgeBg} ${style.badgeText}`}
                  >
                    {style.levelLabel}
                  </span>
                </div>
                <div className="font-black text-xs sm:text-sm tracking-tight mb-0.5">
                  {group.category}
                </div>
                <div className="text-[11px] sm:text-xs font-bold opacity-85">
                  {group.words.join(' · ')}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. 4x4 단어 카드 격자 */}
      {remainingWords.length > 0 && (
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 mb-4">
          {remainingWords.map((word) => {
            const isSelected = selectedWords.includes(word);
            const isShaking = shakeWords.includes(word);
            return (
              <button
                key={word}
                type="button"
                onClick={() => toggleWord(word)}
                className={`h-14 sm:h-16 rounded-xl sm:rounded-2xl border font-extrabold px-1 flex items-center justify-center text-center whitespace-nowrap tracking-tight transition-all duration-150 cursor-pointer ${getWordSizeClass(
                  word
                )} ${
                  isSelected
                    ? 'bg-slate-800 border-slate-800 text-white shadow-md scale-[0.97]'
                    : 'bg-slate-100 hover:bg-slate-200/80 border-slate-200/80 text-slate-800 active:scale-[0.97]'
                } ${isShaking ? 'animate-shake bg-rose-600 border-rose-600 text-white' : ''}`}
              >
                {word}
              </button>
            );
          })}
        </div>
      )}

      {/* 4. 플레이 중 컨트롤 버튼 */}
      {status === 'playing' && (
        <div className="flex items-center justify-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition-all active:scale-[0.98] cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            섞기
          </button>

          <button
            type="button"
            onClick={handleDeselect}
            disabled={selectedWords.length === 0}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            선택 해제
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={selectedWords.length !== 4}
            className="inline-flex items-center justify-center gap-1.5 px-5 sm:px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-indigo-200 transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer"
          >
            <Check className="w-4 h-4" />
            제출 ({selectedWords.length}/4)
          </button>
        </div>
      )}

      {/* 5. 게임 종료 결과 & 해설 & 공유 패널 */}
      {status !== 'playing' && (
        <div className="mt-4 bg-slate-50 rounded-2xl border border-slate-200/80 p-4 sm:p-5 animate-fade-in-up">
          <div className="text-center mb-4">
            <div
              className={`w-12 h-12 rounded-2xl mx-auto mb-2.5 flex items-center justify-center text-white shadow-md ${
                status === 'won'
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                  : 'bg-gradient-to-br from-slate-600 to-slate-800'
              }`}
            >
              {status === 'won' ? (
                <Trophy className="w-6 h-6" />
              ) : (
                <AlertCircle className="w-6 h-6" />
              )}
            </div>
            <h3 className="text-lg font-black text-slate-800">
              {status === 'won'
                ? mistakesUsed === 0
                  ? '퍼펙트! 단 한 번의 실수도 없이 클리어!'
                  : `클리어! (실수 ${mistakesUsed}/${MAX_MISTAKES})`
                : '아쉽지만 다음 기회에!'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {status === 'won'
                ? '아래 시도 기록을 복사해 친구들과 결과를 비교해보세요.'
                : '오늘의 정답과 함정 해설을 확인하고 내일 다시 도전해보세요.'}
            </p>
          </div>

          {/* 시도 기록 컬러 네모 그리드 (UI는 SVG/CSS 컬러 블록으로 이모지 규칙 준수) */}
          {attempts.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200/70 p-3.5 mb-4 flex flex-col items-center">
              <div className="text-[11px] font-bold text-slate-400 mb-2">
                내 추리 기록 ({attempts.length}회 시도)
              </div>
              <div className="space-y-1.5">
                {attempts.map((row, rIdx) => (
                  <div key={rIdx} className="flex items-center gap-1.5">
                    {row.map((w, cIdx) => {
                      const diff = wordDiffMap[w] ?? 'yellow';
                      return (
                        <span
                          key={cIdx}
                          className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md ${DIFFICULTY_STYLES[diff].squareClass} shadow-2xs`}
                          title={w}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 정답 해설 요약 */}
          <div className="bg-white rounded-xl border border-slate-200/70 p-3.5 mb-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              그룹별 정답 해설
            </div>
            {DIFFICULTY_ORDER.map((diff) => {
              const g = activePuzzle.groups.find((item) => item.difficulty === diff);
              if (!g) return null;
              const style = DIFFICULTY_STYLES[diff];
              return (
                <div
                  key={diff}
                  className="text-xs leading-relaxed border-t border-slate-100 pt-2 first:border-t-0 first:pt-0"
                >
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-0.5 flex-wrap">
                    <span
                      className={`inline-block w-2.5 h-2.5 rounded-xs ${style.squareClass}`}
                    />
                    <span>{g.category}</span>
                    <span className="text-[11px] font-medium text-slate-400">
                      ({g.words.join(', ')})
                    </span>
                  </div>
                  <p className="text-slate-500 pl-4">{g.explanation}</p>
                </div>
              );
            })}
          </div>

          {/* 공유 & 다시 풀기 버튼 */}
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleCopyResult}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-200 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              {copied ? '복사 완료!' : '결과 복사하기'}
            </button>
            <button
              type="button"
              onClick={handleResetGame}
              className="py-3 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              다시 풀기
            </button>
          </div>
        </div>
      )}

      {/* 토스트 알림 */}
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
