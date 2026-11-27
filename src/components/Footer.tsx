import Link from 'next/link';
import { FlaskConical } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/60 bg-white/50 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-indigo-500" />
            <span className="font-semibold text-slate-500">브레인픽</span>
            <span className="text-slate-300">|</span>
            <span>© 2026</span>
          </div>
          <nav className="flex gap-6">
            <Link
              href="/about"
              className="hover:text-indigo-600 transition-colors"
            >
              서비스 소개
            </Link>
            <Link
              href="/contact"
              className="hover:text-indigo-600 transition-colors"
            >
              문의하기
            </Link>
            <Link
              href="/privacy"
              className="hover:text-indigo-600 transition-colors"
            >
              개인정보처리방침
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
