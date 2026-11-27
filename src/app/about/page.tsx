import type { Metadata } from 'next';
import { FlaskConical } from 'lucide-react';

export const metadata: Metadata = {
  title: '서비스 소개 | 브레인픽',
  description: '브레인픽은 다양한 두뇌·성향 테스트를 제공하는 무료 온라인 테스트 플랫폼입니다.',
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-16">
      <article className="article-content bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mb-6 text-center flex items-center justify-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FlaskConical className="w-5 h-5" />
          </span>
          <span>브레인픽 소개</span>
        </h1>

        <h2>브레인픽이란?</h2>
        <p>
          브레인픽(BrainPick)은 누구나 쉽고 재미있게 즐길 수 있는 <strong>무료 온라인 두뇌·성향 테스트 플랫폼</strong>입니다.
          시각 기억력, 반응속도, 집중력, 소비 성향 등 다양한 카테고리의 미니 테스트를 통해
          자신의 능력과 성향을 확인하고, 결과를 친구들과 공유할 수 있습니다.
        </p>

        <h2>특징</h2>
        <ul>
          <li><strong>과학적 기반:</strong> 인지심리학·신경과학 연구를 바탕으로 설계된 테스트들을 제공합니다.</li>
          <li><strong>모바일 최적화:</strong> 인스타그램, 스레드 인앱 브라우저에서도 완벽하게 동작하도록 반응형으로 설계되었습니다.</li>
          <li><strong>간편한 공유:</strong> 테스트 결과를 인스타 스토리용 이미지로 저장하거나, 카카오톡·스레드에 바로 공유할 수 있습니다.</li>
          <li><strong>지속적 업데이트:</strong> 새로운 테스트가 꾸준히 추가됩니다.</li>
        </ul>

        <h2>만든 이유</h2>
        <p>
          &quot;재미있으면서도 의미 있는 테스트&quot;를 목표로 만들었습니다.
          단순한 재미를 넘어, 자신의 인지 능력에 대해 조금이나마 이해하고
          향상시킬 수 있는 기회를 제공하고자 합니다.
        </p>

        <h2>기술 스택</h2>
        <p>
          브레인픽은 Next.js, TypeScript, Tailwind CSS를 사용하여 개발되었으며,
          빠른 로딩 속도와 SEO 최적화를 위해 서버사이드 렌더링을 활용합니다.
        </p>
      </article>
    </div>
  );
}
