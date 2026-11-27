import Link from 'next/link';
import { Flame, Sparkles, ArrowRight, Clock } from 'lucide-react';
import type { TestInfo } from '@/data/tests';
import GamePreview from './GamePreview';

export default function TestCard({ test }: { test: TestInfo }) {
  return (
    <Link href={`/test/${test.slug}`} className="block group">
      <div className="bg-white rounded-2xl border-2 border-slate-200/80 hover:border-indigo-400 shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1 overflow-hidden flex flex-col h-full">
        {/* 상단: 실제 게임 화면 미니 프리뷰 */}
        <div className="relative">
          <GamePreview slug={test.slug} />

          {/* 우측 상단 HOT / NEW 뱃지 */}
          <div className="absolute top-2.5 right-2.5 flex gap-1.5">
            {test.isHot && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-500 text-white text-[11px] font-extrabold rounded-full shadow">
                <Flame className="w-3 h-3 fill-current" />
                인기
              </span>
            )}
            {test.isNew && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-400 text-slate-900 text-[11px] font-extrabold rounded-full shadow">
                <Sparkles className="w-3 h-3" />
                NEW
              </span>
            )}
          </div>
        </div>

        {/* 하단: 제목, 설명, 플레이 버튼 */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-800 text-base sm:text-lg mb-1.5 group-hover:text-indigo-600 transition-colors leading-snug">
              {test.title}
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-4">
              {test.description}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              약 1분
            </span>
            <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-slate-100 group-hover:bg-indigo-600 text-slate-700 group-hover:text-white text-xs font-bold transition-colors">
              플레이하기
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
