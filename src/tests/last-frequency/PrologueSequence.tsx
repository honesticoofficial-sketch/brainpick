'use client';

import { useEffect, useState } from 'react';
import { PhoneOff, ArrowRight, Volume2 } from 'lucide-react';
import { soundManager } from './soundManager';

interface PrologueStep {
  title: string;
  lines: string[];
  isPhoneCall?: boolean;
}

const PROLOGUE_STEPS: PrologueStep[] = [
  {
    title: '오후 6시 42분 · 마지막 통화',
    lines: [
      '도시 전역에 공습 사이렌이 울려 퍼진 지 3분째.',
      '하늘을 찢는 섬광과 함께 모든 기지국이 무너지기 직전, 수화기 너머로 떨리는 목소리가 들려왔다.',
      '"여보...! 들려요? 우리 꼭 살아남아서 다시 만나야 해... 아이들 손 놓지 말고..."',
      '— 치지직... 뚜— 뚜— 뚜—',
    ],
    isPhoneCall: true,
  },
  {
    title: '모든 주파수가 끊긴 밤',
    lines: [
      '불과 몇 분 만에 익숙했던 도시는 잿빛 폐허로 변했다.',
      '무너진 도로 너머에서 약탈자들의 험악한 고함 소리가 가까워져 온다.',
      '당신은 지금 당장 곁에 남은 가족과 함께 숨어들 은신처를 정해야 한다.',
      '언젠가 다시 잡힐 그 마지막 주파수를 믿고, 오늘 밤을 살아남아야 한다.',
    ],
  },
];

export default function PrologueSequence({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const step = PROLOGUE_STEPS[stepIdx];
  const fullText = step.lines.join('\n\n');
  const finishedTyping = charCount >= fullText.length;

  useEffect(() => {
    soundManager.init();
    if (stepIdx === 0) {
      soundManager.playSirenAndBlast();
    } else {
      soundManager.playPhoneDisconnect();
    }
  }, [stepIdx]);

  useEffect(() => {
    if (charCount >= fullText.length) return;
    const id = setTimeout(() => {
      setCharCount((c) => c + 1);
      if (charCount % 3 === 0) {
        soundManager.playTypewriterTick();
      }
    }, 26);
    return () => clearTimeout(id);
  }, [charCount, fullText.length]);

  const handleAdvance = () => {
    if (!finishedTyping) {
      setCharCount(fullText.length);
      return;
    }
    if (stepIdx < PROLOGUE_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
      setCharCount(0);
    } else {
      onComplete();
    }
  };

  return (
    <div className="bg-[#08090b] text-zinc-100 rounded-2xl border border-zinc-800 p-6 sm:p-10 min-h-[420px] flex flex-col justify-between shadow-2xl">
      <div>
        <div className="flex items-center justify-between gap-2 mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-[11px] font-bold text-[#ff9d42]">
            {step.isPhoneCall ? (
              <PhoneOff className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
            {step.title}
          </span>

          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-bold text-zinc-500 hover:text-zinc-300 cursor-pointer"
          >
            프롤로그 건너뛰기
          </button>
        </div>

        <div className="whitespace-pre-line font-medium text-sm sm:text-base leading-relaxed text-zinc-200 min-h-[200px]">
          {fullText.slice(0, charCount)}
          {!finishedTyping && (
            <span className="inline-block w-2 h-4 bg-[#ff9d42] ml-1 animate-pulse align-middle" />
          )}
        </div>
      </div>

      <div className="flex justify-end pt-6">
        <button
          type="button"
          onClick={handleAdvance}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff9d42] hover:opacity-90 text-zinc-950 font-black text-sm cursor-pointer transition-opacity"
        >
          <span>
            {!finishedTyping
              ? '전체 문장 보기'
              : stepIdx < PROLOGUE_STEPS.length - 1
              ? '다음 장면'
              : '은신처 선택으로 이동'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
