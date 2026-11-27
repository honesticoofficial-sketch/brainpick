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

  return (
    <div className="w-full aspect-[16/10] bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white">
      <Sparkles className="w-8 h-8 opacity-85" />
    </div>
  );
}
