'use client';

import { useEffect, useState } from 'react';

/**
 * Next.js 16(<Activity> 라우터 캐시) 및 브라우저 bfcache 환경에서
 * 사용자가 뒤로가기·다른 페이지 이동 후 다시 게임에 진입했을 때
 * 이전 진행 상태가 멈춘 채 남지 않고 항상 처음부터 새로 시작하도록 강제 초기화합니다.
 */
export default function FreshGameWrapper({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const [sessionKey, setSessionKey] = useState(0);

  useEffect(() => {
    const resetSession = () => {
      setSessionKey((k) => k + 1);
    };

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        resetSession();
      }
    };

    window.addEventListener('pagehide', resetSession);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      window.removeEventListener('pagehide', resetSession);
      window.removeEventListener('pageshow', handlePageShow);
      resetSession();
    };
  }, [slug]);

  return <div key={`${slug}-${sessionKey}`}>{children}</div>;
}
