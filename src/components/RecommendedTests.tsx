import { Compass } from 'lucide-react';
import { tests } from '@/data/tests';
import TestCard from './TestCard';

export default function RecommendedTests({
  currentSlug,
}: {
  currentSlug: string;
}) {
  const otherTests = tests.filter((t) => t.slug !== currentSlug).slice(0, 3);

  if (otherTests.length === 0) return null;

  return (
    <section className="mt-12 mb-4">
      <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Compass className="w-5 h-5" />
        </span>
        다른 테스트도 해보세요!
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {otherTests.map((test) => (
          <TestCard key={test.id} test={test} />
        ))}
      </div>
    </section>
  );
}
