import TestHub from '@/components/TestHub';
import { Gamepad2 } from 'lucide-react';

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10">
      {/* 캐주얼 오락실 스타일 히어로 배너 */}
      <section className="bg-white rounded-3xl border-2 border-slate-200/80 shadow-sm p-6 sm:p-8 text-center mb-8 animate-fade-in-up">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold mb-3">
          <Gamepad2 className="w-4 h-4" />
          로그인 없이 바로 1분 컷!
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-800 mb-2.5 leading-tight tracking-tight">
          심심할 때 딱! 두뇌·성향 미니 오락실
        </h1>
        <p className="text-slate-500 text-sm sm:text-base max-w-lg mx-auto">
          기억력, 반응속도, 도파민 수치까지 가볍게 테스트하고
          <br className="hidden sm:block" />
          결과 카드 뽑아서 친구들이랑 내기해 보세요!
        </p>
      </section>

      {/* 테스트 목록 */}
      <TestHub />
    </div>
  );
}
