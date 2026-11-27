import Link from 'next/link';
import type { TestInfo } from '@/data/tests';

export default function TestCard({ test }: { test: TestInfo }) {
  return (
    <Link href={`/test/${test.slug}`} className="block">
      <div className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-100 hover:border-indigo-100 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer overflow-hidden">
        {/* Subtle gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/0 to-purple-50/0 group-hover:from-indigo-50/50 group-hover:to-purple-50/50 transition-all duration-300 rounded-2xl" />

        <div className="relative">
          <div className="flex items-start justify-between mb-3">
            <span className="text-4xl group-hover:animate-float transition-transform">
              {test.icon}
            </span>
            <div className="flex gap-1.5">
              {test.isHot && (
                <span className="px-2.5 py-0.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[11px] font-bold rounded-full shadow-sm">
                  HOT 🔥
                </span>
              )}
              {test.isNew && (
                <span className="px-2.5 py-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[11px] font-bold rounded-full shadow-sm">
                  NEW ✨
                </span>
              )}
            </div>
          </div>
          <h3 className="font-bold text-slate-800 text-lg mb-1.5 group-hover:text-indigo-600 transition-colors">
            {test.title}
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed">
            {test.description}
          </p>
        </div>
      </div>
    </Link>
  );
}
