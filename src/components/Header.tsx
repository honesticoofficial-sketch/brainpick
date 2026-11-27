import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b border-slate-200/60">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-center">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl transition-transform group-hover:rotate-12">🧪</span>
          <span className="text-xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            브레인픽
          </span>
        </Link>
      </div>
    </header>
  );
}
