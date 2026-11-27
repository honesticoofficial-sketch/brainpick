'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  LayoutGrid,
  Brain,
  Zap,
  Compass,
  Search,
  ChevronRight,
  Star,
} from 'lucide-react';
import { tests, categories } from '@/data/tests';
import TestCard from './TestCard';
import AdBanner from './AdBanner';

const catIconMap = {
  grid: LayoutGrid,
  brain: Brain,
  zap: Zap,
  compass: Compass,
};

function TestHubContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchQuery = (searchParams.get('q') || '').trim().toLowerCase();

  const [activeCategory, setActiveCategory] = useState('all');
  const [favIds, setFavIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('brainpick_favs');
      if (saved) setFavIds(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const toggleFav = (id: string) => {
    setFavIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem('brainpick_favs', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // 검색 또는 특정 카테고리 필터 모드
  const isFiltered = activeCategory !== 'all' || searchQuery.length > 0;
  const filteredTests = tests.filter((t) => {
    const matchCat = activeCategory === 'all' || t.category === activeCategory;
    const matchQuery =
      !searchQuery ||
      t.title.toLowerCase().includes(searchQuery) ||
      t.description.toLowerCase().includes(searchQuery);
    return matchCat && matchQuery;
  });

  const hotTests = tests.filter((t) => t.isHot);
  const newTests = tests.filter((t) => t.isNew);
  const favTests = tests.filter((t) => favIds.includes(t.id));

  return (
    <div>
      {/* 2단 흰색 둥근 카테고리 네비게이션 바 (지락실 스타일) */}
      <nav className="bg-white rounded-[14px] shadow-[0_4px_16px_rgba(0,0,0,0.05)] px-3 py-2 mb-5 flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
        {categories.map((cat) => {
          const Icon = catIconMap[cat.icon];
          const active = activeCategory === cat.key && !searchQuery;
          return (
            <button
              key={cat.key}
              onClick={() => {
                setActiveCategory(cat.key);
                if (searchQuery) router.push('/');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          );
        })}
      </nav>

      {/* 상단 광고 배너 예약 공간 (90px) */}
      <AdBanner position="top" />

      {/* 검색어 안내 */}
      {searchQuery && (
        <div className="flex items-center justify-between bg-white/80 rounded-xl px-4 py-2.5 mb-5 text-xs sm:text-sm text-slate-600">
          <span>
            &quot;<strong>{searchQuery}</strong>&quot; 검색 결과 ({filteredTests.length}개)
          </span>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="text-indigo-600 font-bold hover:underline cursor-pointer"
          >
            전체 보기
          </button>
        </div>
      )}

      {/* 필터링된 뷰 vs 지락실 스타일 섹션별 뷰 */}
      {isFiltered ? (
        <section>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-3.5">
            {filteredTests.map((test) => (
              <TestCard
                key={test.id}
                test={test}
                isFav={favIds.includes(test.id)}
                onToggleFav={toggleFav}
              />
            ))}
          </div>
          {filteredTests.length === 0 && (
            <div className="bg-white rounded-2xl text-center py-14 text-slate-400">
              <Search className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p className="font-bold text-sm">조건에 맞는 테스트가 없어요</p>
              <p className="text-xs mt-1">다른 카테고리나 검색어를 눌러보세요!</p>
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-8">
          {/* 즐겨찾기한 테스트 (있을 때만 표시) */}
          {favTests.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-800">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400 text-slate-900 text-[11px] font-black">
                    <Star className="w-3 h-3 fill-current" />
                    MY
                  </span>
                  즐겨찾기
                </h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-3.5">
                {favTests.map((test) => (
                  <TestCard
                    key={`fav-${test.id}`}
                    test={test}
                    isFav={true}
                    onToggleFav={toggleFav}
                  />
                ))}
              </div>
            </section>
          )}

          {/* HOT · 실시간 인기 */}
          {hotTests.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-800">
                  <span className="px-2 py-0.5 rounded-md bg-orange-500 text-white text-[11px] font-black tracking-wide">
                    HOT
                  </span>
                  실시간 인기
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveCategory('brain')}
                  className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-white/80 hover:bg-white text-slate-600 text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  더보기
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-3.5">
                {hotTests.map((test) => (
                  <TestCard
                    key={`hot-${test.id}`}
                    test={test}
                    isFav={favIds.includes(test.id)}
                    onToggleFav={toggleFav}
                  />
                ))}
              </div>
            </section>
          )}

          {/* NEW · 새로 등록 */}
          {newTests.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-800">
                  <span className="px-2 py-0.5 rounded-md bg-blue-500 text-white text-[11px] font-black tracking-wide">
                    NEW
                  </span>
                  새로 등록
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveCategory('brain')}
                  className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-white/80 hover:bg-white text-slate-600 text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  더보기
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-3.5">
                {newTests.map((test) => (
                  <TestCard
                    key={`new-${test.id}`}
                    test={test}
                    isFav={favIds.includes(test.id)}
                    onToggleFav={toggleFav}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 전체 두뇌·성향 테스트 */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-800">
                전체 테스트 모음
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-3.5">
              {tests.map((test) => (
                <TestCard
                  key={`all-${test.id}`}
                  test={test}
                  isFav={favIds.includes(test.id)}
                  onToggleFav={toggleFav}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function TestHub() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 py-6">
          <div className="h-44 bg-white/60 rounded-[13px] animate-pulse" />
          <div className="h-44 bg-white/60 rounded-[13px] animate-pulse" />
        </div>
      }
    >
      <TestHubContent />
    </Suspense>
  );
}
