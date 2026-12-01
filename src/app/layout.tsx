import type { Metadata } from 'next';
import { Noto_Sans_KR } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: '브레인픽 - 두뇌·성향 테스트 모음',
  description:
    '시각 기억력, 반응속도, 소비 성향 등 다양한 미니 테스트를 즐겨보세요! 결과를 인스타 스토리로 공유하고 친구와 비교해보세요.',
  keywords: ['두뇌 테스트', '기억력 테스트', '반응속도 테스트', '성향 테스트', 'MBTI', '심리 테스트'],
  openGraph: {
    title: '브레인픽 - 두뇌·성향 테스트 모음',
    description: '다양한 미니 테스트로 나의 두뇌 능력과 성향을 확인해보세요!',
    type: 'website',
    locale: 'ko_KR',
  },
  robots: 'index, follow',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className={notoSansKR.className}>
      <body className="min-h-[100dvh] flex flex-col antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
