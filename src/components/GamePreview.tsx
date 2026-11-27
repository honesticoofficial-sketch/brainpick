import { Heart, Zap, Sparkles } from 'lucide-react';

export default function GamePreview({ slug }: { slug: string }) {
  if (slug === 'visual-memory') {
    const lit = new Set([1, 3, 5, 7]);
    return (
      <div className="w-full h-40 bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-600 p-3.5 flex flex-col items-center justify-between relative overflow-hidden select-none">
        {/* 상단 미니 상태바 */}
        <div className="w-full flex items-center justify-between px-1">
          <div className="flex items-center gap-0.5">
            <Heart className="w-3 h-3 text-rose-300 fill-rose-300" />
            <Heart className="w-3 h-3 text-rose-300 fill-rose-300" />
            <Heart className="w-3 h-3 text-rose-300 fill-rose-300" />
          </div>
          <span className="text-[10px] font-bold text-white/90 bg-white/20 px-2 py-0.5 rounded-full">
            LV.3
          </span>
        </div>

        {/* 3x3 미니 타일 보드 */}
        <div className="grid grid-cols-3 gap-1.5 bg-white/15 p-2 rounded-xl backdrop-blur-xs">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className={`w-6 h-6 rounded-md transition-transform ${
                lit.has(i)
                  ? 'bg-white shadow-sm shadow-white/50 scale-105'
                  : 'bg-white/25'
              }`}
            />
          ))}
        </div>

        <span className="text-[10px] font-medium text-indigo-100">
          반짝이는 칸을 기억해서 클릭!
        </span>
      </div>
    );
  }

  if (slug === 'brain-age') {
    return (
      <div className="w-full h-40 bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 p-3.5 flex flex-col items-center justify-between relative overflow-hidden select-none">
        {/* 상단 라운드 바 */}
        <div className="w-full flex items-center justify-between px-1">
          <div className="flex items-center gap-1">
            <span className="w-4 h-1.5 rounded-full bg-emerald-300" />
            <span className="w-4 h-1.5 rounded-full bg-emerald-300" />
            <span className="w-5 h-1.5 rounded-full bg-white" />
            <span className="w-4 h-1.5 rounded-full bg-white/30" />
            <span className="w-4 h-1.5 rounded-full bg-white/30" />
          </div>
          <span className="text-[10px] font-bold text-white/90 bg-white/20 px-2 py-0.5 rounded-full">
            5 ROUND
          </span>
        </div>

        {/* 미니 3종 테스트 미리보기 카드 */}
        <div className="flex items-center gap-2 w-full justify-center">
          <div className="bg-white rounded-xl px-2.5 py-2 shadow-sm text-center">
            <div className="text-[9px] text-slate-400 font-bold mb-0.5">0.8초 기억</div>
            <div className="text-xs font-black tracking-wider text-indigo-600">
              482915
            </div>
          </div>
          <div className="bg-white rounded-xl px-2.5 py-2 shadow-sm text-center">
            <div className="text-[9px] text-slate-400 font-bold mb-0.5">색깔 O/X</div>
            <div className="text-xs font-black text-rose-500">파랑</div>
          </div>
          <div className="bg-emerald-400 text-white rounded-xl px-2.5 py-2 shadow-sm flex flex-col items-center justify-center">
            <Zap className="w-3.5 h-3.5 mb-0.5" />
            <div className="text-[9px] font-black">터치!</div>
          </div>
        </div>

        <span className="text-[10px] font-medium text-sky-100">
          순간 기억 + 색깔 함정 + 순발력 측정
        </span>
      </div>
    );
  }

  return (
    <div className="w-full h-40 bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white">
      <Sparkles className="w-10 h-10 opacity-80" />
    </div>
  );
}
