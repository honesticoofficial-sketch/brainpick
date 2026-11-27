import Link from 'next/link';
import { Gamepad2 } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-slate-200/70">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm group-hover:rotate-6 transition-transform">
            <Gamepad2 className="w-4 h-4" strokeWidth={2.4} />
          </span>
          <span className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">
            브레인픽
          </span>
        </Link>

        <nav className="flex items-center gap-3 text-xs sm:text-sm font-bold text-slate-500">
          <Link href="/" className="hover:text-indigo-600 transition-colors">
            전체 게임
          </Link>
          <Link
            href="/test/brain-age"
            className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors"
          >
            NEW 뇌나이
          </Link>
        </nav>
      </div>
    </header>
  );
}
