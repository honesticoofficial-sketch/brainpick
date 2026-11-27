'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Smartphone,
  Play,
  CheckCircle2,
  XCircle,
  Eye,
  Delete,
  Circle,
  X,
  Zap,
  Hand,
  AlertCircle,
} from 'lucide-react';
import ResultCard from '@/components/ResultCard';

type Phase =
  | 'idle'
  | 'memory-ready'
  | 'memory-show'
  | 'memory-input'
  | 'stroop-ready'
  | 'stroop-play'
  | 'reaction-wait'
  | 'reaction-go'
  | 'reaction-early'
  | 'round-feedback'
  | 'gameover';

interface StroopQuestion {
  text: string;
  colorName: string;
  colorHex: string;
  isMatch: boolean;
}

const STROOP_COLORS = [
  { name: '빨강', hex: '#ef4444' },
  { name: '파랑', hex: '#3b82f6' },
  { name: '초록', hex: '#10b981' },
  { name: '노랑', hex: '#eab308' },
];

function generateSixDigits(): string {
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

function generateStroopQuestion(): StroopQuestion {
  const textIdx = Math.floor(Math.random() * STROOP_COLORS.length);
  const shouldMatch = Math.random() < 0.5;
  let colorIdx = textIdx;
  if (!shouldMatch) {
    const others = [0, 1, 2, 3].filter((i) => i !== textIdx);
    colorIdx = others[Math.floor(Math.random() * others.length)];
  }
  return {
    text: STROOP_COLORS[textIdx].name,
    colorName: STROOP_COLORS[colorIdx].name,
    colorHex: STROOP_COLORS[colorIdx].hex,
    isMatch: textIdx === colorIdx,
  };
}

function calculateBrainAgeResult(totalScore: number) {
  const clamped = Math.max(0, Math.min(100, Math.round(totalScore)));
  const brainAge = Math.max(18, Math.min(64, Math.round(64 - clamped * 0.46)));

  if (clamped >= 90) {
    return {
      brainAge,
      grade: '20대 초반 최상위 두뇌 (도파민 청정구역)',
      percentile: 4,
      comment: '도파민 청정구역! 숏폼 알고리즘도 당신의 집중력을 못 뚫네요',
      icon: 'trophy',
    };
  }
  if (clamped >= 74) {
    return {
      brainAge,
      grade: '실제 나이 ±2세 (쾌적 두뇌)',
      percentile: 22,
      comment: '집중력과 순발력이 아주 균형 잡힌 상태예요!',
      icon: 'sparkles',
    };
  }
  if (clamped >= 55) {
    return {
      brainAge,
      grade: '실제 나이 ±2세 (평범한 현대인)',
      percentile: 48,
      comment: '지극히 평범한 현대인 두뇌! 자기 전 릴스만 조금 줄여보세요',
      icon: 'brain',
    };
  }
  if (clamped >= 35) {
    return {
      brainAge,
      grade: '40대 후반 위험군 (지금 당장 릴스·쇼츠 끄세요)',
      percentile: 76,
      comment: '지금 당장 릴스·쇼츠 끄세요! 뇌가 도파민에 절여지고 있어요',
      icon: 'alert',
    };
  }
  return {
    brainAge,
    grade: '60대 경고등 (도파민 디톡스 시급!)',
    percentile: 92,
    comment: '방금 전까지 쇼츠 보다가 오셨죠? 오늘 하루만 폰 멀리 두기 추천',
    icon: 'battery-warning',
  };
}

export default function BrainAgeGame() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);

  const [targetDigits, setTargetDigits] = useState('');
  const [userDigits, setUserDigits] = useState('');

  const [stroop, setStroop] = useState<StroopQuestion | null>(null);
  const [stroopTimeLeft, setStroopTimeLeft] = useState(2000);

  const [reactionMs, setReactionMs] = useState<number | null>(null);
  const reactionStartRef = useRef<number>(0);

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const startRound = useCallback(
    (nextRound: number) => {
      clearTimers();
      setRound(nextRound);
      setFeedback(null);

      if (nextRound === 1 || nextRound === 2) {
        const digits = generateSixDigits();
        setTargetDigits(digits);
        setUserDigits('');
        setPhase('memory-ready');
        timerRef.current = setTimeout(() => {
          setPhase('memory-show');
          timerRef.current = setTimeout(() => {
            setPhase('memory-input');
          }, 800);
        }, 700);
      } else if (nextRound === 3 || nextRound === 4) {
        const q = generateStroopQuestion();
        setStroop(q);
        setStroopTimeLeft(2000);
        setPhase('stroop-ready');
        timerRef.current = setTimeout(() => {
          setPhase('stroop-play');
        }, 650);
      } else if (nextRound === 5) {
        setReactionMs(null);
        setPhase('reaction-wait');
        const delay = 1500 + Math.floor(Math.random() * 2000);
        timerRef.current = setTimeout(() => {
          reactionStartRef.current = performance.now();
          setPhase('reaction-go');
        }, delay);
      }
    },
    [clearTimers]
  );

  const startGame = () => {
    setScore(0);
    startRound(1);
  };

  const advanceAfterFeedback = useCallback(
    (ok: boolean, text: string, pointsToAdd: number) => {
      clearTimers();
      setScore((prev) => prev + pointsToAdd);
      setFeedback({ ok, text });
      setPhase('round-feedback');

      timerRef.current = setTimeout(() => {
        if (round >= 5) {
          setPhase('gameover');
        } else {
          startRound(round + 1);
        }
      }, 1000);
    },
    [clearTimers, round, startRound]
  );

  const submitDigits = useCallback(
    (digits: string) => {
      if (phase !== 'memory-input') return;
      let matchCount = 0;
      for (let i = 0; i < 6; i++) {
        if (digits[i] === targetDigits[i]) matchCount++;
      }
      if (matchCount === 6) {
        advanceAfterFeedback(true, `완벽해요! (${targetDigits}) +20점`, 20);
      } else if (matchCount >= 3) {
        const pts = Math.round((matchCount / 6) * 16);
        advanceAfterFeedback(
          true,
          `아깝다! ${matchCount}/6자리 일치 (정답: ${targetDigits}) +${pts}점`,
          pts
        );
      } else {
        advanceAfterFeedback(false, `놓쳤어요! 정답은 ${targetDigits}`, 0);
      }
    },
    [phase, targetDigits, advanceAfterFeedback]
  );

  const handleDigitPress = useCallback(
    (num: string) => {
      if (phase !== 'memory-input') return;
      if (userDigits.length >= 6) return;
      const next = userDigits + num;
      setUserDigits(next);
      if (next.length === 6) {
        timerRef.current = setTimeout(() => {
          submitDigits(next);
        }, 120);
      }
    },
    [phase, userDigits, submitDigits]
  );

  useEffect(() => {
    if (phase !== 'memory-input') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigitPress(e.key);
      } else if (e.key === 'Backspace') {
        setUserDigits((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && userDigits.length > 0) {
        submitDigits(userDigits);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, userDigits, handleDigitPress, submitDigits]);

  useEffect(() => {
    if (phase !== 'stroop-play') return;
    const started = performance.now();
    const id = setInterval(() => {
      const elapsed = performance.now() - started;
      const remaining = Math.max(0, 2000 - elapsed);
      setStroopTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(id);
        intervalRef.current = null;
        advanceAfterFeedback(false, '시간 초과! (2초 안에 눌러야 해요)', 0);
      }
    }, 30);
    intervalRef.current = id;
    return () => {
      clearInterval(id);
      if (intervalRef.current === id) {
        intervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const handleStroopAnswer = (userSaysMatch: boolean) => {
    if (phase !== 'stroop-play' || !stroop) return;
    clearTimers();
    if (userSaysMatch === stroop.isMatch) {
      const bonus = stroopTimeLeft >= 1000 ? 20 : 16;
      advanceAfterFeedback(true, `정확해요! +${bonus}점`, bonus);
    } else {
      advanceAfterFeedback(false, '틀렸어요! 글자 색상을 잘 보세요', 0);
    }
  };

  const handleReactionTap = () => {
    if (phase === 'reaction-wait') {
      clearTimers();
      setPhase('reaction-early');
      timerRef.current = setTimeout(() => {
        setPhase('reaction-wait');
        const delay = 1500 + Math.floor(Math.random() * 2000);
        timerRef.current = setTimeout(() => {
          reactionStartRef.current = performance.now();
          setPhase('reaction-go');
        }, delay);
      }, 1100);
      return;
    }

    if (phase === 'reaction-go') {
      clearTimers();
      const ms = Math.round(performance.now() - reactionStartRef.current);
      setReactionMs(ms);
      let pts = 6;
      if (ms <= 230) pts = 20;
      else if (ms <= 290) pts = 17;
      else if (ms <= 360) pts = 14;
      else if (ms <= 450) pts = 10;

      advanceAfterFeedback(ms <= 360, `반응속도 ${ms}ms! (+${pts}점)`, pts);
    }
  };

  // ===== 게임 오버 → 결과 카드 =====
  if (phase === 'gameover') {
    const res = calculateBrainAgeResult(score);
    return (
      <ResultCard
        result={{
          testTitle: '스마트폰 도파민 & 실제 뇌 나이 측정기',
          testSlug: 'brain-age',
          score: res.brainAge,
          customScoreDisplay: `뇌 나이 ${res.brainAge}세`,
          grade: res.grade,
          percentile: res.percentile,
          comment: `${res.comment}${reactionMs ? ` (반응속도 ${reactionMs}ms)` : ''}`,
          gradeEmoji: res.icon,
          customShareText: `내 실제 뇌 나이 ${res.brainAge}세 나옴 🧠 숏폼 끊어야 되나... 너는 몇 살 나옴? 👉`,
        }}
        onRetry={() => {
          clearTimers();
          setPhase('idle');
        }}
      />
    );
  }

  // ===== 시작 화면 =====
  if (phase === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center py-10 sm:py-14 animate-fade-in-up">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center mb-5 shadow-lg shadow-indigo-200 animate-float">
          <Smartphone className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-3 text-center">
          스마트폰 도파민 &amp; 실제 뇌 나이 측정기
        </h2>
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 mb-8 max-w-sm w-full text-xs sm:text-sm text-slate-600 space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-indigo-600">1~2라운드</span>
            <span>0.8초 순간 숫자 6자리 기억하기</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-purple-600">3~4라운드</span>
            <span>글자 의미 vs 실제 색상 2초 O/X</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-emerald-600">5라운드</span>
            <span>초록색 신호 순발력 터치 테스트</span>
          </div>
        </div>
        <button
          onClick={startGame}
          className="inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-200 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          측정 시작하기
        </button>
      </div>
    );
  }

  // ===== 진행 화면 =====
  return (
    <div className="max-w-md mx-auto py-4">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((r) => (
            <span
              key={r}
              className={`h-2 w-7 rounded-full transition-all duration-300 ${
                r < round
                  ? 'bg-emerald-500'
                  : r === round
                  ? 'bg-indigo-600 w-9'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
        <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
          라운드 {round} / 5
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-lg p-6 min-h-[320px] flex flex-col items-center justify-center">
        {/* 피드백 화면 */}
        {phase === 'round-feedback' && feedback && (
          <div className="text-center animate-scale-in">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3 ${
                feedback.ok
                  ? 'bg-emerald-50 text-emerald-500'
                  : 'bg-rose-50 text-rose-500'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="w-9 h-9" />
              ) : (
                <XCircle className="w-9 h-9" />
              )}
            </div>
            <p
              className={`text-lg font-bold ${
                feedback.ok ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              {feedback.text}
            </p>
          </div>
        )}

        {/* Round 1~2: 숫자 기억 준비 */}
        {phase === 'memory-ready' && (
          <div className="text-center animate-fade-in-up">
            <p className="text-sm font-semibold text-indigo-600 mb-2">
              {round}라운드 · 순간 기억력
            </p>
            <p className="text-xl font-bold text-slate-800 inline-flex items-center gap-2 justify-center flex-wrap">
              <Eye className="w-5 h-5 text-indigo-500" />
              잠시 후 숫자 6자리가 0.8초간 나와요!
            </p>
          </div>
        )}

        {/* Round 1~2: 숫자 0.8초 노출 */}
        {phase === 'memory-show' && (
          <div className="text-center animate-scale-in">
            <p className="text-xs text-slate-400 mb-3">지금 외우세요!</p>
            <div className="text-4xl sm:text-5xl font-black tracking-[0.22em] text-indigo-600 bg-indigo-50 px-6 py-4 rounded-2xl border border-indigo-100 select-none">
              {targetDigits}
            </div>
          </div>
        )}

        {/* Round 1~2: 숫자 입력 */}
        {phase === 'memory-input' && (
          <div className="w-full max-w-xs text-center animate-fade-in-up">
            <p className="text-sm font-bold text-slate-700 mb-3">
              기억한 6자리 숫자를 입력하세요
            </p>
            <div className="flex justify-center gap-2 mb-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`w-10 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-extrabold transition-all ${
                    userDigits[idx]
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-300'
                  }`}
                >
                  {userDigits[idx] || '•'}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleDigitPress(n)}
                  className="py-3 bg-slate-100 hover:bg-slate-200 active:scale-95 rounded-xl font-bold text-lg text-slate-800 transition-all cursor-pointer"
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setUserDigits((prev) => prev.slice(0, -1))}
                className="py-3 bg-rose-50 hover:bg-rose-100 active:scale-95 rounded-xl font-bold text-sm text-rose-600 transition-all cursor-pointer inline-flex items-center justify-center gap-1"
              >
                <Delete className="w-4 h-4" />
                지움
              </button>
              <button
                type="button"
                onClick={() => handleDigitPress('0')}
                className="py-3 bg-slate-100 hover:bg-slate-200 active:scale-95 rounded-xl font-bold text-lg text-slate-800 transition-all cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => submitDigits(userDigits)}
                disabled={userDigits.length === 0}
                className="py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 active:scale-95 rounded-xl font-bold text-sm text-white transition-all cursor-pointer"
              >
                확인
              </button>
            </div>
          </div>
        )}

        {/* Round 3~4: 스트룹 준비 */}
        {phase === 'stroop-ready' && (
          <div className="text-center animate-fade-in-up">
            <p className="text-sm font-semibold text-purple-600 mb-2">
              {round}라운드 · 색깔 함정 판별
            </p>
            <p className="text-lg font-bold text-slate-800 leading-relaxed">
              글자 <strong>의미</strong>와 <strong>실제 색깔</strong>이 같으면 O,
              <br />
              다르면 X를 2초 안에 누르세요!
            </p>
          </div>
        )}

        {/* Round 3~4: 스트룹 플레이 */}
        {phase === 'stroop-play' && stroop && (
          <div className="w-full text-center animate-scale-in">
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-6">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-rose-500 transition-all duration-75"
                style={{ width: `${(stroopTimeLeft / 2000) * 100}%` }}
              />
            </div>

            <p className="text-xs text-slate-400 mb-2">글자와 색깔이 일치하나요?</p>
            <div
              className="text-6xl font-black my-6 select-none"
              style={{ color: stroop.colorHex }}
            >
              {stroop.text}
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => handleStroopAnswer(true)}
                className="py-4 bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 text-emerald-700 rounded-2xl text-xl font-black active:scale-95 transition-all cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Circle className="w-6 h-6" strokeWidth={3} />
                일치
              </button>
              <button
                type="button"
                onClick={() => handleStroopAnswer(false)}
                className="py-4 bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-600 rounded-2xl text-xl font-black active:scale-95 transition-all cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <X className="w-6 h-6" strokeWidth={3} />
                다름
              </button>
            </div>
          </div>
        )}

        {/* Round 5: 반응속도 */}
        {(phase === 'reaction-wait' ||
          phase === 'reaction-go' ||
          phase === 'reaction-early') && (
          <button
            type="button"
            onClick={handleReactionTap}
            className={`w-full h-64 rounded-2xl flex flex-col items-center justify-center text-white font-bold transition-colors select-none cursor-pointer active:scale-[0.99] ${
              phase === 'reaction-go'
                ? 'bg-emerald-500 shadow-lg shadow-emerald-200'
                : phase === 'reaction-early'
                ? 'bg-amber-500'
                : 'bg-rose-500'
            }`}
          >
            <span className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mb-4">
              {phase === 'reaction-go' ? (
                <Zap className="w-9 h-9" />
              ) : phase === 'reaction-early' ? (
                <AlertCircle className="w-9 h-9" />
              ) : (
                <Hand className="w-9 h-9" />
              )}
            </span>
            <span className="text-xl font-extrabold">
              {phase === 'reaction-go'
                ? '지금 터치하세요!'
                : phase === 'reaction-early'
                ? '너무 빨라요! 다시 대기...'
                : '초록색이 되면 터치하세요'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
