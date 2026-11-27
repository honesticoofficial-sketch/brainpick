'use client';

import { useRef, useState } from 'react';
import { Camera, Share2, RotateCcw, FlaskConical } from 'lucide-react';
import TestIcon from './TestIcon';

export interface ResultData {
  testTitle: string;
  testSlug: string;
  score: number;
  grade: string;
  percentile: number;
  comment: string;
  gradeEmoji: string; // Lucide icon key (e.g. 'trophy', 'sparkles', 'award', 'brain', 'alert')
  scoreLabel?: string; // e.g. "레벨" or "점"
  customScoreDisplay?: string; // e.g. "뇌 나이 21세"
  customShareText?: string; // URL을 제외한 커스텀 공유 문구
}

export default function ResultCard({
  result,
  onRetry,
}: {
  result: ResultData;
  onRetry: () => void;
}) {
  const storyRef = useRef<HTMLDivElement>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const scoreLabel = result.scoreLabel || '레벨';
  const mainScoreText = result.customScoreDisplay || `${scoreLabel} ${result.score}`;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const saveStoryImage = async () => {
    if (!storyRef.current || saving) return;
    setSaving(true);
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(storyRef.current, { pixelRatio: 3 });
      const link = document.createElement('a');
      link.download = `brainpick-${result.testSlug}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('이미지가 저장되었어요!');
    } catch {
      showToast('이미지 저장에 실패했어요');
    } finally {
      setSaving(false);
    }
  };

  const copyShareText = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = result.customShareText
      ? `${result.customShareText} ${url}`
      : `내 ${result.testTitle} 결과는 ${result.grade} (상위 ${result.percentile}%)! 너는 몇 점 나옴? 👉 ${url}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('복사 완료! 친구에게 공유해보세요');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast('복사 완료! 친구에게 공유해보세요');
    }
  };

  return (
    <div className="animate-scale-in">
      {/* ===== Visible Result Card ===== */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 max-w-md mx-auto text-center">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-200">
          <TestIcon name={result.gradeEmoji} className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 mb-2">
          {mainScoreText} 달성!
        </h2>
        <div className="inline-flex items-center gap-2 px-5 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full text-sm font-bold mb-3">
          {result.grade} · 상위 {result.percentile}%
        </div>
        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
          {result.comment}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={saveStoryImage}
            disabled={saving}
            className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-2xl font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md shadow-pink-200 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            인스타 스토리 이미지 저장
          </button>
          <button
            onClick={copyShareText}
            className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-2xl font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-200 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            스레드·카톡 공유용 문구 복사
          </button>
          <button
            onClick={onRetry}
            className="w-full py-3.5 bg-slate-100 text-slate-700 rounded-2xl font-semibold text-sm hover:bg-slate-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            다시 하기
          </button>
        </div>
      </div>

      {/* ===== Hidden Story Card (9:16 for Instagram) ===== */}
      <div
        ref={storyRef}
        style={{
          width: 360,
          height: 640,
          position: 'fixed',
          left: -9999,
          top: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 40%, #ec4899 100%)',
          padding: 40,
          color: 'white',
          fontFamily: "'Noto Sans KR', sans-serif",
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 14,
            fontWeight: 600,
            opacity: 0.9,
            marginBottom: 32,
          }}
        >
          <FlaskConical className="w-4 h-4" />
          <span>브레인픽</span>
        </div>
        <div
          style={{
            width: 88,
            height: 88,
            borderRadius: 28,
            background: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <TestIcon name={result.gradeEmoji} className="w-11 h-11 text-white" />
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8, textAlign: 'center' }}>
          {result.testTitle}
        </div>
        <div style={{ fontSize: 44, fontWeight: 900, marginBottom: 16 }}>
          {mainScoreText}
        </div>
        <div
          style={{
            background: 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(8px)',
            padding: '8px 20px',
            borderRadius: 999,
            fontSize: 14,
            fontWeight: 700,
            marginBottom: 12,
            textAlign: 'center',
          }}
        >
          {result.grade} · 상위 {result.percentile}%
        </div>
        <div style={{ fontSize: 13, opacity: 0.85, textAlign: 'center', marginTop: 8, lineHeight: 1.5 }}>
          {result.comment}
        </div>
        <div style={{ marginTop: 'auto', fontSize: 11, opacity: 0.6 }}>
          {typeof window !== 'undefined' ? window.location.host : 'brainpick'}
        </div>
      </div>

      {/* ===== Toast ===== */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 animate-toast pointer-events-none">
          <div className="bg-slate-800/90 backdrop-blur-sm text-white px-6 py-3 rounded-full shadow-lg text-sm font-medium whitespace-nowrap">
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}
