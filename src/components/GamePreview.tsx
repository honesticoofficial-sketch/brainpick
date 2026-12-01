import { Heart, Zap, Sparkles } from 'lucide-react';
import {
  ProBaseballSVG,
  ProSingleBatSVG,
} from '@/tests/number-baseball/BaseballArtwork';

export default function GamePreview({ slug }: { slug: string }) {
  if (slug === 'visual-memory') {
    const lit = new Set([1, 3, 5, 7]);
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-600 p-2.5 flex flex-col items-center justify-center relative overflow-hidden select-none">
        <div className="absolute top-2 left-2.5 flex items-center gap-0.5">
          <Heart className="w-2.5 h-2.5 text-rose-300 fill-rose-300" />
          <Heart className="w-2.5 h-2.5 text-rose-300 fill-rose-300" />
          <Heart className="w-2.5 h-2.5 text-rose-300 fill-rose-300" />
        </div>
        <div className="grid grid-cols-3 gap-1 bg-white/15 p-1.5 rounded-lg backdrop-blur-xs">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 sm:w-5 sm:h-5 rounded-[4px] ${
                lit.has(i) ? 'bg-white shadow-xs' : 'bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'brain-age') {
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 p-2.5 flex items-center justify-center gap-1.5 relative overflow-hidden select-none">
        <div className="bg-white rounded-lg px-2 py-1.5 shadow-sm text-center">
          <div className="text-[8px] text-slate-400 font-bold">0.8초</div>
          <div className="text-[11px] font-black tracking-wider text-indigo-600">
            4829
          </div>
        </div>
        <div className="bg-white rounded-lg px-2 py-1.5 shadow-sm text-center">
          <div className="text-[8px] text-slate-400 font-bold">O / X</div>
          <div className="text-[11px] font-black text-rose-500">파랑</div>
        </div>
        <div className="bg-emerald-400 text-white rounded-lg px-2 py-1.5 shadow-sm flex flex-col items-center">
          <Zap className="w-3 h-3" />
          <div className="text-[8px] font-black">터치</div>
        </div>
      </div>
    );
  }

  if (slug === 'sudoku') {
    const sampleNums = ['5', '', '8', '', '3', '1', '9', '', '4'];
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 p-2.5 flex items-center justify-center relative overflow-hidden select-none">
        <div className="bg-white/95 rounded-lg p-1.5 shadow-md grid grid-cols-3 gap-0.5 border border-white/60">
          {sampleNums.map((n, i) => (
            <div
              key={i}
              className={`w-5 h-5 sm:w-6 sm:h-6 rounded-[3px] flex items-center justify-center text-[10px] sm:text-xs font-extrabold ${
                i === 4
                  ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-500'
                  : n
                  ? 'bg-slate-100 text-slate-800'
                  : 'bg-slate-50 text-transparent'
              }`}
            >
              {n || '0'}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'connections') {
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-br from-violet-600 via-indigo-600 to-amber-500 p-2.5 flex flex-col items-center justify-center gap-1 relative overflow-hidden select-none">
        <div className="w-full max-w-[138px] bg-amber-300 text-amber-950 rounded-md py-1 px-2 text-center shadow-xs">
          <div className="text-[8px] sm:text-[9px] font-black leading-tight">
            가을 제철 열매
          </div>
          <div className="text-[7px] font-bold opacity-80">배 · 감 · 밤 · 대추</div>
        </div>
        <div className="w-full max-w-[138px] grid grid-cols-4 gap-1">
          {['사과', '유감', '달', '별', '바닥', '수건', '죄송', '유성'].map(
            (w, idx) => (
              <div
                key={w}
                className={`rounded-[4px] py-1 text-center text-[8px] font-extrabold shadow-2xs ${
                  idx === 0 || idx === 6
                    ? 'bg-slate-900 text-white'
                    : 'bg-white/95 text-slate-800'
                }`}
              >
                {w}
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  if (slug === 'brain-merge') {
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-2.5 flex items-center justify-center relative overflow-hidden select-none">
        <div className="w-[106px] h-[74px] bg-white/95 rounded-lg border-2 border-white/80 shadow-md relative overflow-hidden flex flex-col justify-end p-1.5">
          <div className="absolute top-2.5 inset-x-1.5 border-t border-dashed border-rose-400/70" />
          <div className="w-3.5 h-3.5 rounded-full bg-sky-400 border border-sky-600 mx-auto mb-auto mt-0.5 shadow-2xs" />
          <div className="flex items-end justify-center gap-0.5">
            <div className="w-6 h-6 rounded-full bg-amber-300 border border-amber-500 flex items-center justify-center text-[8px] font-black text-amber-950">
              3
            </div>
            <div className="w-8 h-8 rounded-full bg-violet-300 border border-violet-500 flex items-center justify-center text-[9px] font-black text-violet-950">
              6
            </div>
            <div className="w-5 h-5 rounded-full bg-emerald-300 border border-emerald-500 flex items-center justify-center text-[7px] font-black text-emerald-950">
              2
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'random-life') {
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-br from-rose-500 via-fuchsia-600 to-indigo-700 p-2.5 flex items-center justify-center relative overflow-hidden select-none">
        <div className="w-full max-w-[138px] bg-white/95 rounded-xl p-2 shadow-md space-y-1">
          <div className="flex items-center justify-between text-[8px] font-extrabold text-indigo-700">
            <span>스위스 · 금수저</span>
            <span className="px-1.5 py-0.2 rounded-full bg-indigo-100">60세+</span>
          </div>
          <div className="text-[10px] font-black text-slate-800 truncate">
            전설의 투자가
          </div>
          <div className="grid grid-cols-3 gap-1 pt-0.5">
            <div className="h-1.5 rounded-full bg-amber-400" />
            <div className="h-1.5 rounded-full bg-rose-400" />
            <div className="h-1.5 rounded-full bg-indigo-500" />
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'color-sense') {
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-br from-teal-500 via-emerald-500 to-lime-500 p-2.5 flex items-center justify-center relative overflow-hidden select-none">
        <div className="bg-white/90 p-1.5 rounded-xl shadow-md grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="w-4 h-4 sm:w-5 sm:h-5 rounded-[4px]"
              style={{
                backgroundColor: idx === 4 ? '#6ee7b7' : '#10b981',
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'pirate-survival') {
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-b from-slate-900 via-indigo-950 to-orange-500/80 p-2 flex items-center justify-center relative overflow-hidden select-none">
        <svg viewBox="0 0 160 100" className="w-full h-full">
          <circle cx="122" cy="28" r="14" fill="#fcd34d" opacity="0.85" />
          <g transform="translate(80, 62)">
            <path d="M -28 0 L 30 0 L 22 12 L -20 12 Z" fill="#451a03" />
            <line x1="-2" y1="0" x2="-2" y2="-36" stroke="#1c0a00" strokeWidth="2.5" />
            <path d="M -14 -32 L 12 -28 L 8 -6 L -16 -8 Z" fill="#fef3c7" />
            <path d="M -2 -36 L 14 -33 L -2 -30 Z" fill="#dc2626" />
          </g>
          <path d="M 0 68 Q 20 62 40 68 T 80 68 T 120 68 T 160 68 L 160 100 L 0 100 Z" fill="#0f2433" />
        </svg>
      </div>
    );
  }

  if (slug === 'number-baseball') {
    return (
      <div className="w-full aspect-[16/10] bg-gradient-to-b from-sky-500 via-emerald-600 to-green-800 p-2.5 flex flex-col items-center justify-center relative overflow-hidden select-none">
        <svg
          viewBox="0 0 200 125"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <path d="M 0 42 Q 100 28 200 42 L 200 125 L 0 125 Z" fill="#15803d" opacity="0.55" />
          <path d="M 18 125 Q 100 68 182 125 Z" fill="#b45309" opacity="0.3" />
          <path
            d="M 16 125 Q 100 66 184 125"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </svg>

        <div className="pointer-events-none absolute -left-0.5 bottom-0.5 -rotate-[26deg] drop-shadow-md">
          <ProSingleBatSVG className="w-11 h-22 sm:w-12 sm:h-24" idPrefix="preview-bat" />
        </div>

        <div className="pointer-events-none absolute right-1.5 top-1.5 drop-shadow-md">
          <ProBaseballSVG className="w-9 h-9 sm:w-10 sm:h-10" idPrefix="preview-ball" />
        </div>

        <div className="relative z-10 bg-white/95 border border-white rounded-xl px-2.5 py-2 shadow-md flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1">
            {['4', '8', '2', '?'].map((ch, idx) => (
              <div
                key={idx}
                className={`w-6 h-7 sm:w-7 sm:h-8 rounded-md flex items-center justify-center text-xs font-black shadow-2xs ${
                  ch === '?'
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-200'
                    : 'bg-slate-100 text-slate-800 border border-slate-200'
                }`}
              >
                {ch}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 px-0.5">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              2S
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-black">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              1B
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[9px] font-black">
              OUT
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'last-frequency') {
    return (
      <div className="w-full aspect-[16/10] bg-[#0b0c10] p-2 flex items-center justify-center relative overflow-hidden select-none">
        <svg viewBox="0 0 200 125" className="w-full h-full">
          <defs>
            <radialGradient id="lfGlow" cx="38%" cy="68%" r="48%">
              <stop offset="0%" stopColor="#ff9d42" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#ff9d42" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#ff9d42" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="18" y="14" width="164" height="98" fill="#13151b" stroke="#2d323e" strokeWidth="2" />
          <line x1="18" y1="62" x2="182" y2="62" stroke="#2a2f3a" strokeWidth="3" />
          <line x1="142" y1="112" x2="160" y2="62" stroke="#474e5e" strokeWidth="2" />

          <rect x="20" y="64" width="160" height="46" fill="url(#lfGlow)" />

          <rect x="44" y="48" width="26" height="12" fill="#232732" />
          <rect x="49" y="40" width="16" height="8" fill="#3a404f" />
          <circle cx="53" cy="44" r="1.5" fill="#ff9d42" />
          <path
            d="M 88 38 L 96 38 L 100 30 L 105 46 L 110 34 L 114 40 L 122 38"
            fill="none"
            stroke="#ff9d42"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="88" y="25" fill="#ff9d42" fontSize="9" fontWeight="800" fontFamily="monospace">
            93.7 MHz
          </text>

          <path d="M 68 108 L 84 108 L 76 92 Z" fill="#ff9d42" />
          <path d="M 72 108 L 80 108 L 76 98 Z" fill="#fef08a" />

          <g>
            {/* 옷 입은 목탄화 아빠 실루엣 */}
            <ellipse cx="52" cy="73" rx="3.1" ry="3.5" fill="#181b22" stroke="#ff9d42" strokeWidth="0.9" />
            <path d="M 46 77 L 58 77 L 57 96 L 47 96 Z" fill="#1e222b" stroke="#ff9d42" strokeWidth="0.8" />
            <path d="M 47 95 L 51 95 L 50.5 108 L 46.5 108 Z" fill="#151820" />
            <path d="M 53 95 L 57 95 L 57.5 108 L 53.5 108 Z" fill="#151820" />
            {/* 옷 입은 어린 딸 실루엣 */}
            <ellipse cx="39" cy="88" rx="2.3" ry="2.5" fill="#181b22" stroke="#ff9d42" strokeWidth="0.7" />
            <path d="M 35.5 91 L 42.5 91 L 43 102 L 35 102 Z" fill="#23202a" stroke="#ff9d42" strokeWidth="0.6" />
            <path d="M 36.5 102 L 38.5 102 L 38.5 108 L 36.5 108 Z" fill="#151820" />
            <path d="M 39.5 102 L 41.5 102 L 41.5 108 L 39.5 108 Z" fill="#151820" />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full aspect-[16/10] bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white">
      <Sparkles className="w-8 h-8 opacity-85" />
    </div>
  );
}
