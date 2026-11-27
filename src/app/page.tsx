import TestHub from '@/components/TestHub';
import { Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="text-center mb-10 animate-fade-in-up">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-bold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          BRAINPICK LABS
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 mb-3 leading-tight tracking-tight">
          두뇌·성향 테스트 모음
        </h1>
        <p className="text-slate-500 text-sm sm:text-base max-w-md mx-auto">
          다양한 미니 테스트로 나의 두뇌 능력과 성향을 확인하고,
          <br className="hidden sm:block" />
          결과를 친구와 공유해보세요!
        </p>
      </section>

      {/* Test Grid */}
      <TestHub />
    </div>
  );
}
