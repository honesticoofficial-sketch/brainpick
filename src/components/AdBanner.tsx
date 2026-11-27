export default function AdBanner({
  position = 'top',
}: {
  position?: 'top' | 'mid';
}) {
  return (
    <div
      className={`w-full bg-slate-50/80 border border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-300 text-xs select-none ${
        position === 'top' ? 'h-[90px] mb-6' : 'h-[250px] my-8'
      }`}
      role="complementary"
      aria-label="광고 영역"
    >
      <span>광고 영역 (AdSense)</span>
    </div>
  );
}
