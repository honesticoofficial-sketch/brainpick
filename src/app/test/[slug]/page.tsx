import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Tag, Clock } from 'lucide-react';
import { tests, categories } from '@/data/tests';
import AdBanner from '@/components/AdBanner';
import RecommendedTests from '@/components/RecommendedTests';
import GamePreview from '@/components/GamePreview';
import FreshGameWrapper from '@/components/FreshGameWrapper';
import VisualMemoryGame from '@/tests/visual-memory/VisualMemoryGame';
import VisualMemorySEO from '@/tests/visual-memory/SEOContent';
import BrainAgeGame from '@/tests/brain-age/BrainAgeGame';
import BrainAgeSEO from '@/tests/brain-age/SEOContent';
import SudokuGame from '@/tests/sudoku/SudokuGame';
import SudokuSEO from '@/tests/sudoku/SEOContent';
import ConnectionsGame from '@/tests/connections/ConnectionsGame';
import ConnectionsSEO from '@/tests/connections/SEOContent';
import BrainMergeGame from '@/tests/brain-merge/BrainMergeGame';
import BrainMergeSEO from '@/tests/brain-merge/SEOContent';
import RandomLifeGame from '@/tests/random-life/RandomLifeGame';
import RandomLifeSEO from '@/tests/random-life/SEOContent';
import ColorSenseGame from '@/tests/color-sense/ColorSenseGame';
import ColorSenseSEO from '@/tests/color-sense/SEOContent';
import PirateSurvivalGame from '@/tests/pirate-survival/PirateSurvivalGame';
import PirateSurvivalSEO from '@/tests/pirate-survival/SEOContent';
import NumberBaseballGame from '@/tests/number-baseball/NumberBaseballGame';
import NumberBaseballSEO from '@/tests/number-baseball/SEOContent';
import LastFrequencyGame from '@/tests/last-frequency/LastFrequencyGame';
import LastFrequencySEO from '@/tests/last-frequency/SEOContent';

// ✅ 게임 컴포넌트 레지스트리 — 새 테스트 추가 시 여기에 등록
const gameComponents: Record<string, React.ComponentType> = {
  'visual-memory': VisualMemoryGame,
  'brain-age': BrainAgeGame,
  sudoku: SudokuGame,
  connections: ConnectionsGame,
  'brain-merge': BrainMergeGame,
  'random-life': RandomLifeGame,
  'color-sense': ColorSenseGame,
  'pirate-survival': PirateSurvivalGame,
  'number-baseball': NumberBaseballGame,
  'last-frequency': LastFrequencyGame,
};

// ✅ SEO 가이드 콘텐츠 레지스트리
const seoComponents: Record<string, React.ComponentType> = {
  'visual-memory': VisualMemorySEO,
  'brain-age': BrainAgeSEO,
  sudoku: SudokuSEO,
  connections: ConnectionsSEO,
  'brain-merge': BrainMergeSEO,
  'random-life': RandomLifeSEO,
  'color-sense': ColorSenseSEO,
  'pirate-survival': PirateSurvivalSEO,
  'number-baseball': NumberBaseballSEO,
  'last-frequency': LastFrequencySEO,
};

export async function generateStaticParams() {
  return tests.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const test = tests.find((t) => t.slug === slug);
  if (!test) return {};
  return {
    title: `${test.title} | 브레인픽`,
    description: test.description,
    openGraph: {
      title: `${test.title} | 브레인픽`,
      description: test.description,
      type: 'website',
      locale: 'ko_KR',
    },
  };
}

export default async function TestPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const test = tests.find((t) => t.slug === slug);
  if (!test) notFound();

  const GameComponent = gameComponents[slug];
  const SEOContent = seoComponents[slug];
  if (!GameComponent) notFound();

  const catLabel =
    categories.find((c) => c.key === test.category)?.label || '두뇌 테스트';
  const isWideGame = slug === 'pirate-survival' || slug === 'last-frequency';

  return (
    <div>
      {/* 지락실 스타일 상단 다크 그라데이션 히어로 배너 */}
      <section className="bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#1e293b] text-white py-6 sm:py-8 border-b border-white/10">
        <div
          className={`${
            isWideGame ? 'max-w-7xl' : 'max-w-[980px]'
          } mx-auto px-4 flex flex-col sm:flex-row items-center sm:items-start gap-5`}
        >
          {/* 좌측 미리보기 썸네일 */}
          <div className="w-44 sm:w-52 shrink-0 rounded-xl overflow-hidden shadow-xl ring-2 ring-white/20">
            <GamePreview slug={test.slug} />
          </div>

          {/* 우측 제목 + 태그 + 설명 */}
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight mb-2.5">
              {test.title}
            </h1>
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-3 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-white/95 text-xs font-semibold">
                <Tag className="w-3 h-3" />
                {catLabel}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-white/95 text-xs font-semibold">
                <Clock className="w-3 h-3" />
                무료 플레이
              </span>
            </div>
            <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed max-w-xl">
              {test.description}
            </p>
          </div>
        </div>
      </section>

      {/* 본문 영역 */}
      <div
        className={`${
          isWideGame ? 'max-w-7xl px-2.5 sm:px-4 py-3 sm:py-4' : 'max-w-[980px] px-4 py-6'
        } mx-auto`}
      >
        {/* 상단 광고 영역 (90px) */}
        <AdBanner position="top" />

        {/* 게임 영역 */}
        <section
          className={`bg-white rounded-2xl shadow-sm border border-slate-200/70 ${
            isWideGame ? 'p-2.5 sm:p-4 mb-6' : 'p-4 sm:p-6 mb-8'
          }`}
        >
          <FreshGameWrapper slug={slug}>
            <GameComponent />
          </FreshGameWrapper>
        </section>

        {/* 중단 광고 영역 */}
        <AdBanner position="mid" />

        {/* SEO 가이드 영역 (1,200자 이상) */}
        {SEOContent && (
          <article className="article-content bg-white rounded-2xl shadow-sm border border-slate-200/70 p-6 sm:p-8 mt-8">
            <SEOContent />
          </article>
        )}

        {/* 다른 테스트 추천 */}
        <RecommendedTests currentSlug={slug} />
      </div>
    </div>
  );
}
