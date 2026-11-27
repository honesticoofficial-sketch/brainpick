'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Share2 } from 'lucide-react';

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const handleShareSite = async () => {
    const url = typeof window !== 'undefined' ? window.location.origin : '';
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <footer className="mt-10 border-t border-slate-300/60 bg-white/60 backdrop-blur-xs">
      <div className="max-w-[980px] mx-auto px-4 py-10 text-center space-y-5">
        {/* 지락실 스타일 공유 유도 영역 */}
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            재미가 있으셨다면 친구들에게 공유해보세요
          </p>
          <button
            type="button"
            onClick={handleShareSite}
            className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full bg-gradient-to-r from-violet-600 to-sky-500 text-white text-xs sm:text-sm font-bold shadow-md hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            {copied ? '링크 복사 완료!' : '공유'}
          </button>
        </div>

        {/* 정책 링크 */}
        <nav className="flex items-center justify-center gap-4 sm:gap-6 text-xs text-slate-500 pt-2">
          <Link href="/about" className="hover:text-slate-800 transition-colors">
            서비스 소개
          </Link>
          <span className="text-slate-300">|</span>
          <Link href="/contact" className="hover:text-slate-800 transition-colors">
            문의하기
          </Link>
          <span className="text-slate-300">|</span>
          <Link href="/privacy" className="hover:text-slate-800 transition-colors">
            개인정보처리방침
          </Link>
        </nav>

        <p className="text-[11px] text-slate-400">
          Copyright © 브레인픽 All rights reserved.
        </p>
      </div>
    </footer>
  );
}
