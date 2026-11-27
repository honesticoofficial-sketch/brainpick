import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: '개인정보처리방침 | 브레인픽',
  description: '브레인픽의 개인정보처리방침입니다.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-16">
      <article className="article-content bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mb-6 text-center flex items-center justify-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <span>개인정보처리방침</span>
        </h1>
        <p className="text-sm text-slate-400 text-center mb-8">
          최종 수정일: 2026-11-27
        </p>

        <h2>1. 개인정보의 수집 및 이용 목적</h2>
        <p>
          브레인픽(이하 &quot;본 서비스&quot;)은 사용자의 개인정보를 별도로 수집하지
          않습니다. 본 서비스는 회원가입 절차 없이 누구나 무료로 이용할 수 있으며,
          테스트 결과는 사용자의 기기에서만 처리됩니다.
        </p>

        <h2>2. 쿠키(Cookie) 및 광고</h2>
        <p>
          본 서비스는 Google 애드센스(AdSense)를 통한 광고를 게재할 수 있으며,
          이 과정에서 Google이 쿠키를 사용할 수 있습니다.
        </p>
        <ul>
          <li>
            Google은 사용자의 이전 웹사이트 방문 기록을 기반으로 관련성 있는 광고를
            표시하기 위해 쿠키를 사용합니다.
          </li>
          <li>
            Google의 광고 쿠키 사용에 대한 자세한 내용은{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline"
            >
              Google 광고 정책
            </a>
            에서 확인하실 수 있습니다.
          </li>
          <li>
            사용자는 Google의{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline"
            >
              광고 설정
            </a>
            에서 맞춤 광고를 비활성화하거나, aboutads.info에서 제3자 광고 쿠키 사용을
            관리할 수 있습니다.
          </li>
        </ul>

        <h2>3. 제3자 서비스</h2>
        <p>
          본 서비스는 다음과 같은 제3자 서비스를 사용할 수 있으며, 각 서비스의
          개인정보처리방침을 따릅니다.
        </p>
        <ul>
          <li>Google 애드센스 (광고 서비스)</li>
          <li>Google 애널리틱스 (방문 통계 분석)</li>
          <li>Vercel (웹사이트 호스팅)</li>
        </ul>

        <h2>4. 데이터 보관</h2>
        <p>
          테스트 결과 및 점수 데이터는 사용자의 브라우저에서만 처리되며,
          서버에 별도로 저장되지 않습니다. 브라우저를 닫으면 데이터가 초기화됩니다.
        </p>

        <h2>5. 아동의 개인정보 보호</h2>
        <p>
          본 서비스는 만 14세 미만 아동의 개인정보를 의도적으로 수집하지 않습니다.
          만 14세 미만의 사용자는 보호자의 동의 하에 서비스를 이용해주시기 바랍니다.
        </p>

        <h2>6. 개인정보처리방침의 변경</h2>
        <p>
          본 개인정보처리방침은 관련 법률 및 서비스 정책에 따라 변경될 수 있으며,
          변경 시 본 페이지에 즉시 반영됩니다.
        </p>

        <h2>7. 문의</h2>
        <p>
          개인정보처리방침에 대한 문의사항은{' '}
          <a href="/contact" className="text-indigo-600 hover:underline">
            문의하기
          </a>
          {' '}페이지를 통해 연락해주세요.
        </p>
      </article>
    </div>
  );
}
