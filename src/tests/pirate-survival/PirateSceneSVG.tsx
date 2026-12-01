'use client';

import { useEffect, useRef } from 'react';
import { getShipSpec, type SceneType, type SeaRegionId } from './pirateData';

interface Palette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  sunColor: string;
  sunGlow: string;
  cloudColor: string;
  seaBack: string;
  seaMid: string;
  seaFront: string;
  islandColor: string;
}

const REGION_PALETTES: Record<SeaRegionId, Palette> = {
  ea: {
    skyTop: '#161124',
    skyMid: '#5b2b3e',
    skyBottom: '#d97757',
    sunColor: '#fde68a',
    sunGlow: 'rgba(251, 146, 60, 0.38)',
    cloudColor: 'rgba(254, 215, 170, 0.18)',
    seaBack: '#1c3e4f',
    seaMid: '#122b38',
    seaFront: '#091822',
    islandColor: '#111822',
  },
  caribbean: {
    skyTop: '#0369a1',
    skyMid: '#0ea5e9',
    skyBottom: '#7dd3fc',
    sunColor: '#fef9c3',
    sunGlow: 'rgba(254, 240, 138, 0.45)',
    cloudColor: 'rgba(255, 255, 255, 0.35)',
    seaBack: '#14b8a6',
    seaMid: '#0d9488',
    seaFront: '#0f766e',
    islandColor: '#134e4a',
  },
  south_china: {
    skyTop: '#240c4f',
    skyMid: '#6d28d9',
    skyBottom: '#f43f5e',
    sunColor: '#fed7aa',
    sunGlow: 'rgba(244, 63, 94, 0.4)',
    cloudColor: 'rgba(253, 186, 116, 0.2)',
    seaBack: '#1e3a5f',
    seaMid: '#172e4d',
    seaFront: '#0c192c',
    islandColor: '#141b29',
  },
  mediterranean: {
    skyTop: '#1e3a8a',
    skyMid: '#2563eb',
    skyBottom: '#93c5fd',
    sunColor: '#fef9c3',
    sunGlow: 'rgba(253, 224, 71, 0.35)',
    cloudColor: 'rgba(255, 255, 255, 0.3)',
    seaBack: '#1d4ed8',
    seaMid: '#1e40af',
    seaFront: '#172554',
    islandColor: '#1e293b',
  },
  indian: {
    skyTop: '#451a03',
    skyMid: '#b45309',
    skyBottom: '#f59e0b',
    sunColor: '#fef08a',
    sunGlow: 'rgba(251, 191, 36, 0.45)',
    cloudColor: 'rgba(254, 240, 138, 0.22)',
    seaBack: '#1e3a8a',
    seaMid: '#172554',
    seaFront: '#0f172a',
    islandColor: '#292524',
  },
  north_atlantic: {
    skyTop: '#070b13',
    skyMid: '#1e293b',
    skyBottom: '#475569',
    sunColor: '#cbd5e1',
    sunGlow: 'rgba(148, 163, 184, 0.22)',
    cloudColor: 'rgba(100, 116, 139, 0.28)',
    seaBack: '#1e293b',
    seaMid: '#0f172a',
    seaFront: '#020617',
    islandColor: '#020617',
  },
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  vrot: number;
  color: string;
  kind: 'rain' | 'spark' | 'smoke' | 'ring' | 'splinter' | 'gold' | 'bubble';
}

function drawWavingFlag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  height: number,
  t: number,
  sailStyle: 'patched' | 'navy' | 'pirate',
  isGhost = false
) {
  ctx.save();
  ctx.translate(x, y);
  const w1 = Math.sin(t * 7) * 2.5;
  const w2 = Math.cos(t * 7 + 1.2) * 3.5;

  ctx.fillStyle = isGhost
    ? 'rgba(103, 232, 249, 0.8)'
    : sailStyle === 'navy'
    ? '#1d4ed8'
    : sailStyle === 'patched'
    ? '#991b1b'
    : '#0f172a';

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-len * 0.5, w1, -len, w2);
  ctx.lineTo(-len * 0.85, height * 0.5 + w2);
  ctx.lineTo(-len, height + w2);
  ctx.quadraticCurveTo(-len * 0.5, height + w1, 0, height);
  ctx.closePath();
  ctx.fill();

  // 문양 디테일
  ctx.fillStyle = sailStyle === 'navy' ? '#fde047' : '#f8fafc';
  if (sailStyle === 'navy') {
    ctx.fillRect(-len * 0.55, height * 0.35 + w1 * 0.5, len * 0.3, 2);
  } else {
    ctx.beginPath();
    ctx.arc(-len * 0.42, height * 0.5 + w1 * 0.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSailDetails(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sailStyle: 'patched' | 'navy' | 'pirate',
  isEast: boolean
) {
  if (isEast) {
    // 삿갓/대나무 늑골 선
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
    ctx.lineWidth = 1.2;
    for (let i = 1; i <= 3; i++) {
      const ly = y + (h * i) / 4;
      ctx.beginPath();
      ctx.moveTo(x, ly);
      ctx.lineTo(x + w, ly + 2);
      ctx.stroke();
    }
  }
  if (sailStyle === 'patched') {
    // 기워 입은 패치 자국
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.fillRect(x + w * 0.25, y + h * 0.35, w * 0.32, h * 0.26);
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + w * 0.25, y + h * 0.35, w * 0.32, h * 0.26);
  } else if (sailStyle === 'navy') {
    // 해군/상선 문장 띠
    ctx.fillStyle = 'rgba(29, 78, 216, 0.65)';
    ctx.fillRect(x + w * 0.15, y + h * 0.42, w * 0.7, h * 0.14);
  }
}

function drawPlayerShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  shipLevel: number,
  regionId: SeaRegionId,
  sailStyle: 'patched' | 'navy' | 'pirate',
  t: number,
  broken = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  const isEast = regionId === 'ea' || regionId === 'south_china';
  const isMed = regionId === 'mediterranean';
  const isGhost = shipLevel >= 20;
  const isTurtleMode = shipLevel === 13 || (isEast && shipLevel >= 13 && shipLevel <= 15);

  if (isGhost) {
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 16;
    ctx.globalAlpha = 0.86;
  }

  // 등급별 선체 규모 계산 (Lv.1~20 점진 진화)
  const tierStage =
    shipLevel <= 3
      ? 1
      : shipLevel <= 7
      ? 2
      : shipLevel <= 12
      ? 3
      : shipLevel <= 17
      ? 4
      : 5;

  const halfW = 36 + tierStage * 11;
  const hullH = 18 + tierStage * 3;
  const cannonCount = shipLevel <= 2 ? 0 : Math.min(7, Math.floor((shipLevel + 1) / 3));
  const mastCount = shipLevel <= 3 ? 1 : shipLevel <= 9 ? 2 : 3;

  // 선체 그리기
  ctx.fillStyle = isGhost
    ? '#164e63'
    : tierStage >= 4
    ? '#2b160a'
    : tierStage >= 2
    ? '#3f2211'
    : '#5c371e';
  ctx.strokeStyle = isGhost ? '#67e8f9' : '#120803';
  ctx.lineWidth = 2.4;

  ctx.beginPath();
  ctx.moveTo(-halfW, -2);
  ctx.lineTo(halfW + 6, -4);
  ctx.lineTo(halfW - 12, hullH);
  ctx.lineTo(-halfW + 14, hullH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 황금/철갑 장갑 띠 (Lv.8+)
  if (shipLevel >= 8) {
    ctx.strokeStyle = shipLevel >= 16 ? '#fbbf24' : '#94a3b8';
    ctx.lineWidth = shipLevel >= 16 ? 2.5 : 2;
    ctx.beginPath();
    ctx.moveTo(-halfW + 4, 4);
    ctx.lineTo(halfW, 2);
    ctx.stroke();
  }

  // 선수상 (서양식 또는 대형 전함 Lv.10+)
  if (!isEast && shipLevel >= 6) {
    ctx.fillStyle = shipLevel >= 15 ? '#fbbf24' : '#d6d3d1';
    ctx.beginPath();
    ctx.moveTo(halfW + 4, -4);
    ctx.lineTo(halfW + 18, -14);
    ctx.lineTo(halfW + 10, 4);
    ctx.closePath();
    ctx.fill();
  }

  // 선미 루각 (Lv.6+)
  if (shipLevel >= 6) {
    const cabinW = 18 + tierStage * 4;
    const cabinH = 8 + tierStage * 2;
    ctx.fillStyle = isGhost ? '#0e7490' : '#4a2914';
    ctx.fillRect(-halfW + 2, -cabinH - 2, cabinW, cabinH);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-halfW + 7, -cabinH + 2, 4, 4);
    if (tierStage >= 4) {
      ctx.fillRect(-halfW + 15, -cabinH + 2, 4, 4);
    }
  }

  // 지중해 갤리선 노 (Oars)
  if (isMed) {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    for (let ox = -halfW + 18; ox <= halfW - 18; ox += 12) {
      const rowSway = Math.sin(t * 4 + ox * 0.1) * 3;
      ctx.beginPath();
      ctx.moveTo(ox, hullH * 0.65);
      ctx.lineTo(ox - 8 + rowSway, hullH + 14);
      ctx.stroke();
    }
  }

  // 포문 (Cannons)
  if (cannonCount > 0) {
    ctx.fillStyle = '#020617';
    const span = halfW * 1.15;
    for (let i = 0; i < cannonCount; i++) {
      const cx = -span * 0.5 + (span * i) / Math.max(1, cannonCount - 1);
      ctx.fillRect(cx - 3, hullH * 0.42, 6, 6);
    }
  }

  // 갑판 위 선원 실루엣
  ctx.fillStyle = '#0f172a';
  const crewCount = Math.min(4, tierStage + 1);
  for (let i = 0; i < crewCount; i++) {
    const cx = -halfW * 0.35 + i * 18;
    ctx.beginPath();
    ctx.arc(cx, -10, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 2.5, -7, 5, 6);
  }

  // 흔들리는 따뜻한 랜턴 불빛
  const lanternX = -halfW + 6;
  const lanternY = shipLevel >= 6 ? -18 - tierStage * 2 : -10;
  const lanternSway = Math.sin(t * 4.5) * 2;
  ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.beginPath();
  ctx.arc(lanternX + lanternSway, lanternY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(lanternX + lanternSway, lanternY, 3, 0, Math.PI * 2);
  ctx.fill();

  // 거북선형 철갑 지붕 (Lv.13 특화!)
  if (isTurtleMode && !broken) {
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-halfW + 12, -2);
    ctx.quadraticCurveTo(0, -34, halfW - 8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    for (let sx = -halfW + 24; sx <= halfW - 22; sx += 14) {
      ctx.beginPath();
      ctx.moveTo(sx - 2.5, -14);
      ctx.lineTo(sx, -24);
      ctx.lineTo(sx + 2.5, -14);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 돛대 & 돛 (해역별 + 등급별 진화)
  const mastXs =
    mastCount === 1
      ? [0]
      : mastCount === 2
      ? [-halfW * 0.22, halfW * 0.36]
      : [-halfW * 0.45, 2, halfW * 0.48];

  mastXs.forEach((mx, mIdx) => {
    const isMain = (mastCount === 1 && mIdx === 0) || (mastCount >= 2 && mIdx === (mastCount === 2 ? 0 : 1));
    const mHeight = (isMain ? 56 : 44) + tierStage * 9;

    ctx.strokeStyle = isGhost ? '#67e8f9' : '#27160b';
    ctx.lineWidth = isMain ? 3.8 : 3;
    ctx.beginPath();
    ctx.moveTo(mx, -3);
    ctx.lineTo(broken ? mx + 10 : mx, broken ? -mHeight * 0.48 : -mHeight);
    ctx.stroke();

    if (broken) return;

    const sailBaseColor = isGhost
      ? 'rgba(165, 243, 252, 0.72)'
      : isEast
      ? '#fef3c7'
      : '#f8fafc';
    ctx.fillStyle = sailBaseColor;
    ctx.strokeStyle = isGhost ? '#22d3ee' : '#94a3b8';
    ctx.lineWidth = 1.4;

    if (isMed) {
      // 삼각 라틴 돛 (Lateen Sail)
      const sw = isMain ? 34 + tierStage * 4 : 26 + tierStage * 3;
      ctx.beginPath();
      ctx.moveTo(mx - sw * 0.65, -mHeight * 0.32);
      ctx.lineTo(mx + sw * 0.65, -mHeight * 0.92);
      ctx.lineTo(mx + sw * 0.25, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (isEast) {
      // 동양 정크 삿갓/대나무 늑골 돛
      const sw = isMain ? 28 + tierStage * 3 : 22 + tierStage * 2;
      const sh = mHeight * 0.68;
      const sx = mx - sw * 0.55;
      const sy = -mHeight * 0.88;
      ctx.beginPath();
      ctx.moveTo(sx + 4, sy);
      ctx.lineTo(sx + sw, sy + 6);
      ctx.lineTo(sx + sw - 4, sy + sh);
      ctx.lineTo(sx, sy + sh - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailDetails(ctx, sx, sy, sw, sh, sailStyle, true);
    } else {
      // 서양 사각 돛 (Lv.14+는 2단/3단 돛!)
      const sw = isMain ? 30 + tierStage * 3.5 : 22 + tierStage * 2.5;
      const upperH = mHeight * 0.32;
      const lowerH = mHeight * 0.36;
      if (shipLevel >= 10 && isMain) {
        ctx.fillRect(mx - sw * 0.44, -mHeight * 0.9, sw * 0.88, upperH);
        ctx.strokeRect(mx - sw * 0.44, -mHeight * 0.9, sw * 0.88, upperH);
        ctx.fillRect(mx - sw * 0.52, -mHeight * 0.52, sw * 1.04, lowerH);
        ctx.strokeRect(mx - sw * 0.52, -mHeight * 0.52, sw * 1.04, lowerH);
        drawSailDetails(ctx, mx - sw * 0.52, -mHeight * 0.52, sw * 1.04, lowerH, sailStyle, false);
      } else {
        const sh = mHeight * 0.62;
        ctx.beginPath();
        ctx.moveTo(mx - sw * 0.5, -mHeight * 0.86);
        ctx.quadraticCurveTo(mx + sw * 0.1, -mHeight * 0.55, mx - sw * 0.5, -mHeight * 0.86 + sh);
        ctx.lineTo(mx + sw * 0.46, -mHeight * 0.86 + sh);
        ctx.quadraticCurveTo(mx + sw * 0.72, -mHeight * 0.55, mx + sw * 0.46, -mHeight * 0.86);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawSailDetails(ctx, mx - sw * 0.45, -mHeight * 0.86, sw * 0.9, sh, sailStyle, false);
      }
    }

    if (isMain) {
      drawWavingFlag(ctx, mx, -mHeight, 26 + tierStage * 3, 10, t, sailStyle, isGhost);
    }
  });

  ctx.restore();
}

function drawTurtleEnemy(ctx: CanvasRenderingContext2D, x: number, y: number, tilt: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  ctx.fillStyle = '#451a03';
  ctx.strokeStyle = '#1c0a00';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-76, 4);
  ctx.lineTo(76, 4);
  ctx.lineTo(60, 28);
  ctx.lineTo(-60, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-64, 4);
  ctx.quadraticCurveTo(0, -36, 64, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  for (const sx of [-42, -26, -10, 6, 22, 38]) {
    ctx.beginPath();
    ctx.moveTo(sx - 3, -10);
    ctx.lineTo(sx, -24);
    ctx.lineTo(sx + 3, -10);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(-64, 4);
  ctx.lineTo(-92, -12);
  ctx.lineTo(-82, 8);
  ctx.closePath();
  ctx.fill();

  // 유황 연기
  const smokeR = 6 + Math.sin(t * 5) * 2;
  ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.beginPath();
  ctx.arc(-98, -14, smokeR, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawEnemyGalleon(ctx: CanvasRenderingContext2D, x: number, y: number, tilt: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  ctx.fillStyle = '#311b10';
  ctx.strokeStyle = '#0f0804';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(42, 26);
  ctx.lineTo(-42, 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#1c0f07';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(-10, -78);
  ctx.moveTo(26, 0);
  ctx.lineTo(26, -58);
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-30, -68, 36, 44);
  ctx.fillRect(14, -50, 26, 32);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-10, -78, 22, 10);

  ctx.restore();
}

export default function PirateSceneSVG({
  sceneType,
  regionId,
  shipLevel = 1,
  sailStyle = 'pirate',
  isBoss = false,
}: {
  sceneType: SceneType;
  regionId: SeaRegionId;
  shipLevel?: number;
  sailStyle?: 'patched' | 'navy' | 'pirate';
  isBoss?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ sceneType, regionId, shipLevel, sailStyle, isBoss });

  useEffect(() => {
    stateRef.current = { sceneType, regionId, shipLevel, sailStyle, isBoss };
  }, [sceneType, regionId, shipLevel, sailStyle, isBoss]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = 640;
    const H = 360;
    const particles: Particle[] = [];

    const spawnParticles = (st: SceneType, bossMode: boolean) => {
      if (bossMode) {
        // 보스 대함대 조우 시 짙은 포연과 불꽃 다량 생성
        if (Math.random() < 0.85) {
          const isSpark = Math.random() < 0.35;
          particles.push({
            x: 240 + Math.random() * 340,
            y: 165 + Math.random() * 65,
            vx: (Math.random() - 0.5) * 2.8,
            vy: -1.1 - Math.random() * 2.0,
            size: isSpark ? 3 + Math.random() * 2.5 : 13 + Math.random() * 18,
            alpha: isSpark ? 0.88 : 0.45,
            rot: 0,
            vrot: 0,
            color: isSpark ? '#fb923c' : '#94a3b8',
            kind: isSpark ? 'spark' : 'smoke',
          });
        }
      }
      if (st === 'storm' || st === 'shipwreck') {
        for (let i = 0; i < 5; i++) {
          particles.push({
            x: Math.random() * (W + 120),
            y: -10,
            vx: -4 - Math.random() * 2,
            vy: 10 + Math.random() * 4,
            size: 16,
            alpha: 0.5,
            rot: 0,
            vrot: 0,
            color: '#cbd5e1',
            kind: 'rain',
          });
        }
      } else if (st === 'battle' || st === 'eastern_fleet' || st === 'ending_death_explosion') {
        if (Math.random() < 0.5) {
          const isRing = Math.random() < 0.14;
          const isSplinter = Math.random() < 0.22;
          particles.push({
            x: st === 'ending_death_explosion' ? 280 + Math.random() * 80 : 255 + Math.random() * 140,
            y: st === 'ending_death_explosion' ? 190 + Math.random() * 40 : 185 + Math.random() * 25,
            vx: (Math.random() - 0.5) * (isSplinter ? 5.5 : 2.2),
            vy: isSplinter ? -2.5 - Math.random() * 3 : -0.9 - Math.random() * 1.6,
            size: isRing ? 6 : isSplinter ? 7 : 9 + Math.random() * 12,
            alpha: isRing ? 0.7 : 0.72,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.25,
            color: isSplinter ? '#92400e' : Math.random() < 0.4 ? '#fb923c' : '#e2e8f0',
            kind: isRing ? 'ring' : isSplinter ? 'splinter' : Math.random() < 0.4 ? 'spark' : 'smoke',
          });
        }
      } else if (st === 'treasure' || st === 'ending_glory') {
        if (Math.random() < 0.4) {
          particles.push({
            x: 110 + Math.random() * 420,
            y: 230 + Math.random() * 20,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -1.2 - Math.random() * 1.4,
            size: 3 + Math.random() * 3,
            alpha: 0.92,
            rot: 0,
            vrot: 0,
            color: '#fde047',
            kind: 'gold',
          });
        }
      } else if (st === 'ending_death_sinking') {
        if (Math.random() < 0.4) {
          particles.push({
            x: 160 + Math.random() * 320,
            y: 280 + Math.random() * 50,
            vx: (Math.random() - 0.5) * 0.7,
            vy: -1.2 - Math.random() * 1.4,
            size: 3 + Math.random() * 5,
            alpha: 0.72,
            rot: 0,
            vrot: 0,
            color: '#7dd3fc',
            kind: 'bubble',
          });
        }
      } else if (st === 'tavern' || st === 'mutiny' || st === 'ending_death_poison') {
        if (Math.random() < 0.28) {
          particles.push({
            x: 230 + Math.random() * 180,
            y: 225,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -1.0 - Math.random() * 0.8,
            size: 2.2 + Math.random() * 2.5,
            alpha: 0.75,
            rot: 0,
            vrot: 0,
            color: st === 'ending_death_poison' ? '#a855f7' : '#fb923c',
            kind: 'spark',
          });
        }
      }
    };

    let rafId = 0;
    const render = (now: number) => {
      const t = now * 0.001;
      const {
        sceneType: st,
        regionId: reg,
        shipLevel: lvl,
        sailStyle: ss,
        isBoss: bossMode,
      } = stateRef.current;
      const pal = REGION_PALETTES[reg] ?? REGION_PALETTES.ea;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr;
        canvas.height = H * dpr;
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.scale(dpr, dpr);

        const isStormy = st === 'storm' || st === 'shipwreck';
        const isIndoor =
          st === 'tavern' ||
          st === 'pardon' ||
          st === 'ending_death_disease' ||
          st === 'ending_death_poison';
        const isSinking = st === 'ending_death_sinking';
        const isBloodMoon = st === 'ending_death_execution';

        // 1. 하늘 / 실내 배경
        if (isIndoor) {
          const roomGrad = ctx.createLinearGradient(0, 0, 0, H);
          roomGrad.addColorStop(0, st === 'pardon' ? '#2c1e12' : '#140c08');
          roomGrad.addColorStop(1, '#070403');
          ctx.fillStyle = roomGrad;
          ctx.fillRect(0, 0, W, H);
        } else {
          const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.74);
          if (isSinking) {
            skyGrad.addColorStop(0, '#020617');
            skyGrad.addColorStop(0.55, '#082f49');
            skyGrad.addColorStop(1, '#0c4a6e');
          } else if (isBloodMoon) {
            skyGrad.addColorStop(0, '#09040b');
            skyGrad.addColorStop(0.6, '#450a0a');
            skyGrad.addColorStop(1, '#991b1b');
          } else if (isStormy) {
            skyGrad.addColorStop(0, '#070b14');
            skyGrad.addColorStop(0.6, '#1e293b');
            skyGrad.addColorStop(1, '#334155');
          } else {
            skyGrad.addColorStop(0, bossMode ? '#22060c' : pal.skyTop);
            skyGrad.addColorStop(0.55, bossMode ? '#6b1420' : pal.skyMid);
            skyGrad.addColorStop(1, bossMode ? '#b91c1c' : pal.skyBottom);
          }
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, W, H);

          // 태양/달 & 은은한 후광(Glow)
          if (!isStormy && !isSinking) {
            const orbX = isBloodMoon ? 485 : 508;
            const orbY = isBloodMoon ? 92 : 94;
            const halo = ctx.createRadialGradient(orbX, orbY, 10, orbX, orbY, 105);
            halo.addColorStop(0, isBloodMoon ? 'rgba(239, 68, 68, 0.55)' : pal.sunGlow);
            halo.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(orbX, orbY, 105, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = isBloodMoon ? '#ef4444' : pal.sunColor;
            ctx.beginPath();
            ctx.arc(orbX, orbY, isBloodMoon ? 42 : 34, 0, Math.PI * 2);
            ctx.fill();
          }

          // 천천히 흐르는 입체 구름
          if (!isSinking) {
            for (let ci = 0; ci < 3; ci++) {
              const cx = ((t * (10 + ci * 4) + ci * 220) % (W + 240)) - 120;
              const cy = 48 + ci * 32;
              ctx.fillStyle = isStormy ? 'rgba(15, 23, 42, 0.55)' : pal.cloudColor;
              ctx.beginPath();
              ctx.ellipse(cx, cy, 78, 18, 0, 0, Math.PI * 2);
              ctx.ellipse(cx + 35, cy - 8, 52, 16, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // 번개 섬광 (북대서양 또는 폭풍우)
          if ((isStormy || reg === 'north_atlantic') && Math.sin(t * 2.8) > 0.93) {
            ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
            ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(475, 14);
            ctx.lineTo(445, 92);
            ctx.lineTo(470, 92);
            ctx.lineTo(426, 196);
            ctx.stroke();
          }

          // 원경 섬/절벽 실루엣
          if (!isSinking && !isBloodMoon) {
            ctx.fillStyle = pal.islandColor;
            ctx.beginPath();
            if (reg === 'ea' || reg === 'south_china') {
              ctx.moveTo(0, 248);
              ctx.quadraticCurveTo(45, 178, 95, 224);
              ctx.quadraticCurveTo(135, 196, 178, 248);
              ctx.moveTo(465, 248);
              ctx.quadraticCurveTo(530, 172, 582, 220);
              ctx.quadraticCurveTo(615, 194, 640, 248);
            } else {
              ctx.moveTo(18, 248);
              ctx.quadraticCurveTo(110, 206, 205, 248);
              ctx.moveTo(455, 248);
              ctx.quadraticCurveTo(550, 204, 640, 248);
            }
            ctx.fill();

            if (reg === 'ea') {
              const fogShift = Math.sin(t * 0.4) * 28;
              ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
              ctx.beginPath();
              ctx.ellipse(180 + fogShift, 222, 175, 24, 0, 0, Math.PI * 2);
              ctx.ellipse(470 - fogShift, 232, 190, 22, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // 2. 장면별 메인 아트
        const bob = Math.sin(t * 2.1) * 5;
        const pitch = Math.sin(t * 1.7) * (isStormy ? 0.13 : 0.045);

        // 보스전 원경 대함대 실루엣 (다수의 적 전함)
        if (bossMode && !isIndoor) {
          ctx.save();
          ctx.globalAlpha = 0.72;
          drawEnemyGalleon(ctx, 355, 226 + bob * 0.5, -pitch * 0.5);
          drawEnemyGalleon(ctx, 560, 224 - bob * 0.6, pitch * 0.4);
          if (reg === 'ea' || reg === 'south_china') {
            drawTurtleEnemy(ctx, 430, 222 + bob * 0.4, -pitch * 0.4, t);
          }
          ctx.restore();
        }

        if (st === 'voyage') {
          drawPlayerShip(ctx, 320, 226 + bob, pitch, lvl, reg, ss, t, false);
        } else if (st === 'storm') {
          drawPlayerShip(ctx, 290, 228 + bob * 1.6, pitch - 0.12, lvl, reg, ss, t, false);
        } else if (st === 'battle') {
          drawPlayerShip(ctx, 185, 226 + bob, pitch, lvl, reg, ss, t, false);
          drawEnemyGalleon(ctx, 475, 224 - bob * 0.8, -pitch);
          const shotProgress = (t * 0.9) % 1;
          const sx = 240 + shotProgress * 195;
          const sy = 212 - Math.sin(shotProgress * Math.PI) * 58;
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(sx, sy, 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'eastern_fleet') {
          drawPlayerShip(ctx, 175, 226 + bob, pitch, lvl, reg, ss, t, false);
          drawTurtleEnemy(ctx, 470, 224 - bob * 0.9, -pitch * 0.8, t);
        } else if (st === 'shipwreck') {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(350, 260);
          ctx.lineTo(425, 172);
          ctx.lineTo(505, 260);
          ctx.closePath();
          ctx.fill();
          drawPlayerShip(ctx, 330, 218 + bob * 0.4, 0.28, lvl, reg, ss, t, true);
        } else if (st === 'treasure') {
          drawPlayerShip(ctx, 475, 222 + bob * 0.6, pitch * 0.6, lvl, reg, ss, t, false);
          ctx.fillStyle = '#a16207';
          ctx.beginPath();
          ctx.moveTo(0, 255);
          ctx.quadraticCurveTo(170, 215, 320, 275);
          ctx.lineTo(320, H);
          ctx.lineTo(0, H);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#78350f';
          ctx.fillRect(110, 224, 96, 54);
          ctx.fillStyle = '#fbbf24';
          for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.arc(124 + i * 14, 224, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (st === 'tavern') {
          const flicker = 0.16 + Math.sin(t * 9) * 0.04;
          ctx.fillStyle = `rgba(245, 158, 11, ${flicker})`;
          ctx.beginPath();
          ctx.arc(320, 115, 118, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(306, 78, 28, 38);
          ctx.fillStyle = '#451a03';
          ctx.fillRect(200, 252, 240, 18);
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(245, 198, 20, 0, Math.PI * 2);
          ctx.arc(395, 198, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(212, 252);
          ctx.quadraticCurveTo(245, 212, 278, 252);
          ctx.moveTo(362, 252);
          ctx.quadraticCurveTo(395, 212, 428, 252);
          ctx.fill();
        } else if (st === 'mutiny') {
          drawPlayerShip(ctx, 320, 228 + bob, pitch, lvl, reg, ss, t, false);
          ctx.fillStyle = 'rgba(249, 115, 22, 0.25)';
          ctx.beginPath();
          ctx.arc(320, 195, 92, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'pardon') {
          ctx.fillStyle = '#fef3c7';
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 4;
          ctx.fillRect(170, 50, 300, 260);
          ctx.strokeRect(170, 50, 300, 260);
          ctx.strokeStyle = '#78350f';
          for (let ly = 96; ly <= 186; ly += 28) {
            ctx.beginPath();
            ctx.moveTo(210, ly);
            ctx.lineTo(430, ly);
            ctx.stroke();
          }
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(395, 246, 30, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'gallows') {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(340, 232, 180, 20);
          ctx.fillStyle = '#292524';
          ctx.fillRect(368, 76, 14, 156);
          ctx.fillRect(368, 76, 108, 14);
          ctx.strokeStyle = '#d6d3d1';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(456, 90);
          ctx.lineTo(456, 154);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(456, 166, 9, 12, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (st === 'ending_glory') {
          // 황금빛 항구 + 보물 상자 + 호위 기함
          ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
          ctx.beginPath();
          ctx.arc(320, 152, 125, 0, Math.PI * 2);
          ctx.fill();
          drawPlayerShip(ctx, 155, 228 + bob * 0.5, pitch * 0.5, Math.max(1, lvl - 3), reg, ss, t, false);
          drawPlayerShip(ctx, 485, 228 + bob * 0.5, pitch * 0.5, Math.max(1, lvl - 2), reg, ss, t, false);
          drawPlayerShip(ctx, 320, 222 + bob * 0.7, pitch * 0.6, lvl, reg, ss, t, false);
          // 앞쪽 보물 상자
          ctx.fillStyle = '#78350f';
          ctx.fillRect(46, 250, 74, 42);
          ctx.fillStyle = '#fbbf24';
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(58 + i * 16, 248, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (st === 'ending_death_sinking') {
          // 1. 격침·수장: 두 동강 난 배가 깊은 바닷속으로 가라앉음
          ctx.save();
          ctx.globalAlpha = 0.88;
          drawPlayerShip(ctx, 255, 196 + Math.sin(t) * 6, 0.44, lvl, reg, ss, t, true);
          drawPlayerShip(ctx, 405, 214 - Math.sin(t) * 5, -0.38, Math.max(1, lvl - 2), reg, ss, t, true);
          ctx.restore();
        } else if (st === 'ending_death_execution') {
          // 2. 처형·교수형: 붉은 보름달 아래 교수대 + 까마귀 실루엣
          ctx.fillStyle = '#18181b';
          ctx.fillRect(190, 244, 260, 22);
          ctx.fillRect(230, 72, 16, 172);
          ctx.fillRect(230, 72, 130, 16);
          const sway = Math.sin(t * 2) * 5;
          ctx.strokeStyle = '#e4e4e7';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(335, 88);
          ctx.lineTo(335 + sway, 162);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(335 + sway, 178, 12, 16, 0, 0, Math.PI * 2);
          ctx.stroke();
          // 날아가는 까마귀 3마리
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 2.5;
          [0, 1, 2].forEach((ci) => {
            const cx = ((t * 32 + ci * 130) % 520) + 60;
            const cy = 58 + ci * 22 + Math.sin(t * 6 + ci) * 4;
            ctx.beginPath();
            ctx.moveTo(cx - 10, cy + 4);
            ctx.quadraticCurveTo(cx - 4, cy - 5, cx, cy);
            ctx.quadraticCurveTo(cx + 4, cy - 5, cx + 10, cy + 4);
            ctx.stroke();
          });
        } else if (st === 'ending_death_mutiny') {
          // 3. 선상 반란·피살: 어두운 갑판 위 선장 모자, 피 묻은 사브르, 엎질러진 럼주병
          ctx.fillStyle = '#2e1a0f';
          ctx.fillRect(0, 215, W, 145);
          ctx.strokeStyle = '#1a0e07';
          ctx.lineWidth = 2;
          for (let py = 235; py < H; py += 26) {
            ctx.beginPath();
            ctx.moveTo(0, py);
            ctx.lineTo(W, py);
            ctx.stroke();
          }
          // 핏자국 웅덩이
          ctx.fillStyle = 'rgba(153, 27, 27, 0.82)';
          ctx.beginPath();
          ctx.ellipse(315, 286, 84, 22, 0.08, 0, Math.PI * 2);
          ctx.fill();
          // 떨어진 선장 삼각모
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(180, 258);
          ctx.quadraticCurveTo(232, 206, 286, 256);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          // 피 묻은 사브르 칼
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(310, 278);
          ctx.quadraticCurveTo(385, 250, 445, 212);
          ctx.stroke();
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(425, 214, 16, 6);
          // 엎질러진 럼주병
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.ellipse(480, 282, 26, 12, -0.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'ending_death_explosion') {
          // 4. 포격·화약 폭발·소사: 불타는 화약통과 찢어진 불타는 돛
          const flash = 0.25 + Math.sin(t * 10) * 0.12;
          ctx.fillStyle = `rgba(249, 115, 22, ${flash})`;
          ctx.beginPath();
          ctx.arc(320, 190, 140, 0, Math.PI * 2);
          ctx.fill();
          drawPlayerShip(ctx, 320, 222 + bob * 0.6, -0.18, lvl, reg, ss, t, true);
          // 폭발하는 화약통
          ctx.fillStyle = '#7c2d12';
          ctx.fillRect(285, 195, 34, 44);
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(302, 188, 22 + Math.sin(t * 14) * 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'ending_death_disease') {
          // 5. 전염병·아사·갈증: 텅 빈 물통, 멈춰 선 모래시계, 해진 지도
          ctx.fillStyle = '#291a11';
          ctx.fillRect(0, 238, W, 122);
          // 해진 지도
          ctx.fillStyle = '#d6c39c';
          ctx.fillRect(150, 252, 160, 74);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 2;
          ctx.strokeRect(150, 252, 160, 74);
          // 멈춘 모래시계
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(355, 185);
          ctx.lineTo(395, 185);
          ctx.lineTo(355, 255);
          ctx.lineTo(395, 255);
          ctx.closePath();
          ctx.stroke();
          // 금 간 빈 물통
          ctx.fillStyle = '#451a03';
          ctx.fillRect(435, 195, 58, 72);
          ctx.strokeStyle = '#78350f';
          ctx.strokeRect(435, 195, 58, 72);
        } else if (st === 'ending_death_poison') {
          // 6. 독살·연회 함정: 촛불 옆 쓰러진 황금 술잔과 검은 독액
          ctx.fillStyle = '#24140c';
          ctx.fillRect(0, 236, W, 124);
          // 깜빡이는 촛불
          ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
          ctx.beginPath();
          ctx.arc(220, 160, 75, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(212, 178, 16, 62);
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.ellipse(220, 166 + Math.sin(t * 8) * 1.5, 6, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          // 쓰러진 황금 술잔
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(300, 245);
          ctx.lineTo(345, 225);
          ctx.lineTo(355, 255);
          ctx.lineTo(308, 265);
          ctx.closePath();
          ctx.fill();
          // 흘러내리는 검은/보라 독액
          ctx.fillStyle = '#4c1d95';
          ctx.beginPath();
          ctx.ellipse(390, 262, 52, 14, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3. 실시간 다중 파도 + 수면 반사광 (실내 제외)
        if (!isIndoor && st !== 'ending_death_mutiny') {
          const drawWaveLayer = (
            baseY: number,
            amp: number,
            freq: number,
            speed: number,
            color: string,
            alpha = 1
          ) => {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(0, H);
            for (let wx = 0; wx <= W; wx += 14) {
              const wy =
                baseY +
                Math.sin(wx * freq + t * speed) * amp +
                Math.cos(wx * freq * 0.6 - t * speed * 0.7) * (amp * 0.45);
              ctx.lineTo(wx, wy);
            }
            ctx.lineTo(W, H);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          };

          const ampBoost = isStormy ? 1.85 : 1;
          drawWaveLayer(244, 5 * ampBoost, 0.022, 1.8, isSinking ? '#082f49' : pal.seaBack, 0.96);
          drawWaveLayer(268, 6 * ampBoost, 0.026, -2.2, isSinking ? '#042033' : pal.seaMid, 0.93);

          // 수면 반사광 하이라이트
          if (!isStormy && !isSinking) {
            ctx.save();
            ctx.strokeStyle = isBloodMoon ? 'rgba(248, 113, 113, 0.35)' : 'rgba(254, 249, 195, 0.28)';
            ctx.lineWidth = 2;
            for (let ri = 0; ri < 6; ri++) {
              const rx = 460 + Math.sin(t * 2 + ri) * 18;
              const ry = 262 + ri * 14;
              const rw = 34 - ri * 3;
              ctx.beginPath();
              ctx.moveTo(rx - rw, ry);
              ctx.lineTo(rx + rw, ry);
              ctx.stroke();
            }
            ctx.restore();
          }

          drawWaveLayer(294, 7 * ampBoost, 0.019, 2.6, isSinking ? '#020617' : pal.seaFront, 0.97);
        }

        // 4. 실시간 파티클 업데이트 & 렌더
        spawnParticles(st, bossMode);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.kind === 'ring') p.size += 1.2;
          p.alpha -= p.kind === 'rain' ? 0.009 : 0.014;

          if (p.alpha <= 0 || p.y > H + 20 || p.y < -20) {
            particles.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          if (p.kind === 'rain') {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.vx * 1.4, p.y + p.size);
            ctx.stroke();
          } else if (p.kind === 'ring') {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.stroke();
          } else if (p.kind === 'splinter') {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size * 0.5, -1.5, p.size, 3);
          } else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 5. 레트로 목판화 가장자리 비네트
        const vig = ctx.createRadialGradient(
          W / 2,
          H / 2,
          H * 0.35,
          W / 2,
          H / 2,
          W * 0.65
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.42)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const shipName = getShipSpec(shipLevel).name;

  return (
    <div className="w-full aspect-video rounded-2xl overflow-hidden border-2 border-slate-800/90 shadow-md bg-slate-950 relative select-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label={`항해 장면: ${sceneType}`}
      />
      <div className="absolute bottom-2 right-2.5 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-xs text-amber-200 text-[10px] font-extrabold">
        {shipName}
      </div>
    </div>
  );
}
