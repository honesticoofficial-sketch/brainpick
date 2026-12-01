'use client';

import { useEffect, useRef } from 'react';
import { getShipSpec, type SceneType, type SeaRegionId } from './pirateData';
import ShipIllustration, { type ShipSailStyle } from './ShipIllustration';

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

function getShipPlacement(sceneType: SceneType): {
  visible: boolean;
  left: string;
  top: string;
  width: string;
  broken: boolean;
  baseRotate: number;
  opacity: number;
} {
  switch (sceneType) {
    case 'voyage':
    case 'mutiny':
      return { visible: true, left: '50%', top: '41%', width: '44%', broken: false, baseRotate: 0, opacity: 1 };
    case 'storm':
      return { visible: true, left: '46%', top: '41%', width: '42%', broken: false, baseRotate: -7, opacity: 1 };
    case 'battle':
    case 'eastern_fleet':
      return { visible: true, left: '30%', top: '43%', width: '39%', broken: false, baseRotate: 0, opacity: 1 };
    case 'treasure':
      return { visible: true, left: '74%', top: '42%', width: '36%', broken: false, baseRotate: 0, opacity: 1 };
    case 'shipwreck':
      return { visible: true, left: '49%', top: '42%', width: '40%', broken: true, baseRotate: 12, opacity: 1 };
    case 'ending_glory':
      return { visible: true, left: '50%', top: '39%', width: '48%', broken: false, baseRotate: 0, opacity: 1 };
    case 'explosion_fire':
      return { visible: true, left: '50%', top: '42%', width: '42%', broken: true, baseRotate: -10, opacity: 0.96 };
    case 'sinking_wreck':
      return { visible: true, left: '49%', top: '47%', width: '43%', broken: true, baseRotate: 18, opacity: 0.86 };
    default:
      return { visible: false, left: '50%', top: '42%', width: '42%', broken: false, baseRotate: 0, opacity: 1 };
  }
}

export default function PirateSceneSVG({
  sceneType,
  regionId,
  shipLevel = 1,
  sailStyle = 'pirate',
  isBoss = false,
  locationBadge,
  hideShipBadge = false,
}: {
  sceneType: SceneType;
  regionId: SeaRegionId;
  shipLevel?: number;
  sailStyle?: ShipSailStyle;
  isBoss?: boolean;
  locationBadge?: string;
  hideShipBadge?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shipOverlayRef = useRef<HTMLDivElement | null>(null);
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
      } else if (st === 'battle' || st === 'eastern_fleet' || st === 'explosion_fire') {
        if (Math.random() < (st === 'explosion_fire' ? 0.8 : 0.5)) {
          const isRing = Math.random() < 0.14;
          const isSplinter = Math.random() < 0.22;
          particles.push({
            x: st === 'explosion_fire' ? 240 + Math.random() * 160 : 255 + Math.random() * 140,
            y: st === 'explosion_fire' ? 175 + Math.random() * 55 : 185 + Math.random() * 25,
            vx: (Math.random() - 0.5) * (isSplinter ? 5.5 : 2.2),
            vy: isSplinter ? -2.5 - Math.random() * 3 : -0.9 - Math.random() * 1.6,
            size: isRing ? 6 : isSplinter ? 7 : 9 + Math.random() * 12,
            alpha: isRing ? 0.7 : 0.72,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.25,
            color: isSplinter ? '#92400e' : Math.random() < 0.45 ? '#fb923c' : '#e2e8f0',
            kind: isRing ? 'ring' : isSplinter ? 'splinter' : Math.random() < 0.45 ? 'spark' : 'smoke',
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
      } else if (st === 'sinking_wreck') {
        if (Math.random() < 0.48) {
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
      } else if (
        st === 'tavern' ||
        st === 'tavern_gunfight' ||
        st === 'mutiny' ||
        st === 'poison_trap'
      ) {
        if (Math.random() < 0.35) {
          particles.push({
            x: 210 + Math.random() * 220,
            y: 225,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -1.0 - Math.random() * 0.9,
            size: st === 'tavern_gunfight' ? 5 + Math.random() * 6 : 2.2 + Math.random() * 2.5,
            alpha: 0.75,
            rot: 0,
            vrot: 0,
            color:
              st === 'poison_trap'
                ? '#a855f7'
                : st === 'tavern_gunfight'
                ? '#cbd5e1'
                : '#fb923c',
            kind: st === 'tavern_gunfight' ? 'smoke' : 'spark',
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
        isBoss: bossMode,
      } = stateRef.current;
      const pal = REGION_PALETTES[reg] ?? REGION_PALETTES.ea;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr;
        canvas.height = H * dpr;
      }

      const isStormy = st === 'storm' || st === 'shipwreck';
      const bob = Math.sin(t * 2.1) * 5;
      const pitchRad = Math.sin(t * 1.7) * (isStormy ? 0.13 : 0.045);

      if (shipOverlayRef.current) {
        const placement = getShipPlacement(st);
        const pitchDeg = (pitchRad * 180) / Math.PI + placement.baseRotate;
        const yOffset = (bob / H) * 100;
        shipOverlayRef.current.style.transform = `translate(-50%, calc(-50% + ${yOffset.toFixed(2)}%)) rotate(${pitchDeg.toFixed(2)}deg)`;
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.scale(dpr, dpr);

        const isIndoor =
          st === 'tavern' ||
          st === 'tavern_gunfight' ||
          st === 'pardon' ||
          st === 'disease_starvation' ||
          st === 'poison_trap';
        const isSinking = st === 'sinking_wreck';
        const isBloodMoon = st === 'execution_gallows' || st === 'gallows';

        // 1. 하늘 / 실내 배경
        if (isIndoor) {
          const roomGrad = ctx.createLinearGradient(0, 0, 0, H);
          roomGrad.addColorStop(
            0,
            st === 'pardon' ? '#2c1e12' : st === 'poison_trap' ? '#1f0d24' : '#140c08'
          );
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

          // 태양/달 & 은은한 후광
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

          // 천천히 흐르는 구름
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

          // 번개 섬광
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

        // 2. 장면별 배경/소품 아트워크 (플레이어 함선은 SVG 오버레이로 렌더)
        if (bossMode && !isIndoor) {
          ctx.save();
          ctx.globalAlpha = 0.72;
          drawEnemyGalleon(ctx, 355, 226 + bob * 0.5, -pitchRad * 0.5);
          drawEnemyGalleon(ctx, 560, 224 - bob * 0.6, pitchRad * 0.4);
          if (reg === 'ea' || reg === 'south_china') {
            drawTurtleEnemy(ctx, 430, 222 + bob * 0.4, -pitchRad * 0.4, t);
          }
          ctx.restore();
        }

        if (st === 'battle') {
          drawEnemyGalleon(ctx, 485, 224 - bob * 0.8, -pitchRad);
          const shotProgress = (t * 0.9) % 1;
          const sx = 240 + shotProgress * 195;
          const sy = 212 - Math.sin(shotProgress * Math.PI) * 58;
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'eastern_fleet') {
          drawTurtleEnemy(ctx, 485, 224 - bob * 0.9, -pitchRad * 0.8, t);
        } else if (st === 'shipwreck') {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(350, 260);
          ctx.lineTo(425, 172);
          ctx.lineTo(505, 260);
          ctx.closePath();
          ctx.fill();
        } else if (st === 'treasure') {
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
        } else if (st === 'tavern_gunfight') {
          // 1. 항구 주점 총격전: 붉은 화염 · 부서진 식탁 · 쓰러진 의자 · 깨진 술병 · 연기 나는 권총
          const flicker = 0.22 + Math.sin(t * 11) * 0.06;
          ctx.fillStyle = `rgba(220, 38, 38, ${flicker})`;
          ctx.beginPath();
          ctx.arc(320, 130, 145, 0, Math.PI * 2);
          ctx.fill();
          // 판자 바닥
          ctx.fillStyle = '#29150b';
          ctx.fillRect(0, 248, W, 112);
          // 뒤집어진 주점 탁자
          ctx.save();
          ctx.translate(225, 245);
          ctx.rotate(-0.28);
          ctx.fillStyle = '#5c2d16';
          ctx.fillRect(-75, -14, 150, 18);
          ctx.fillRect(-58, 4, 10, 46);
          ctx.fillRect(46, 4, 10, 46);
          ctx.restore();
          // 깨진 술병 & 유리 조각
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.ellipse(420, 286, 22, 10, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(134, 239, 172, 0.55)';
          ctx.fillRect(448, 288, 9, 5);
          ctx.fillRect(462, 282, 7, 6);
          // 떨어진 부싯돌 권총
          ctx.fillStyle = '#78350f';
          ctx.fillRect(310, 276, 28, 12);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(334, 274, 46, 7);
          // 떨어져 빛나는 금화들
          ctx.fillStyle = '#fbbf24';
          [285, 298, 344, 368].forEach((cx, i) => {
            ctx.beginPath();
            ctx.arc(cx, 298 + (i % 2) * 8, 4.5, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (st === 'mutiny') {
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
          ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
          ctx.beginPath();
          ctx.arc(320, 152, 130, 0, Math.PI * 2);
          ctx.fill();
          drawEnemyGalleon(ctx, 132, 224 + bob * 0.5, pitchRad * 0.5);
          drawEnemyGalleon(ctx, 512, 224 + bob * 0.5, -pitchRad * 0.5);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(46, 250, 74, 42);
          ctx.fillStyle = '#fbbf24';
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(58 + i * 16, 248, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (st === 'sinking_wreck') {
          // 7. 침몰·익사: 깊은 바닷속 부유 잔해
          ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.fillRect(190, 285, 76, 10);
          ctx.fillRect(375, 298, 64, 9);
        } else if (st === 'execution_gallows') {
          // 3. 공개 처형장: 붉은 달 + 교수대 + 까마귀 + 횃불 든 관중 실루엣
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
          // 아래 관중 실루엣
          ctx.fillStyle = '#09090b';
          for (let px = 40; px <= 600; px += 46) {
            ctx.beginPath();
            ctx.arc(px, 322, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(px - 14, 332, 28, 30);
          }
        } else if (st === 'mutiny_betrayal') {
          // 2. 선상 반란 · 피살: 어두운 선장실/갑판 위 삼각모, 피 묻은 사브르, 엎질러진 럼주병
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
          ctx.fillStyle = 'rgba(153, 27, 27, 0.84)';
          ctx.beginPath();
          ctx.ellipse(315, 286, 86, 22, 0.08, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(180, 258);
          ctx.quadraticCurveTo(232, 206, 286, 256);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(310, 278);
          ctx.quadraticCurveTo(385, 250, 445, 212);
          ctx.stroke();
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(425, 214, 16, 6);
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.ellipse(480, 282, 26, 12, -0.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'explosion_fire') {
          // 4. 화약고 폭발 · 소사
          const flash = 0.28 + Math.sin(t * 10) * 0.14;
          ctx.fillStyle = `rgba(249, 115, 22, ${flash})`;
          ctx.beginPath();
          ctx.arc(320, 186, 155, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7c2d12';
          ctx.fillRect(285, 196, 36, 46);
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(304, 188, 24 + Math.sin(t * 14) * 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'disease_starvation') {
          // 5. 전염병 · 아사 · 탈수
          ctx.fillStyle = '#291a11';
          ctx.fillRect(0, 238, W, 122);
          ctx.fillStyle = '#d6c39c';
          ctx.fillRect(150, 252, 160, 74);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 2;
          ctx.strokeRect(150, 252, 160, 74);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(355, 185);
          ctx.lineTo(395, 185);
          ctx.lineTo(355, 255);
          ctx.lineTo(395, 255);
          ctx.closePath();
          ctx.stroke();
          ctx.fillStyle = '#451a03';
          ctx.fillRect(435, 195, 58, 72);
          ctx.strokeStyle = '#78350f';
          ctx.strokeRect(435, 195, 58, 72);
        } else if (st === 'poison_trap') {
          // 6. 연회 · 독살 함정
          ctx.fillStyle = '#24140c';
          ctx.fillRect(0, 236, W, 124);
          ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
          ctx.beginPath();
          ctx.arc(220, 160, 78, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(212, 178, 16, 62);
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.ellipse(220, 166 + Math.sin(t * 8) * 1.5, 6, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(300, 245);
          ctx.lineTo(345, 225);
          ctx.lineTo(355, 255);
          ctx.lineTo(308, 265);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#581c87';
          ctx.beginPath();
          ctx.ellipse(392, 262, 56, 15, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3. 실시간 다중 파도 + 수면 반사광 (실내/선상피살 제외)
        if (!isIndoor && st !== 'mutiny_betrayal') {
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
  const placement = getShipPlacement(sceneType);

  return (
    <div className="w-full aspect-video rounded-2xl overflow-hidden border-2 border-slate-800/90 shadow-md bg-slate-950 relative select-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label={`항해 장면: ${sceneType}`}
      />

      {placement.visible && (
        <div
          ref={shipOverlayRef}
          className="pointer-events-none absolute"
          style={{
            left: placement.left,
            top: placement.top,
            width: placement.width,
            opacity: placement.opacity,
            transform: `translate(-50%, -50%) rotate(${placement.baseRotate}deg)`,
          }}
        >
          <ShipIllustration
            level={shipLevel}
            sailStyle={sailStyle}
            regionId={regionId}
            broken={placement.broken}
            className="w-full h-auto drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]"
          />
        </div>
      )}

      {!hideShipBadge && (
        <div className="absolute bottom-2 right-2.5 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-xs text-amber-200 text-[10px] font-extrabold">
          {shipName}
        </div>
      )}

      {hideShipBadge && locationBadge && (
        <div className="absolute bottom-2 right-2.5 px-2.5 py-0.5 rounded-full bg-rose-950/85 border border-rose-500/40 backdrop-blur-xs text-rose-200 text-[10px] font-extrabold">
          {locationBadge}
        </div>
      )}
    </div>
  );
}
