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

  return (
    <div className="w-full aspect-[16/10] bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white">
      <Sparkles className="w-8 h-8 opacity-85" />
    </div>
  );
}
