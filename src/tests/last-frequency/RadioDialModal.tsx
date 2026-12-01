'use client';

import { useEffect, useMemo } from 'react';
import { Radio, BatteryCharging, Zap, Lock, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import type { FrequencyState } from './types';
import { soundManager } from './soundManager';

interface RadioDialModalProps {
  frequency: FrequencyState;
  radioBattery: number;
  radioUpgraded: boolean;
  generatorPowered: boolean;
  onChangeDial: (mhz: number) => void;
  onReceiveClue: (clueId: string) => void;
  onHearDecoy: (decoyId: string, isRaiderBait: boolean) => void;
  onClose: () => void;
}

export default function RadioDialModal({
  frequency,
  radioBattery,
  radioUpgraded,
  generatorPowered,
  onChangeDial,
  onReceiveClue,
  onHearDecoy,
  onClose,
}: RadioDialModalProps) {
  const hasPower = generatorPowered || radioBattery > 0;
  const lockRadius = radioUpgraded ? 0.3 : 0.2;

  const nearestSignal = useMemo(() => {
    const dial = frequency.currentDialMhz;
    let bestDist = 999;
    let matchedClue = null as (typeof frequency.realClues)[number] | null;
    let matchedDecoy = null as (typeof frequency.decoys)[number] | null;

    // 현재 단계 + 이미 수신한 단서 체크
    for (const c of frequency.realClues) {
      if (c.stage > frequency.cluesFound + 1 && !c.received) continue;
      const dist = Math.abs(c.freq - dial);
      if (dist < bestDist) {
        bestDist = dist;
        matchedClue = c;
        matchedDecoy = null;
      }
    }
    for (const d of frequency.decoys) {
      const dist = Math.abs(d.freq - dial);
      if (dist < bestDist) {
        bestDist = dist;
        matchedDecoy = d;
        matchedClue = null;
      }
    }

    const strength = hasPower ? Math.max(0, Math.min(1, 1 - bestDist / 1.8)) : 0;
    const isLocked = hasPower && bestDist <= lockRadius;

    return { strength, isLocked, matchedClue, matchedDecoy };
  }, [frequency, hasPower, lockRadius]);

  useEffect(() => {
    if (!hasPower) {
      soundManager.stopRadioNoise();
      return;
    }
    soundManager.playRadioNoiseUpdate(nearestSignal.strength);
  }, [hasPower, nearestSignal.strength]);

  useEffect(() => {
    return () => {
      soundManager.stopRadioNoise();
    };
  }, []);

  const stepDial = (delta: number) => {
    const next = Math.max(88.5, Math.min(108.0, Number((frequency.currentDialMhz + delta).toFixed(1))));
    onChangeDial(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#14161b] border border-zinc-700 text-zinc-100 rounded-2xl max-w-lg w-full p-4 sm:p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#ff9d42]/15 border border-[#ff9d42]/40 text-[#ff9d42] flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-black text-zinc-100">
                단파 라디오 주파수 탐색
              </h3>
              <p className="text-[11px] text-zinc-400">
                88.5 ~ 108.0 MHz 사이를 맞춰 가족의 단서를 찾으세요
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 전원 상태 바 */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 mb-3 text-xs">
          <div className="flex items-center gap-2">
            {generatorPowered ? (
              <span className="inline-flex items-center gap-1 text-[#ff9d42] font-bold">
                <Zap className="w-3.5 h-3.5" />
                발전기 전력 공급 중 (무한 가동)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-zinc-300 font-bold">
                <BatteryCharging className="w-3.5 h-3.5 text-amber-400" />
                건전지 잔량: {radioBattery}%
              </span>
            )}
          </div>
          <span className="text-[11px] text-zinc-400">
            수신 단서 {frequency.cluesFound}/4
          </span>
        </div>

        {/* 아날로그 주파수 창 */}
        <div className="bg-[#0b0c0f] border border-zinc-800 rounded-xl p-4 mb-3">
          <div className="flex items-end justify-between mb-2">
            <div>
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                FM FREQUENCY
              </span>
              <div className="text-3xl font-black font-mono text-[#ff9d42] tabular-nums">
                {frequency.currentDialMhz.toFixed(1)}{' '}
                <span className="text-sm font-bold text-zinc-400">MHz</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold text-zinc-400 mb-1">신호 감도</div>
              <div className="flex items-center gap-1">
                {[0.2, 0.4, 0.6, 0.8, 0.92].map((th, idx) => (
                  <span
                    key={idx}
                    className={`w-2 rounded-xs transition-all ${
                      nearestSignal.strength >= th
                        ? 'bg-[#ff9d42]'
                        : 'bg-zinc-800'
                    }`}
                    style={{ height: `${8 + idx * 3}px` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 슬라이더 */}
          <input
            type="range"
            min={88.5}
            max={108.0}
            step={0.1}
            disabled={!hasPower}
            value={frequency.currentDialMhz}
            onChange={(e) => onChangeDial(Number(e.target.value))}
            className="w-full accent-[#ff9d42] cursor-pointer mb-2.5"
          />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!hasPower}
                onClick={() => stepDial(-1.0)}
                className="px-2 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 disabled:opacity-40 cursor-pointer"
              >
                -1.0
              </button>
              <button
                type="button"
                disabled={!hasPower}
                onClick={() => stepDial(-0.1)}
                className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 disabled:opacity-40 cursor-pointer"
              >
                -0.1
              </button>
            </div>
            <span className="text-[11px] text-zinc-500">
              {radioUpgraded ? '무전 증폭기 장착됨 (넓은 수신폭)' : '감도가 높은 주파수를 찾으세요'}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!hasPower}
                onClick={() => stepDial(0.1)}
                className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 disabled:opacity-40 cursor-pointer"
              >
                +0.1
              </button>
              <button
                type="button"
                disabled={!hasPower}
                onClick={() => stepDial(1.0)}
                className="px-2 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 disabled:opacity-40 cursor-pointer"
              >
                +1.0
              </button>
            </div>
          </div>
        </div>

        {/* 수신 결과 창 */}
        <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 p-3.5 mb-3 min-h-[108px]">
          {!hasPower ? (
            <div className="text-center py-3 text-rose-400 text-xs font-bold">
              건전지가 모두 소진되었습니다. 밤 수색으로 건전지를 구하거나 발전기를 가동하세요.
            </div>
          ) : nearestSignal.isLocked && nearestSignal.matchedClue ? (
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-black text-[#ff9d42]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  신호 포착: {nearestSignal.matchedClue.title}
                </span>
                {!nearestSignal.matchedClue.received && (
                  <button
                    type="button"
                    onClick={() => onReceiveClue(nearestSignal.matchedClue!.id)}
                    className="px-3 py-1 rounded-lg bg-[#ff9d42] text-zinc-950 text-xs font-black hover:opacity-90 cursor-pointer"
                  >
                    단서 기록하기
                  </button>
                )}
              </div>
              <p className="text-xs text-zinc-200 leading-relaxed">
                {nearestSignal.matchedClue.received
                  ? nearestSignal.matchedClue.clueText
                  : '지지직... 뚜렷한 사람의 목소리가 잡혔습니다! [단서 기록하기]를 눌러 내용을 해독하세요.'}
              </p>
            </div>
          ) : nearestSignal.isLocked && nearestSignal.matchedDecoy ? (
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-black text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  신호 감지: {nearestSignal.matchedDecoy.title}
                </span>
                {!nearestSignal.matchedDecoy.heard && (
                  <button
                    type="button"
                    onClick={() =>
                      onHearDecoy(
                        nearestSignal.matchedDecoy!.id,
                        nearestSignal.matchedDecoy!.isRaiderBait
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-zinc-100 text-xs font-bold cursor-pointer"
                  >
                    내용 확인
                  </button>
                )}
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {nearestSignal.matchedDecoy.heard
                  ? nearestSignal.matchedDecoy.message
                  : '정체불명의 송신이 들려옵니다. 내용 확인 시 주의가 필요합니다.'}
              </p>
            </div>
          ) : (
            <div className="text-xs text-zinc-400 leading-relaxed flex items-center justify-center h-16 text-center">
              {nearestSignal.strength > 0.45
                ? '지지직... 아주 미세한 음성 신호가 가까워지고 있습니다! 0.1 MHz 단위로 맞춰보세요.'
                : '거친 백색 소음만 들립니다. 다이얼을 천천히 돌리며 신호 감도 막대를 확인하세요.'}
            </div>
          )}
        </div>

        {/* 수신 완료 단서 수첩 */}
        <div className="space-y-1.5 max-h-32 overflow-y-auto">
          <div className="text-[11px] font-bold text-zinc-400">해독된 가족 주파수 기록</div>
          {frequency.realClues.map((c) => (
            <div
              key={c.id}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] border flex items-start gap-2 ${
                c.received
                  ? 'bg-zinc-900 border-[#ff9d42]/30 text-zinc-200'
                  : 'bg-zinc-950/60 border-zinc-800/70 text-zinc-500'
              }`}
            >
              {c.received ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#ff9d42] shrink-0 mt-0.5" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-zinc-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold">
                  {c.received ? `${c.freq.toFixed(1)} MHz · ${c.title}` : `단서 #${c.stage} (미수신)`}
                </div>
                {c.received && <p className="text-zinc-400 mt-0.5">{c.clueText}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
