'use client';

import { useState, useEffect, useRef, type MouseEvent } from 'react';
import {
  X,
  Pause,
  Play,
  RotateCcw,
  Compass,
  Flame,
  Skull,
  Crown,
  Download,
  Copy,
  Check,
} from 'lucide-react';
import PirateSceneSVG from './PirateSceneSVG';
import type {
  SceneType,
  SeaRegionId,
  OutcomeTier,
  PirateEndingResult,
  HiddenMissionSpec,
} from './pirateData';
import type { ShipSailStyle } from './ShipIllustration';

export interface VoyageLogEntry {
  turn: number;
  age: number;
  title: string;
  era: string;
  sceneType: SceneType;
  isBoss: boolean;
  eventId: string;
  shipLevel: number;
  choiceText: string;
  tier: OutcomeTier;
  tierLabel: string;
  outcomeText: string;
  effects?: {
    gold: number;
    hp: number;
    hull: number;
    loyalty: number;
    infamy: number;
    ageDelta: number;
  };
  deathSummary?: string;
}

export interface ThreadsResultPayload {
  pirateFullName: string;
  endingTitle: string;
  endingSubtitle: string;
  deathReason?: string;
  survivalDurationLabel: string;
  shipName: string;
  weaponName: string;
  gold: number;
  infamy: number;
  startAge: number;
  regionName: string;
  backgroundName: string;
  missionTitles: string[];
  shareUrl: string;
}

export function buildThreadsResultText(data: ThreadsResultPayload): string {
  const lines: string[] = [
    '브레인픽 해적으로 살아남기',
    '',
    `해적 명호: ${data.pirateFullName}`,
    `결말: ${data.endingTitle} (${data.endingSubtitle})`,
  ];

  if (data.deathReason) {
    lines.push(`사망 원인: ${data.deathReason}`);
  }

  lines.push(
    '',
    `생존 기록: ${data.survivalDurationLabel}`,
    `최종 함선: ${data.shipName}`,
    `최종 무기: ${data.weaponName}`,
    `최종 자산: 은화 ${data.gold.toLocaleString()}냥 / 악명 ${data.infamy}`,
    '',
    `출항 배경: ${data.regionName} · ${data.backgroundName} (${data.startAge}세 출항)`
  );

  if (data.missionTitles.length > 0) {
    lines.push(`달성 업적: ${data.missionTitles.join(', ')}`);
  }

  if (data.shareUrl) {
    lines.push('', '나도 출항하기', data.shareUrl);
  }

  return lines.join('\n');
}

export interface FinaleCardExportInput {
  sceneContainer: HTMLElement | null;
  isGlory: boolean;
  badgeText: string;
  pirateFullName: string;
  endingTitle: string;
  subHeadline: string;
  survivalDurationLabel: string;
  shipName: string;
  weaponName: string;
  gold: number;
  infamy: number;
  originSummary: string;
  missionTitles: string[];
  siteUrl: string;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < chars.length; i += 1) {
    const test = current + chars[i];
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current.trimEnd());
      current = chars[i] === ' ' ? '' : chars[i];
      if (lines.length >= maxLines - 1) {
        const rest = (current + chars.slice(i + 1).join('')).trim();
        if (rest) {
          let last = rest;
          while (
            last.length > 1 &&
            ctx.measureText(`${last}...`).width > maxWidth
          ) {
            last = last.slice(0, -1);
          }
          lines.push(last === rest ? rest : `${last}...`);
        }
        return lines;
      }
    } else {
      current = test;
    }
  }
  if (current.trim().length > 0) {
    lines.push(current.trim());
  }
  return lines;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function loadSvgElementAsImage(svgEl: SVGSVGElement): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const serialized = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function exportFinaleCardImage(
  input: FinaleCardExportInput
): Promise<{ blob: Blob; dataUrl: string; fileName: string }> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const fontStack = "'Pretendard', 'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif";
  const accentPrimary = input.isGlory ? '#FBBF24' : '#F43F5E';
  const accentSoft = input.isGlory
    ? 'rgba(251, 191, 36, 0.16)'
    : 'rgba(244, 63, 94, 0.18)';
  const accentBorder = input.isGlory
    ? 'rgba(251, 191, 36, 0.72)'
    : 'rgba(244, 63, 94, 0.75)';

  // 1. 딥 네이비 배경 + 분위기 광채 + 테두리
  ctx.fillStyle = '#0B1120';
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 280, 40, W / 2, 340, 620);
  glow.addColorStop(
    0,
    input.isGlory ? 'rgba(251, 191, 36, 0.2)' : 'rgba(225, 29, 72, 0.22)'
  );
  glow.addColorStop(1, 'rgba(11, 17, 32, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  drawRoundedRectPath(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.strokeStyle = accentBorder;
  ctx.lineWidth = 4;
  ctx.stroke();

  drawRoundedRectPath(ctx, 40, 40, W - 80, H - 80, 28);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 2. 최상단 상태 배지
  ctx.font = `800 22px ${fontStack}`;
  const badgeTextW = ctx.measureText(input.badgeText).width;
  const badgeW = Math.min(W - 140, badgeTextW + 56);
  const badgeH = 44;
  const badgeX = (W - badgeW) / 2;
  const badgeY = 68;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 22);
  ctx.fillStyle = accentSoft;
  ctx.fill();
  ctx.strokeStyle = accentBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = input.isGlory ? '#FDE68A' : '#FDA4AF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(input.badgeText, W / 2, badgeY + badgeH / 2 + 1);

  // 3. 메인 일러스트 캡처 (외부 CSS 색 파싱 없이 DOM 캔버스 + SVG 직접 합성)
  const sceneX = 72;
  const sceneY = 136;
  const sceneW = W - 144; // 936
  const sceneH = 500;

  ctx.save();
  drawRoundedRectPath(ctx, sceneX, sceneY, sceneW, sceneH, 24);
  ctx.clip();

  const fallbackSky = ctx.createLinearGradient(0, sceneY, 0, sceneY + sceneH);
  fallbackSky.addColorStop(0, input.isGlory ? '#1e293b' : '#1f0b14');
  fallbackSky.addColorStop(1, '#090d16');
  ctx.fillStyle = fallbackSky;
  ctx.fillRect(sceneX, sceneY, sceneW, sceneH);

  if (input.sceneContainer) {
    const wrapRect = input.sceneContainer.getBoundingClientRect();
    const canvases = Array.from(
      input.sceneContainer.querySelectorAll('canvas')
    );
    const svgs = Array.from(input.sceneContainer.querySelectorAll('svg'));

    if (canvases[0] && canvases[0].width > 0 && canvases[0].height > 0) {
      ctx.drawImage(canvases[0], sceneX, sceneY, sceneW, sceneH);
    }

    for (const svgEl of svgs) {
      try {
        const sRect = svgEl.getBoundingClientRect();
        if (wrapRect.width > 0 && wrapRect.height > 0 && sRect.width > 0) {
          const img = await loadSvgElementAsImage(svgEl);
          const relX = ((sRect.left - wrapRect.left) / wrapRect.width) * sceneW;
          const relY = ((sRect.top - wrapRect.top) / wrapRect.height) * sceneH;
          const relW = (sRect.width / wrapRect.width) * sceneW;
          const relH = (sRect.height / wrapRect.height) * sceneH;
          ctx.drawImage(img, sceneX + relX, sceneY + relY, relW, relH);
        }
      } catch {
        // Ignore optional SVG overlay serialization failure
      }
    }

    if (canvases[1] && canvases[1].width > 0 && canvases[1].height > 0) {
      ctx.drawImage(canvases[1], sceneX, sceneY, sceneW, sceneH);
    }
  }

  const sceneShade = ctx.createLinearGradient(0, sceneY + sceneH - 120, 0, sceneY + sceneH);
  sceneShade.addColorStop(0, 'rgba(11, 17, 32, 0)');
  sceneShade.addColorStop(1, 'rgba(11, 17, 32, 0.65)');
  ctx.fillStyle = sceneShade;
  ctx.fillRect(sceneX, sceneY + sceneH - 120, sceneW, 120);
  ctx.restore();

  drawRoundedRectPath(ctx, sceneX, sceneY, sceneW, sceneH, 24);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 4. 선장 명호 & 결말 타이틀 & 사유
  let curY = sceneY + sceneH + 42;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  ctx.font = `800 26px ${fontStack}`;
  ctx.fillStyle = accentPrimary;
  ctx.fillText(input.pirateFullName, W / 2, curY);
  curY += 40;

  ctx.font = `900 38px ${fontStack}`;
  ctx.fillStyle = '#FFFFFF';
  const titleLines = wrapCanvasLines(ctx, input.endingTitle, sceneW - 20, 2);
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, curY);
    curY += 46;
  }

  curY += 6;
  ctx.font = `700 22px ${fontStack}`;
  ctx.fillStyle = input.isGlory ? '#FDE68A' : '#FDA4AF';
  const subLines = wrapCanvasLines(ctx, input.subHeadline, sceneW - 40, 2);
  for (const line of subLines) {
    ctx.fillText(line, W / 2, curY);
    curY += 30;
  }

  // 5. 핵심 스펙 4칸 그리드 (2x2)
  curY = Math.max(curY + 18, 848);
  const gap = 18;
  const boxW = (sceneW - gap) / 2;
  const boxH = 98;
  const specs = [
    { label: '생존 기간', value: input.survivalDurationLabel, color: '#F8FAFC' },
    { label: '최종 함선 등급', value: input.shipName, color: '#FCD34D' },
    { label: '최종 무기 등급', value: input.weaponName, color: '#FDA4AF' },
    {
      label: '최종 은화 · 악명',
      value: `${input.gold.toLocaleString()}냥 · 악명 ${input.infamy}`,
      color: '#FBBF24',
    },
  ];

  specs.forEach((item, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const bx = sceneX + col * (boxW + gap);
    const by = curY + row * (boxH + gap);

    drawRoundedRectPath(ctx, bx, by, boxW, boxH, 18);
    ctx.fillStyle = '#111827';
    ctx.fill();
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = `700 18px ${fontStack}`;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(item.label, bx + boxW / 2, by + 20);

    ctx.font = `900 24px ${fontStack}`;
    ctx.fillStyle = item.color;
    const valLines = wrapCanvasLines(ctx, item.value, boxW - 28, 1);
    ctx.fillText(valLines[0] ?? item.value, bx + boxW / 2, by + 50);
  });

  // 6. 출항 배경 & 달성 히든 미션 박스
  const metaY = curY + boxH * 2 + gap + 20;
  const metaH = 122;
  drawRoundedRectPath(ctx, sceneX, metaY, sceneW, metaH, 18);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = `700 20px ${fontStack}`;
  ctx.fillStyle = '#CBD5E1';
  const originLine = wrapCanvasLines(
    ctx,
    `출항 기록: ${input.originSummary}`,
    sceneW - 48,
    1
  )[0];
  ctx.fillText(originLine || `출항 기록: ${input.originSummary}`, sceneX + 24, metaY + 22);

  const missionLineText =
    input.missionTitles.length > 0
      ? `달성 히든 미션 (${input.missionTitles.length}종): ${input.missionTitles.join(' · ')}`
      : '달성 히든 미션: 기록된 특수 업적 없음';
  ctx.font = `700 19px ${fontStack}`;
  ctx.fillStyle = input.missionTitles.length > 0 ? '#FCD34D' : '#94A3B8';
  const missionLines = wrapCanvasLines(ctx, missionLineText, sceneW - 48, 2);
  missionLines.forEach((ml, i) => {
    ctx.fillText(ml, sceneX + 24, metaY + 58 + i * 26);
  });

  // 7. 하단 워터마크 (사이트 URL + BrainPick · 해적으로 살아남기)
  ctx.font = `700 18px ${fontStack}`;
  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'left';
  const cleanUrl = input.siteUrl.replace(/^https?:\/\//, '');
  const trimmedUrl = wrapCanvasLines(ctx, cleanUrl, 520, 1)[0] ?? cleanUrl;
  ctx.fillText(trimmedUrl, sceneX + 8, H - 74);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('BrainPick · 해적으로 살아남기', W - sceneX - 8, H - 74);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('PNG Blob creation failed'));
    }, 'image/png');
  });

  const safeName =
    input.pirateFullName.replace(/[/\\:*?"<>|]/g, '').trim() || '해적선장';
  const fileName = `해적연대기_${safeName}.png`;

  return { blob, dataUrl, fileName };
}

const SLIDE_DURATION_MS = 3800;

const REPLAY_TIER_BADGES: Record<OutcomeTier, string> = {
  great_success: 'bg-amber-400 text-slate-950',
  success: 'bg-indigo-500 text-white',
  heavy_damage: 'bg-orange-500 text-white',
  instant_death: 'bg-rose-600 text-white',
};

function ReplayDeltaChip({ label, val }: { label: string; val: number }) {
  if (val === 0) return null;
  const pos = val > 0;
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
        pos
          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
      }`}
    >
      {label} {pos ? `+${val}` : val}
    </span>
  );
}

interface VoyageReplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: VoyageLogEntry[];
  regionId: SeaRegionId;
  sailStyle: ShipSailStyle;
  pirateFullName: string;
  endingTitle: string;
  ending?: PirateEndingResult | null;
  finalAge?: number;
  startAge?: number;
  finalShipLevel?: number;
  regionName?: string;
  backgroundName?: string;
  survivalDurationLabel?: string;
  shipName?: string;
  weaponName?: string;
  finalGold?: number;
  finalInfamy?: number;
  runMissions?: HiddenMissionSpec[];
}

export default function VoyageReplayModal({
  isOpen,
  onClose,
  logs,
  regionId,
  sailStyle,
  pirateFullName,
  endingTitle,
  ending,
  finalAge,
  startAge = 20,
  finalShipLevel = 1,
  regionName = '',
  backgroundName = '',
  survivalDurationLabel,
  shipName = '',
  weaponName = '',
  finalGold = 0,
  finalInfamy = 0,
  runMissions = [],
}: VoyageReplayModalProps) {
  const totalSlides = logs.length + 1;
  const [idx, setIdx] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [isSavingImage, setIsSavingImage] = useState(false);
  const [previewSaveUrl, setPreviewSaveUrl] = useState<string | null>(null);
  const [copiedThreads, setCopiedThreads] = useState(false);
  const [modalNotice, setModalNotice] = useState<string | null>(null);

  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const idxRef = useRef(0);
  const finaleCardRef = useRef<HTMLDivElement | null>(null);
  const finaleSceneWrapRef = useRef<HTMLDivElement | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      lastFrameRef.current = null;
      return;
    }
    queueMicrotask(() => {
      idxRef.current = 0;
      elapsedRef.current = 0;
      lastFrameRef.current = null;
      setIdx(0);
      setElapsedMs(0);
      setIsPaused(false);
      setPreviewSaveUrl(null);
      setCopiedThreads(false);
      setModalNotice(null);
    });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || logs.length === 0 || isPaused) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const finaleIndex = logs.length;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(80, Math.max(0, now - lastFrameRef.current));
      lastFrameRef.current = now;

      let nextElapsed = elapsedRef.current + dt;
      let curIdx = idxRef.current;

      if (nextElapsed >= SLIDE_DURATION_MS) {
        if (curIdx < finaleIndex) {
          curIdx += 1;
          idxRef.current = curIdx;
          nextElapsed = 0;
          elapsedRef.current = 0;
          setIdx(curIdx);
          setElapsedMs(0);
        } else {
          nextElapsed = SLIDE_DURATION_MS;
          elapsedRef.current = SLIDE_DURATION_MS;
          setElapsedMs(SLIDE_DURATION_MS);
          return;
        }
      } else {
        elapsedRef.current = nextElapsed;
        setElapsedMs(nextElapsed);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isOpen, logs.length, isPaused]);

  if (!isOpen || logs.length === 0) return null;

  const showNotice = (msg: string) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setModalNotice(msg);
    noticeTimerRef.current = setTimeout(() => setModalNotice(null), 2600);
  };

  const safeIdx = Math.min(idx, totalSlides - 1);
  const isFinale = safeIdx === logs.length;
  const entry = !isFinale ? logs[safeIdx] : null;
  const progressRatio = Math.min(1, Math.max(0, elapsedMs / SLIDE_DURATION_MS));
  const finaleFinished = isFinale && elapsedMs >= SLIDE_DURATION_MS;

  const kenBurnsScale = (1 + progressRatio * 0.07).toFixed(4);
  const fadeBlackOpacity =
    elapsedMs < 380 ? Math.max(0, 0.85 * (1 - elapsedMs / 380)) : 0;

  const showTitle = elapsedMs >= 400;
  const showChoice = elapsedMs >= 900;
  const showOutcome = elapsedMs >= 1500;

  const isBloodImpact =
    !isFinale &&
    showOutcome &&
    (entry?.tier === 'heavy_damage' || entry?.tier === 'instant_death');
  const isGoldImpact =
    !isFinale && showOutcome && entry?.tier === 'great_success';

  const jumpToSlide = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(totalSlides - 1, targetIdx));
    idxRef.current = clamped;
    elapsedRef.current = 0;
    lastFrameRef.current = null;
    setIdx(clamped);
    setElapsedMs(0);
  };

  const handleReplayRestart = () => {
    idxRef.current = 0;
    elapsedRef.current = 0;
    lastFrameRef.current = null;
    setIdx(0);
    setElapsedMs(0);
    setIsPaused(false);
    setPreviewSaveUrl(null);
  };

  const handleStageTap = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = (e.clientX - rect.left) / Math.max(1, rect.width);
    if (clickRatio <= 0.3) {
      jumpToSlide(safeIdx - 1);
    } else if (safeIdx < totalSlides - 1) {
      jumpToSlide(safeIdx + 1);
    } else {
      elapsedRef.current = SLIDE_DURATION_MS;
      setElapsedMs(SLIDE_DURATION_MS);
    }
  };

  const resolvedAge = finalAge ?? logs[logs.length - 1]?.age ?? 20;
  const resolvedDurationLabel =
    survivalDurationLabel || `${logs.length}턴 항해`;
  const finaleBadgeText = ending?.isGlory
    ? `전설의 연대기 · ${resolvedAge}세 은퇴`
    : `최후의 기록 · ${resolvedAge}세 전사`;
  const finaleSubHeadline = ending?.deathReason
    ? `사망 원인: ${ending.deathReason}`
    : ending?.subtitle || endingTitle;
  const originLine = `${regionName} · ${backgroundName} (${startAge}세 출항)`;
  const missionTitles = runMissions.map((m) => m.title);

  const handleSaveCardImage = async () => {
    if (isSavingImage) return;
    setIsSavingImage(true);
    try {
      const siteUrl =
        typeof window !== 'undefined' ? window.location.href : '';
      const { blob, dataUrl, fileName } = await exportFinaleCardImage({
        sceneContainer: finaleSceneWrapRef.current,
        isGlory: Boolean(ending?.isGlory),
        badgeText: finaleBadgeText,
        pirateFullName,
        endingTitle,
        subHeadline: finaleSubHeadline,
        survivalDurationLabel: resolvedDurationLabel,
        shipName: shipName || `함선 Lv.${finalShipLevel}`,
        weaponName: weaponName || '기본 무구',
        gold: finalGold,
        infamy: finalInfamy,
        originSummary: originLine,
        missionTitles,
        siteUrl,
      });

      const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
      const isInApp = /Instagram|Threads|FBAN|FBAV|KAKAOTALK|NAVER|Line/i.test(
        ua
      );
      const isMobile = /Android|iPhone|iPad|iPod/i.test(ua);

      if (isInApp || isMobile) {
        const file = new File([blob], fileName, { type: 'image/png' });
        const navWithShare = navigator as Navigator & {
          canShare?: (data: ShareData) => boolean;
        };
        if (
          typeof navWithShare.share === 'function' &&
          navWithShare.canShare?.({ files: [file] })
        ) {
          try {
            await navWithShare.share({
              files: [file],
              title: '해적으로 살아남기 연대기',
              text: `${pirateFullName} - ${endingTitle}`,
            });
            showNotice('공유 시트가 열렸습니다!');
            return;
          } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
              return;
            }
          }
        }
        // 인앱 브라우저 자동 다운로드 차단 대응: 롱터치 저장 미리보기 모달 표시
        setPreviewSaveUrl(dataUrl);
        return;
      }

      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotice(`${fileName} 이미지가 저장되었습니다!`);
    } catch {
      showNotice('카드 이미지 생성에 실패했습니다.');
    } finally {
      setIsSavingImage(false);
    }
  };

  const handleCopyThreadsText = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : '';
    const text = buildThreadsResultText({
      pirateFullName,
      endingTitle,
      endingSubtitle:
        ending?.subtitle ||
        (ending?.isGlory ? `${resolvedAge}세 은퇴` : `${resolvedAge}세 전사`),
      deathReason: ending?.deathReason,
      survivalDurationLabel: resolvedDurationLabel,
      shipName: shipName || `함선 Lv.${finalShipLevel}`,
      weaponName: weaponName || '기본 무구',
      gold: finalGold,
      infamy: finalInfamy,
      startAge,
      regionName,
      backgroundName,
      missionTitles,
      shareUrl,
    });

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedThreads(true);
    showNotice('쓰레드용 결과 텍스트가 복사되었습니다!');
    setTimeout(() => setCopiedThreads(false), 2400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/85 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="시네마틱 항해 회상"
    >
      <div
        className={`relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#070B14] border text-[#F8FAFC] shadow-2xl overflow-hidden transition-shadow duration-500 ${
          isBloodImpact
            ? 'border-rose-500/80 shadow-[0_0_45px_rgba(225,29,72,0.45)]'
            : isGoldImpact
            ? 'border-amber-400/90 shadow-[0_0_45px_rgba(251,191,36,0.4)]'
            : 'border-amber-500/45'
        }`}
      >
        {isBloodImpact && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle, rgba(225,29,72,0) 48%, rgba(225,29,72,0.5) 100%)',
            }}
          />
        )}
        {isGoldImpact && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle, rgba(251,191,36,0) 52%, rgba(251,191,36,0.28) 100%)',
            }}
          />
        )}

        {/* 상단 스토리형 분할 프로그레스 바 + 일시정지/닫기 (카드 프레임 바깥) */}
        <div className="px-3.5 sm:px-5 pt-3 pb-2 bg-slate-950/95 border-b border-slate-800/80 shrink-0 z-30">
          <div
            className="flex items-center gap-1 mb-2.5"
            aria-label={`회상 타임라인 ${safeIdx + 1} / ${totalSlides}`}
          >
            {Array.from({ length: totalSlides }).map((_, i) => {
              const fillPct =
                i < safeIdx ? 100 : i > safeIdx ? 0 : progressRatio * 100;
              return (
                <div
                  key={i}
                  className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300"
                    style={{ width: `${fillPct.toFixed(1)}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-[#FFFFFF] truncate">
                {pirateFullName} · 항해 회상록
              </div>
              <div className="text-[11px] font-bold text-amber-300/90 truncate">
                {isFinale
                  ? `FINALE · ${endingTitle}`
                  : `CHAPTER ${entry?.turn} / ${logs.length} · ${endingTitle}`}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? '회상 재생' : '회상 일시정지'}
                title={isPaused ? '재생' : '일시정지'}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 hover:text-amber-200 transition-colors cursor-pointer"
              >
                {isPaused ? (
                  <Play className="w-4 h-4 fill-current" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="회상 모달 닫기"
                title="닫기"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 시네마틱 릴 스테이지 */}
        <div
          onClick={handleStageTap}
          className="relative flex-1 overflow-y-auto select-none cursor-pointer bg-[#070B14]"
        >
          {fadeBlackOpacity > 0.01 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black z-30"
              style={{ opacity: fadeBlackOpacity }}
            />
          )}

          {!isFinale && entry ? (
            <div className="p-3.5 sm:p-5 space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-lg bg-slate-950">
                <div
                  className="w-full will-change-transform"
                  style={{ transform: `scale(${kenBurnsScale})` }}
                >
                  <PirateSceneSVG
                    sceneType={entry.sceneType}
                    regionId={regionId}
                    shipLevel={entry.shipLevel}
                    sailStyle={sailStyle}
                    isBoss={entry.isBoss}
                    eventId={entry.eventId}
                    noFrame
                    className="w-full aspect-video"
                  />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/35 z-20"
                />

                <div className="absolute top-2.5 left-2.5 right-2.5 z-30 flex items-center justify-between gap-1.5 pointer-events-none">
                  <span className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-xs text-white text-[11px] font-extrabold inline-flex items-center gap-1 border border-white/10">
                    <Compass className="w-3 h-3 text-amber-300" />
                    {entry.turn}턴 · {entry.age}세
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-xs text-amber-300 text-[11px] font-bold border border-amber-400/20">
                    {entry.era}
                  </span>
                </div>

                <div className="pointer-events-none absolute bottom-2 left-3 right-3 z-30 flex items-center justify-between text-[10px] font-semibold text-white/45">
                  <span>← 이전 장면</span>
                  <span>{isPaused ? '일시정지됨' : '다음 장면 →'}</span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#111827]/95 border border-slate-800 p-4 space-y-2.5 min-h-[188px]">
                <div
                  className={`transition-all duration-500 ${
                    showTitle
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-black text-[#FFFFFF] leading-snug flex items-center gap-1.5">
                      {entry.isBoss && (
                        <Flame className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      {entry.title}
                    </h3>
                    {showOutcome && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-black shrink-0 animate-scale-in ${REPLAY_TIER_BADGES[entry.tier]}`}
                      >
                        {entry.tierLabel}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className={`rounded-xl bg-[#1E293B] border border-amber-400/35 px-3 py-2 text-xs sm:text-sm text-slate-100 transition-all duration-500 ${
                    showChoice
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <span className="font-extrabold text-amber-300 mr-1.5">
                    [나의 선택]
                  </span>
                  <span className="font-bold">{entry.choiceText}</span>
                </div>

                <div
                  className={`space-y-2 transition-all duration-500 ${
                    showOutcome
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <p className="text-[13.5px] sm:text-[14.5px] text-[#F1F5F9] leading-relaxed">
                    {entry.outcomeText}
                  </p>

                  {entry.deathSummary && (
                    <div className="p-2.5 rounded-xl bg-rose-950/90 border border-rose-500/70 text-rose-200 text-xs font-extrabold flex items-center gap-1.5">
                      <Skull className="w-4 h-4 text-rose-300 shrink-0" />
                      <span>{entry.deathSummary}</span>
                    </div>
                  )}

                  {entry.effects && (
                    <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
                      <ReplayDeltaChip label="은화" val={entry.effects.gold} />
                      <ReplayDeltaChip label="체력" val={entry.effects.hp} />
                      <ReplayDeltaChip label="내구도" val={entry.effects.hull} />
                      <ReplayDeltaChip label="충성도" val={entry.effects.loyalty} />
                      <ReplayDeltaChip label="악명" val={entry.effects.infamy} />
                      <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-200 text-[11px] font-bold">
                        +{entry.effects.ageDelta}년 경과
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* ===== 캡처 최적화 순수 피날레 요약 카드 + 바깥 액션 바 ===== */
            <div className="p-3.5 sm:p-5 space-y-3.5">
              <div
                ref={finaleCardRef}
                className={`rounded-2xl bg-[#0B1120] p-4 sm:p-5 space-y-3.5 shadow-2xl border-2 ${
                  ending?.isGlory
                    ? 'border-amber-400/80'
                    : 'border-rose-500/80'
                }`}
              >
                {/* 1) 최상단 배지 */}
                <div className="text-center">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border ${
                      ending?.isGlory
                        ? 'bg-amber-400/15 border-amber-400/50 text-amber-200'
                        : 'bg-rose-500/20 border-rose-400/55 text-rose-200'
                    }`}
                  >
                    {ending?.isGlory ? (
                      <Crown className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Skull className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>[{finaleBadgeText}]</span>
                  </span>
                </div>

                {/* 2) 선명한 메인 일러스트 */}
                <div
                  ref={finaleSceneWrapRef}
                  className="relative rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950"
                >
                  <div
                    className="w-full will-change-transform"
                    style={{ transform: `scale(${kenBurnsScale})` }}
                  >
                    <PirateSceneSVG
                      sceneType={ending?.sceneType ?? 'ending_glory'}
                      regionId={regionId}
                      shipLevel={finalShipLevel}
                      sailStyle={sailStyle}
                      locationBadge={ending?.locationBadge}
                      hideShipBadge={Boolean(ending?.isLandDeath)}
                      noFrame
                      className="w-full aspect-video"
                    />
                  </div>
                </div>

                {/* 3) 선장 명호 & 결말 타이틀 & 사유 */}
                <div
                  className={`text-center space-y-1 transition-all duration-500 ${
                    showTitle
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-extrabold text-amber-300">
                    {pirateFullName}
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-[#FFFFFF] leading-snug">
                    {endingTitle}
                  </h3>
                  <p
                    className={`text-xs font-bold leading-snug ${
                      ending?.isGlory ? 'text-amber-200/90' : 'text-rose-300'
                    }`}
                  >
                    {finaleSubHeadline}
                  </p>
                </div>

                {/* 4) 핵심 스펙 4칸 그리드 */}
                <div
                  className={`grid grid-cols-2 gap-2 text-center transition-all duration-500 ${
                    showChoice
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <div className="rounded-xl bg-[#111827] border border-slate-800 px-2.5 py-2">
                    <div className="text-[10.5px] font-bold text-slate-400">
                      생존 턴 (항해 기간)
                    </div>
                    <div className="text-xs sm:text-sm font-black text-[#F8FAFC] mt-0.5 truncate">
                      {resolvedDurationLabel}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#111827] border border-slate-800 px-2.5 py-2">
                    <div className="text-[10.5px] font-bold text-slate-400">
                      최종 함선 등급
                    </div>
                    <div className="text-xs sm:text-sm font-black text-amber-300 mt-0.5 truncate">
                      {shipName || `함선 Lv.${finalShipLevel}`}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#111827] border border-slate-800 px-2.5 py-2">
                    <div className="text-[10.5px] font-bold text-slate-400">
                      최종 무기 등급
                    </div>
                    <div className="text-xs sm:text-sm font-black text-rose-300 mt-0.5 truncate">
                      {weaponName || '기본 무구'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#111827] border border-slate-800 px-2.5 py-2">
                    <div className="text-[10.5px] font-bold text-slate-400">
                      최종 은화 · 악명
                    </div>
                    <div className="text-xs sm:text-sm font-black text-amber-300 mt-0.5 truncate">
                      {finalGold.toLocaleString()}냥 · 악명 {finalInfamy}
                    </div>
                  </div>
                </div>

                {/* 5) 출항 배경 1줄 & 달성 히든 미션 */}
                <div
                  className={`rounded-xl bg-[#111827] border border-slate-800 px-3 py-2.5 space-y-1.5 transition-all duration-500 ${
                    showOutcome
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <div className="text-[11px] font-bold text-slate-300 truncate">
                    출항 배경: <span className="text-slate-100">{originLine}</span>
                  </div>
                  <div className="flex items-center flex-wrap gap-1.5">
                    {runMissions.length > 0 ? (
                      runMissions.map((m) => (
                        <span
                          key={m.id}
                          className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold"
                        >
                          {m.title}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10.5px] font-medium text-slate-500">
                        이번 항해 달성 히든 미션 없음
                      </span>
                    )}
                  </div>
                </div>

                {/* 6) 하단 워터마크 */}
                <div className="text-right text-[10.5px] font-bold text-slate-500 tracking-wide">
                  BrainPick · 해적으로 살아남기
                </div>
              </div>

              {/* 피날레 하단 액션 버튼 영역 (카드 프레임 바깥) */}
              <div
                onClick={(e) => e.stopPropagation()}
                className={`space-y-2 transition-all duration-500 ${
                  finaleFinished || isPaused
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2 pointer-events-none'
                }`}
              >
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCardImage}
                    disabled={isSavingImage}
                    className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-105 disabled:opacity-60 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>{isSavingImage ? '생성 중...' : '카드 이미지 저장'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyThreadsText}
                    className="py-2.5 px-3 rounded-2xl bg-[#1E293B] hover:bg-slate-700 border border-amber-400/50 text-amber-300 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedThreads ? (
                      <Check className="w-4 h-4 shrink-0" />
                    ) : (
                      <Copy className="w-4 h-4 shrink-0" />
                    )}
                    <span>{copiedThreads ? '복사 완료!' : '결과 텍스트 복사'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleReplayRestart}
                    className="py-2.5 px-3 rounded-2xl bg-[#111827] hover:bg-slate-800 border border-slate-700 text-slate-200 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    회상 다시 재생
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="py-2.5 px-3 rounded-2xl bg-[#111827] hover:bg-slate-800 border border-slate-700 text-slate-300 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-4 h-4 shrink-0" />
                    닫기
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 인앱 브라우저 롱터치 이미지 저장용 미리보기 오버레이 */}
        {previewSaveUrl && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 z-50 bg-black/90 backdrop-blur-xs flex flex-col items-center justify-center p-4 gap-3 animate-fade-in"
          >
            <div className="text-center space-y-1">
              <div className="text-sm font-black text-amber-300">
                이미지를 길게 눌러 저장해 주세요
              </div>
              <p className="text-[11px] text-slate-300">
                인앱 브라우저에서는 아래 카드를 꾹 눌러 &apos;사진첩에 저장&apos;을 선택하세요.
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewSaveUrl}
              alt={`${pirateFullName} 피날레 요약 카드`}
              className="max-h-[68dvh] w-auto rounded-2xl border border-slate-700 shadow-2xl select-auto"
            />
            <button
              type="button"
              onClick={() => setPreviewSaveUrl(null)}
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-extrabold text-white cursor-pointer"
            >
              미리보기 닫기
            </button>
          </div>
        )}

        {/* 모달 내부 알림 토스트 */}
        {modalNotice && (
          <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/95 border border-amber-400/50 text-amber-200 text-xs font-extrabold shadow-xl whitespace-nowrap">
            {modalNotice}
          </div>
        )}
      </div>
    </div>
  );
}
