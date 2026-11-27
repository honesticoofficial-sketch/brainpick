'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gamepad2, Search, ArrowRight, Flame } from 'lucide-react';
import { tests } from '@/data/tests';

export default function Header() {
  const [query, setQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [placeholder, setPlaceholder] = useState('ex) 시각 기억력 테스트');
  const router = useRouter();

  useEffect(() => {
    if (tests.length > 0) {
      const pick = tests[Math.floor(Math.random() * tests.length)];
      setPlaceholder(`ex) ${pick.title}`);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/');
    }
    setMobileSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-slate-200/70">
      <div className="max-w-[980px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
        {/* 좌측 로고 */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Gamepad2 className="w-4 h-4" strokeWidth={2.4} />
          </span>
          <span className="text-lg font-black text-slate-900 tracking-tight">
            브레인픽
          </span>
        </Link>

        {/* 중앙 PC 검색창 */}
        <form
          onSubmit={handleSearch}
          className="hidden sm:flex items-center flex-1 max-w-sm bg-[#f3f4f6] rounded-full px-3.5 py-1.5 border border-transparent focus-within:border-slate-300 focus-within:bg-white transition-all"
        >
          <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="bg-transparent text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 outline-none flex-1 min-w-0"
          />
          <button
            type="submit"
            className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 hover:bg-indigo-600 transition-colors cursor-pointer"
            aria-label="검색"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* 우측 유틸 메뉴 */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            className="sm:hidden w-8 h-8 rounded-full bg-[#f3f4f6] text-slate-600 flex items-center justify-center cursor-pointer"
            aria-label="검색 열기"
          >
            <Search className="w-4 h-4" />
          </button>
          <Link
            href="/test/visual-memory"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-colors"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            인기게임
          </Link>
        </div>
      </div>

      {/* 모바일 검색 드롭다운 */}
      {mobileSearchOpen && (
        <div className="sm:hidden px-4 pb-3 bg-white border-b border-slate-200">
          <form
            onSubmit={handleSearch}
            className="flex items-center bg-[#f3f4f6] rounded-full px-3.5 py-1.5"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              autoFocus
              className="bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none flex-1"
            />
            <button
              type="submit"
              className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
