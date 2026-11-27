import type { Metadata } from 'next';
import { Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: '문의하기 | 브레인픽',
  description: '브레인픽에 대한 문의, 제안, 피드백을 보내주세요.',
};

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-16">
      <article className="article-content bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mb-6 text-center flex items-center justify-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </span>
          <span>문의하기</span>
        </h1>

        <h2>문의 및 제안</h2>
        <p>
          브레인픽에 대한 문의사항, 버그 신고, 새로운 테스트 아이디어 제안,
          또는 협업 제안은 아래 이메일로 연락해주세요.
        </p>

        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 text-center my-6">
          <p className="text-sm text-slate-500 mb-2">이메일 주소</p>
          <a
            href="mailto:contact@brainpick.site"
            className="text-lg font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            contact@brainpick.site
          </a>
        </div>

        <h2>응답 시간</h2>
        <p>
          문의하신 내용은 확인 후 영업일 기준 1~3일 이내에 답변 드리겠습니다.
          다만, 문의량에 따라 답변이 지연될 수 있는 점 양해 부탁드립니다.
        </p>

        <h2>피드백 환영!</h2>
        <p>
          &quot;이런 테스트가 있으면 좋겠다&quot;, &quot;이 부분이 불편하다&quot; 등
          어떤 의견이든 환영합니다. 여러분의 피드백이 브레인픽을 더 좋은 서비스로
          만드는 데 큰 도움이 됩니다.
        </p>
      </article>
    </div>
  );
}
