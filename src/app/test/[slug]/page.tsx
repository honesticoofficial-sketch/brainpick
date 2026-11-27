import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { tests } from '@/data/tests';
import AdBanner from '@/components/AdBanner';
import RecommendedTests from '@/components/RecommendedTests';
import TestIcon from '@/components/TestIcon';
import VisualMemoryGame from '@/tests/visual-memory/VisualMemoryGame';
import VisualMemorySEO from '@/tests/visual-memory/SEOContent';
import BrainAgeGame from '@/tests/brain-age/BrainAgeGame';
import BrainAgeSEO from '@/tests/brain-age/SEOContent';

// ✅ 게임 컴포넌트 레지스트리 — 새 테스트 추가 시 여기에 등록
const gameComponents: Record<string, React.ComponentType> = {
  'visual-memory': VisualMemoryGame,
  'brain-age': BrainAgeGame,
};

// ✅ SEO 가이드 콘텐츠 레지스트리
const seoComponents: Record<string, React.ComponentType> = {
  'visual-memory': VisualMemorySEO,
  'brain-age': BrainAgeSEO,
};

// 정적 생성 대상 슬러그
export async function generateStaticParams() {
  return tests.map((t) => ({ slug: t.slug }));
}

// 동적 메타데이터 생성 (SEO)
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* 테스트 제목 */}
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 text-center mb-4 flex items-center justify-center gap-2.5">
        <span className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
          <TestIcon name={test.icon} className="w-5 h-5" />
        </span>
        <span>{test.title}</span>
      </h1>

      {/* 상단 광고 영역 (90px) */}
      <AdBanner position="top" />

      {/* 게임 영역 */}
      <section className="mb-8">
        <GameComponent />
      </section>

      {/* 중단 광고 영역 */}
      <AdBanner position="mid" />

      {/* SEO 가이드 영역 (1,200자 이상) */}
      {SEOContent && (
        <article className="article-content bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8 mt-8">
          <SEOContent />
        </article>
      )}

      {/* 다른 테스트 추천 */}
      <RecommendedTests currentSlug={slug} />
    </div>
  );
}
