import { Heart, Zap, Sparkles } from 'lucide-react';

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
      <div className="w-full aspect-[16/10] bg-gradient-to-br from-[#0B172A] via-[#132B47] to-[#065F46] p-2.5 flex flex-col items-center justify-center relative overflow-hidden select-none">
        {/* 스타디움 서치라이트 & 그라운드 라인 장식 SVG */}
        <svg
          viewBox="0 0 200 125"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="nbSpotLeft" cx="15%" cy="10%" r="70%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nbSpotRight" cx="88%" cy="15%" r="65%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="nbBatWood" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="45%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>

          <rect width="200" height="125" fill="url(#nbSpotLeft)" />
          <rect width="200" height="125" fill="url(#nbSpotRight)" />

          {/* 하단 야구장 내야 다이아몬드 라인 */}
          <path
            d="M 10 125 Q 100 78 190 125"
            fill="none"
            stroke="#34d399"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* 좌측 역동적인 야구 배트 & 스윙 궤적 */}
          <path
            d="M 10 88 Q 22 44 52 24"
            fill="none"
            stroke="#fbbf24"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
          <g transform="translate(26, 62) rotate(-32)">
            {/* 배트 손잡이 놉 */}
            <ellipse cx="0" cy="36" rx="3.4" ry="2" fill="#451a03" />
            {/* 그립 테이프 */}
            <rect x="-2.1" y="14" width="4.2" height="22" rx="1.5" fill="#1e293b" />
            <line x1="-2.1" y1="20" x2="2.1" y2="23" stroke="#64748b" strokeWidth="1" />
            <line x1="-2.1" y1="26" x2="2.1" y2="29" stroke="#64748b" strokeWidth="1" />
            {/* 배트 배럴 */}
            <path
              d="M -2.2 14 L -4.8 -28 Q -4.8 -34 0 -34 Q 4.8 -34 4.8 -28 L 2.2 14 Z"
              fill="url(#nbBatWood)"
              stroke="#fef3c7"
              strokeOpacity="0.5"
              strokeWidth="0.8"
            />
            {/* 배트 광택 */}
            <line
              x1="-1.5"
              y1="-27"
              x2="-0.8"
              y2="6"
              stroke="#ffffff"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>

          {/* 우측 상단 날아오는 야구공 & 속도선 */}
          <line
            x1="142"
            y1="26"
            x2="156"
            y2="24"
            stroke="#e2e8f0"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="146"
            y1="33"
            x2="158"
            y2="31"
            stroke="#e2e8f0"
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <g transform="translate(172, 26) rotate(14)">
            <circle cx="0" cy="0" r="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="-3" cy="-4" r="11" fill="#ffffff" opacity="0.7" />
            {/* 야구공 빨간 실밥 */}
            <path
              d="M -7 -10 Q -2 0 -7 10"
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M 7 -10 Q 2 0 7 10"
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* 실밥 땀 */}
            <path
              d="M -8.5 -6 L -4.5 -5 M -7.5 0 L -3.5 0 M -8.5 6 L -4.5 5 M 8.5 -6 L 4.5 -5 M 7.5 0 L 3.5 0 M 8.5 6 L 4.5 5"
              stroke="#ef4444"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>
        </svg>

        {/* 중앙 전광판 카드 */}
        <div className="relative z-10 bg-slate-900/90 border border-white/20 rounded-xl px-2.5 py-2 shadow-xl backdrop-blur-xs flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1">
            {['4', '8', '2', '?'].map((ch, idx) => (
              <div
                key={idx}
                className={`w-6 h-7 sm:w-7 sm:h-8 rounded-md flex items-center justify-center text-xs font-black shadow-sm ${
                  ch === '?'
                    ? 'bg-emerald-500 text-white ring-2 ring-emerald-300/80'
                    : 'bg-slate-800 text-amber-300 border border-slate-600/80'
                }`}
              >
                {ch}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1.5 px-1">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9px] font-black">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              2S
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[9px] font-black">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              1B
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-slate-700/90 text-slate-300 text-[9px] font-black">
              OUT
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full aspect-[16/10] bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white">
      <Sparkles className="w-8 h-8 opacity-85" />
    </div>
  );
}
