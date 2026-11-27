'use client';

import { useState } from 'react';
import { LayoutGrid, Brain, Zap, Compass, Search } from 'lucide-react';
import { tests, categories } from '@/data/tests';
import TestCard from './TestCard';

const catIconMap = {
  grid: LayoutGrid,
  brain: Brain,
  zap: Zap,
  compass: Compass,
};

export default function TestHub() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredTests =
    activeCategory === 'all'
      ? tests
      : tests.filter((t) => t.category === activeCategory);

  return (
    <div>
      {/* Category Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide justify-center">
        {categories.map((cat) => {
          const Icon = catIconMap[cat.icon];
          return (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                activeCategory === cat.key
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Test Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTests.map((test) => (
          <TestCard key={test.id} test={test} />
        ))}
      </div>

      {/* Empty State */}
      {filteredTests.length === 0 && (
        <div className="text-center py-16 text-slate-400 animate-fade-in-up">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Search className="w-7 h-7" />
          </div>
          <p className="font-medium">이 카테고리에는 아직 테스트가 없어요</p>
          <p className="text-sm mt-1">곧 추가될 예정이에요!</p>
        </div>
      )}
    </div>
  );
}
