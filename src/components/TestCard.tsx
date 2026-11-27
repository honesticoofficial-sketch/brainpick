'use client';

import Link from 'next/link';
import { Star } from 'lucide-react';
import type { TestInfo } from '@/data/tests';
import GamePreview from './GamePreview';

const categoryLabels: Record<TestInfo['category'], string> = {
  brain: '두뇌·기억',
  sense: '감각·반응',
  personality: '성향·진단',
};

export default function TestCard({
  test,
  isFav = false,
  onToggleFav,
}: {
  test: TestInfo;
  isFav?: boolean;
  onToggleFav?: (id: string) => void;
}) {
  return (
    <div className="group relative bg-white rounded-[13px] shadow-[0_8px_24px_rgba(0,0,0,0.07)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.12)] transition-all duration-200 hover:scale-[1.02] overflow-hidden flex flex-col h-full">
      <Link href={`/test/${test.slug}`} className="block flex-1 flex flex-col">
        {/* 상단: 16:10 게임 화면 썸네일 */}
        <div className="relative">
          <GamePreview slug={test.slug} />

          {/* 우측 하단 반투명 다크 카테고리 칩 */}
          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-xs text-white text-[10px] font-semibold">
            {categoryLabels[test.category]}
          </span>
        </div>

        {/* 하단: 제목 + 2줄 설명 (지락실 스타일 컴팩트 레이아웃) */}
        <div className="px-3 pt-2.5 pb-3.5 flex-1 flex flex-col">
          <h3 className="font-bold text-slate-800 text-[13px] sm:text-sm leading-snug line-clamp-2 mb-1 group-hover:text-indigo-600 transition-colors">
            {test.title}
          </h3>
          <p className="text-slate-400 text-[11px] sm:text-xs leading-relaxed line-clamp-2">
            {test.description}
          </p>
        </div>
      </Link>

      {/* 우측 상단 즐겨찾기 별 버튼 */}
      {onToggleFav && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFav(test.id);
          }}
          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer z-10"
          aria-label="즐겨찾기"
        >
          <Star
            className={`w-3.5 h-3.5 ${
              isFav ? 'text-amber-400 fill-amber-400' : 'text-white/90'
            }`}
          />
        </button>
      )}
    </div>
  );
}
