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

interface ShipPlacement {
  visible: boolean;
  leftPct: number;
  waterlineYPx: number;
  widthPct: number;
  broken: boolean;
  baseRotate: number;
  opacity: number;
}

const CANVAS_W = 640;
const CANVAS_H = 360;
// 기준 수면 Y좌표 (배경 중층 파도 및 함선 홀수선 동기화)
const WATER_SURFACE_Y = 266;

function drawWaveLayer(
  ctx: CanvasRenderingContext2D,
  baseY: number,
  amp: number,
  freq: number,
  speed: number,
  t: number,
  color: string,
  alpha = 1,
  crestHighlight = false
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, CANVAS_H);
  for (let wx = 0; wx <= CANVAS_W; wx += 14) {
    const wy =
      baseY +
      Math.sin(wx * freq + t * speed) * amp +
      Math.cos(wx * freq * 0.6 - t * speed * 0.7) * (amp * 0.45);
    ctx.lineTo(wx, wy);
  }
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.closePath();
  ctx.fill();

  if (crestHighlight) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let wx = 0; wx <= CANVAS_W; wx += 14) {
      const wy =
        baseY +
        Math.sin(wx * freq + t * speed) * amp +
        Math.cos(wx * freq * 0.6 - t * speed * 0.7) * (amp * 0.45);
      if (wx === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
  }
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

function getShipPlacement(sceneType: SceneType, isBoss = false): ShipPlacement {
  if (isBoss) {
    return {
      visible: true,
      leftPct: 29,
      waterlineYPx: WATER_SURFACE_Y + 7,
      widthPct: 35,
      broken: false,
      baseRotate: 0,
      opacity: 1,
    };
  }
  switch (sceneType) {
    case 'voyage':
    case 'mutiny':
      return {
        visible: true,
        leftPct: 50,
        waterlineYPx: WATER_SURFACE_Y + 8,
        widthPct: 40,
        broken: false,
        baseRotate: 0,
        opacity: 1,
      };
    case 'storm':
      return {
        visible: true,
        leftPct: 47,
        waterlineYPx: WATER_SURFACE_Y + 9,
        widthPct: 39,
        broken: false,
        baseRotate: -6,
        opacity: 1,
      };
    case 'battle':
    case 'eastern_fleet':
      return {
        visible: true,
        leftPct: 31,
        waterlineYPx: WATER_SURFACE_Y + 7,
        widthPct: 36,
        broken: false,
        baseRotate: 0,
        opacity: 1,
      };
    case 'treasure':
      return {
        visible: true,
        leftPct: 74,
        waterlineYPx: WATER_SURFACE_Y + 6,
        widthPct: 34,
        broken: false,
        baseRotate: 0,
        opacity: 1,
      };
    case 'shipwreck':
      return {
        visible: true,
        leftPct: 48,
        waterlineYPx: WATER_SURFACE_Y + 13,
        widthPct: 38,
        broken: true,
        baseRotate: 12,
        opacity: 1,
      };
    case 'ending_glory':
      return {
        visible: true,
        leftPct: 50,
        waterlineYPx: WATER_SURFACE_Y + 7,
        widthPct: 43,
        broken: false,
        baseRotate: 0,
        opacity: 1,
      };
    case 'explosion_fire':
      return {
        visible: true,
        leftPct: 50,
        waterlineYPx: WATER_SURFACE_Y + 10,
        widthPct: 40,
        broken: true,
        baseRotate: -8,
        opacity: 0.96,
      };
    case 'sinking_wreck':
      return {
        visible: true,
        leftPct: 49,
        waterlineYPx: WATER_SURFACE_Y + 24,
        widthPct: 41,
        broken: true,
        baseRotate: 16,
        opacity: 0.86,
      };
    default:
      return {
        visible: false,
        leftPct: 50,
        waterlineYPx: WATER_SURFACE_Y + 8,
        widthPct: 40,
        broken: false,
        baseRotate: 0,
        opacity: 1,
      };
  }
}

export default function PirateSceneSVG({
  sceneType,
  regionId,
  shipLevel = 1,
  sailStyle = 'pirate',
  isBoss = false,
  eventId,
  locationBadge,
  hideShipBadge = false,
  noFrame = false,
  className = 'w-full aspect-video',
}: {
  sceneType: SceneType;
  regionId: SeaRegionId;
  shipLevel?: number;
  sailStyle?: ShipSailStyle;
  isBoss?: boolean;
  eventId?: string;
  locationBadge?: string;
  hideShipBadge?: boolean;
  noFrame?: boolean;
  className?: string;
}) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const shipOverlayRef = useRef<HTMLDivElement | null>(null);
  const bossOverlayRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ sceneType, regionId, shipLevel, sailStyle, isBoss, eventId });

  useEffect(() => {
    stateRef.current = { sceneType, regionId, shipLevel, sailStyle, isBoss, eventId };
  }, [sceneType, regionId, shipLevel, sailStyle, isBoss, eventId]);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;

    const W = CANVAS_W;
    const H = CANVAS_H;
    const particles: Particle[] = [];

    const spawnParticles = (st: SceneType, bossMode: boolean) => {
      if (bossMode) {
        if (Math.random() < 0.85) {
          const isSpark = Math.random() < 0.35;
          particles.push({
            x: 240 + Math.random() * 340,
            y: 175 + Math.random() * 65,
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
            x: st === 'explosion_fire' ? 240 + Math.random() * 160 : 215 + Math.random() * 195,
            y: st === 'explosion_fire' ? 205 + Math.random() * 55 : 210 + Math.random() * 30,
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
            y: 235 + Math.random() * 20,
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
        eventId: evId,
      } = stateRef.current;
      const pal = REGION_PALETTES[reg] ?? REGION_PALETTES.ea;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [bgCanvas, fgCanvas]) {
        if (c.width !== W * dpr || c.height !== H * dpr) {
          c.width = W * dpr;
          c.height = H * dpr;
        }
      }

      const isStormy = st === 'storm' || st === 'shipwreck';
      const isIndoor =
        st === 'tavern' ||
        st === 'tavern_gunfight' ||
        st === 'pardon' ||
        st === 'disease_starvation' ||
        st === 'poison_trap';
      const isSinking = st === 'sinking_wreck';
      const isBloodMoon = st === 'execution_gallows' || st === 'gallows';
      const ampBoost = isStormy || bossMode ? 1.75 : 1;

      const placement = getShipPlacement(st, bossMode);
      const bob = Math.sin(t * 2.1) * (isStormy ? 4.8 : 3.2);
      const sway = Math.cos(t * 1.45) * (isStormy ? 3.5 : 2.2);
      const pitchRad = Math.sin(t * 1.7) * (isStormy ? 0.11 : 0.042);

      // 수면(waterSurfaceY)에 홀수선을 밀착시킨 함선 오버레이 동기화
      if (shipOverlayRef.current) {
        const pitchDeg = (pitchRad * 180) / Math.PI + placement.baseRotate;
        shipOverlayRef.current.style.transform = `translate(calc(-50% + ${(sway * 0.35).toFixed(2)}%), calc(-81% + ${(bob * 0.65).toFixed(2)}%)) rotate(${pitchDeg.toFixed(2)}deg)`;
      }

      if (bossOverlayRef.current) {
        const bossBob = -bob * 0.65;
        const bossPitch = (-pitchRad * 180) / Math.PI;
        bossOverlayRef.current.style.transform = `translate(calc(-50% + ${(-sway * 0.35).toFixed(2)}%), calc(-81% + ${bossBob.toFixed(2)}%)) rotate(${bossPitch.toFixed(2)}deg) scaleX(-1)`;
      }

      const isStraitEvent =
        evId === 'ea_1675_uldolmok' ||
        evId === 'ea_1656_koxinga' ||
        evId === 'atl_1595_north_storm';

      const bgCtx = bgCanvas.getContext('2d');
      const fgCtx = fgCanvas.getContext('2d');

      if (bgCtx) {
        bgCtx.save();
        bgCtx.scale(dpr, dpr);

        // 1. 하늘 / 실내 배경
        if (isIndoor) {
          const roomGrad = bgCtx.createLinearGradient(0, 0, 0, H);
          roomGrad.addColorStop(
            0,
            st === 'pardon' ? '#2c1e12' : st === 'poison_trap' ? '#1f0d24' : '#140c08'
          );
          roomGrad.addColorStop(1, '#070403');
          bgCtx.fillStyle = roomGrad;
          bgCtx.fillRect(0, 0, W, H);
        } else {
          const skyGrad = bgCtx.createLinearGradient(0, 0, 0, H * 0.74);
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
          bgCtx.fillStyle = skyGrad;
          bgCtx.fillRect(0, 0, W, H);

          // 태양/달 & 은은한 후광 + 빛내림 기둥 (God Rays)
          if (!isStormy && !isSinking) {
            const orbX = isBloodMoon ? 485 : 508;
            const orbY = isBloodMoon ? 92 : 84;
            const halo = bgCtx.createRadialGradient(orbX, orbY, 10, orbX, orbY, 118);
            halo.addColorStop(0, isBloodMoon ? 'rgba(239, 68, 68, 0.55)' : pal.sunGlow);
            halo.addColorStop(1, 'rgba(0,0,0,0)');
            bgCtx.fillStyle = halo;
            bgCtx.beginPath();
            bgCtx.arc(orbX, orbY, 118, 0, Math.PI * 2);
            bgCtx.fill();

            if (!bossMode && !isBloodMoon) {
              bgCtx.save();
              bgCtx.fillStyle = 'rgba(254, 240, 138, 0.08)';
              for (let r = 0; r < 3; r++) {
                bgCtx.beginPath();
                bgCtx.moveTo(orbX - 10 + r * 12, orbY + 18);
                bgCtx.lineTo(orbX - 180 + r * 70, WATER_SURFACE_Y);
                bgCtx.lineTo(orbX - 125 + r * 70, WATER_SURFACE_Y);
                bgCtx.closePath();
                bgCtx.fill();
              }
              bgCtx.restore();
            }

            bgCtx.fillStyle = isBloodMoon ? '#ef4444' : pal.sunColor;
            bgCtx.beginPath();
            bgCtx.arc(orbX, orbY, isBloodMoon ? 42 : 34, 0, Math.PI * 2);
            bgCtx.fill();
          }

          // 하늘을 나는 갈매기 편대
          if (!isSinking && !bossMode && !isBloodMoon) {
            bgCtx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
            bgCtx.lineWidth = 1.6;
            for (let bi = 0; bi < 4; bi++) {
              const bx = ((t * 16 + bi * 115) % (W + 80)) - 40;
              const by = 52 + bi * 16 + Math.sin(t * 4 + bi) * 3;
              bgCtx.beginPath();
              bgCtx.moveTo(bx - 7, by + 3);
              bgCtx.quadraticCurveTo(bx - 3, by - 3, bx, by);
              bgCtx.quadraticCurveTo(bx + 3, by - 3, bx + 7, by + 3);
              bgCtx.stroke();
            }
          }

          // 천천히 흐르는 구름
          if (!isSinking) {
            for (let ci = 0; ci < 3; ci++) {
              const cx = ((t * (10 + ci * 4) + ci * 220) % (W + 240)) - 120;
              const cy = 48 + ci * 32;
              bgCtx.fillStyle =
                isStormy || bossMode ? 'rgba(15, 23, 42, 0.68)' : pal.cloudColor;
              bgCtx.beginPath();
              bgCtx.ellipse(cx, cy, 78, 18, 0, 0, Math.PI * 2);
              bgCtx.ellipse(cx + 35, cy - 8, 52, 16, 0, 0, Math.PI * 2);
              bgCtx.fill();
            }
          }

          // 번개 섬광 (폭풍우 / 보스전 / 북대서양)
          const lightningThreshold = bossMode ? 0.84 : 0.93;
          if ((isStormy || bossMode || reg === 'north_atlantic') && Math.sin(t * 3.1) > lightningThreshold) {
            bgCtx.fillStyle = bossMode
              ? 'rgba(254, 202, 202, 0.3)'
              : 'rgba(226, 232, 240, 0.28)';
            bgCtx.fillRect(0, 0, W, H);
            bgCtx.strokeStyle = bossMode ? '#fde047' : '#fef08a';
            bgCtx.lineWidth = 4;
            bgCtx.beginPath();
            bgCtx.moveTo(475, 14);
            bgCtx.lineTo(445, 92);
            bgCtx.lineTo(470, 92);
            bgCtx.lineTo(426, 196);
            bgCtx.stroke();
          }

          // 원경 섬/절벽 실루엣 (수평선 y=246에 맞닿음)
          if (!isSinking && !isBloodMoon) {
            bgCtx.fillStyle = pal.islandColor;
            bgCtx.beginPath();
            if (reg === 'ea' || reg === 'south_china') {
              bgCtx.moveTo(0, 250);
              bgCtx.quadraticCurveTo(45, 182, 95, 226);
              bgCtx.quadraticCurveTo(135, 198, 178, 250);
              bgCtx.moveTo(465, 250);
              bgCtx.quadraticCurveTo(530, 174, 582, 222);
              bgCtx.quadraticCurveTo(615, 196, 640, 250);
            } else {
              bgCtx.moveTo(18, 250);
              bgCtx.quadraticCurveTo(110, 208, 205, 250);
              bgCtx.moveTo(455, 250);
              bgCtx.quadraticCurveTo(550, 206, 640, 250);
            }
            bgCtx.fill();

            if (reg === 'ea') {
              const fogShift = Math.sin(t * 0.4) * 28;
              bgCtx.fillStyle = 'rgba(226, 232, 240, 0.14)';
              bgCtx.beginPath();
              bgCtx.ellipse(180 + fogShift, 226, 175, 24, 0, 0, Math.PI * 2);
              bgCtx.ellipse(470 - fogShift, 234, 190, 22, 0, 0, Math.PI * 2);
              bgCtx.fill();
            }
          }
        }

        // 2. 원경 파도 (배 뒤쪽 레이어) + 적 함대 · 추격 함선 · 기암괴석 절벽
        if (!isIndoor && st !== 'mutiny_betrayal') {
          drawWaveLayer(
            bgCtx,
            WATER_SURFACE_Y - 22,
            5 * ampBoost,
            0.022,
            1.8,
            t,
            isSinking ? '#082f49' : pal.seaBack,
            0.96
          );
        }

        // 해협·폭풍·추격 이벤트: 양옆 깎아지른 기암괴석 절벽 + 추격 선단
        if ((isStraitEvent || isStormy) && !isIndoor && !bossMode) {
          bgCtx.fillStyle = '#0f172a';
          bgCtx.beginPath();
          bgCtx.moveTo(0, 72);
          bgCtx.lineTo(54, 118);
          bgCtx.lineTo(82, 248);
          bgCtx.lineTo(0, 265);
          bgCtx.closePath();
          bgCtx.fill();

          bgCtx.beginPath();
          bgCtx.moveTo(W, 64);
          bgCtx.lineTo(W - 68, 128);
          bgCtx.lineTo(W - 92, 248);
          bgCtx.lineTo(W, 265);
          bgCtx.closePath();
          bgCtx.fill();

          if (evId === 'ea_1675_uldolmok' || evId === 'ea_1656_koxinga') {
            bgCtx.save();
            bgCtx.globalAlpha = 0.78;
            drawTurtleEnemy(bgCtx, 515, WATER_SURFACE_Y - 14 - bob * 0.6, -pitchRad * 0.6, t);
            bgCtx.restore();
          }
        }

        // 일반 항해 원경 passing 범선 실루엣 (빈 바다 방지)
        if ((st === 'voyage' || st === 'mutiny') && !bossMode) {
          bgCtx.save();
          bgCtx.globalAlpha = 0.42;
          bgCtx.translate(105, WATER_SURFACE_Y - 24 + bob * 0.3);
          bgCtx.scale(0.45, 0.45);
          drawEnemyGalleon(bgCtx, 0, 0, pitchRad * 0.4);
          bgCtx.restore();

          bgCtx.save();
          bgCtx.globalAlpha = 0.36;
          bgCtx.translate(545, WATER_SURFACE_Y - 26 - bob * 0.35);
          bgCtx.scale(0.38, 0.38);
          drawEnemyGalleon(bgCtx, 0, 0, -pitchRad * 0.4);
          bgCtx.restore();
        }

        if (bossMode && !isIndoor) {
          bgCtx.save();
          bgCtx.globalAlpha = 0.65;
          drawEnemyGalleon(bgCtx, 395, WATER_SURFACE_Y - 16 + bob * 0.4, -pitchRad * 0.35);
          drawEnemyGalleon(bgCtx, 576, WATER_SURFACE_Y - 18 - bob * 0.45, pitchRad * 0.3);
          bgCtx.restore();

          const bossShot = (t * 1.15) % 1;
          const bSx = 440 - bossShot * 225;
          const bSy = 232 - Math.sin(bossShot * Math.PI) * 66;
          bgCtx.fillStyle = '#fb7185';
          bgCtx.beginPath();
          bgCtx.arc(bSx, bSy, 5, 0, Math.PI * 2);
          bgCtx.fill();
        }

        if ((st === 'battle' || st === 'eastern_fleet') && !bossMode) {
          bgCtx.save();
          bgCtx.globalAlpha = 0.65;
          drawEnemyGalleon(bgCtx, 388, WATER_SURFACE_Y - 22 + bob * 0.4, -pitchRad * 0.35);
          bgCtx.restore();

          const shotProgress = (t * 0.95) % 1;
          const sx = 225 + shotProgress * 220;
          const sy = 232 - Math.sin(shotProgress * Math.PI) * 62;
          bgCtx.fillStyle = '#fde047';
          bgCtx.beginPath();
          bgCtx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          bgCtx.fill();
        } else if (st === 'shipwreck') {
          bgCtx.fillStyle = '#0f172a';
          bgCtx.beginPath();
          bgCtx.moveTo(355, WATER_SURFACE_Y + 8);
          bgCtx.lineTo(432, 178);
          bgCtx.lineTo(518, WATER_SURFACE_Y + 8);
          bgCtx.closePath();
          bgCtx.fill();
        } else if (st === 'tavern') {
          // 고풍스러운 해적 주점·선실 삽화: 목재 결 벽면 + 쇠테 오크통 + 격자 창문(초승달·밤바다) + 흔들리는 황동 랜턴 + 보물지도·단검·촛불·럼주 머그잔
          const wallGrad = bgCtx.createLinearGradient(0, 0, 0, 232);
          wallGrad.addColorStop(0, '#1e1008');
          wallGrad.addColorStop(1, '#321b0e');
          bgCtx.fillStyle = wallGrad;
          bgCtx.fillRect(0, 0, W, 232);

          // 목재 널빤지 및 나무 결
          bgCtx.strokeStyle = '#180c05';
          bgCtx.lineWidth = 2.2;
          for (let wx = 44; wx < W; wx += 54) {
            bgCtx.beginPath();
            bgCtx.moveTo(wx, 0);
            bgCtx.lineTo(wx, 232);
            bgCtx.stroke();
          }
          // 천장 대들보
          bgCtx.fillStyle = '#241209';
          bgCtx.fillRect(0, 0, W, 24);
          bgCtx.strokeStyle = '#120803';
          bgCtx.strokeRect(0, 0, W, 24);

          // 좌측 쇠테가 둘린 오크통 술통 2개 + 나무 결
          const drawOakBarrel = (bx: number, by: number, bw: number, bh: number) => {
            bgCtx.save();
            bgCtx.fillStyle = '#6b3818';
            bgCtx.strokeStyle = '#271206';
            bgCtx.lineWidth = 2;
            bgCtx.beginPath();
            bgCtx.ellipse(bx + bw / 2, by + bh / 2, bw / 2, bh / 2, 0, 0, Math.PI * 2);
            bgCtx.fill();
            bgCtx.stroke();

            // 나무 결 세로줄
            bgCtx.strokeStyle = '#47220c';
            bgCtx.lineWidth = 1.4;
            [-0.26, 0, 0.26].forEach((offset) => {
              bgCtx.beginPath();
              bgCtx.moveTo(bx + bw / 2 + offset * bw, by + 6);
              bgCtx.quadraticCurveTo(
                bx + bw / 2 + offset * bw * 1.3,
                by + bh / 2,
                bx + bw / 2 + offset * bw,
                by + bh - 6
              );
              bgCtx.stroke();
            });

            // 회색 쇠테(Iron Hoops) 2줄
            bgCtx.strokeStyle = '#64748b';
            bgCtx.lineWidth = 4;
            [0.24, 0.76].forEach((ry) => {
              bgCtx.beginPath();
              bgCtx.moveTo(bx + bw * 0.14, by + bh * ry);
              bgCtx.lineTo(bx + bw * 0.86, by + bh * ry);
              bgCtx.stroke();
            });
            // 황동 수도꼭지
            bgCtx.fillStyle = '#d97706';
            bgCtx.fillRect(bx + bw / 2 - 4, by + bh * 0.56, 8, 8);
            bgCtx.restore();
          };
          drawOakBarrel(36, 134, 72, 98);
          drawOakBarrel(112, 144, 66, 88);

          // 우측 아치형 격자 창문 + 밤바다 & 초승달 & 정박 배 실루엣
          bgCtx.save();
          bgCtx.beginPath();
          bgCtx.rect(406, 36, 178, 138);
          bgCtx.clip();
          const nightSky = bgCtx.createLinearGradient(0, 36, 0, 140);
          nightSky.addColorStop(0, '#091124');
          nightSky.addColorStop(1, '#1e3a5f');
          bgCtx.fillStyle = nightSky;
          bgCtx.fillRect(406, 36, 178, 104);
          // 밤바다
          bgCtx.fillStyle = '#0c233c';
          bgCtx.fillRect(406, 134, 178, 40);
          // 반짝이는 별
          bgCtx.fillStyle = '#e2e8f0';
          [
            [426, 54],
            [454, 48],
            [502, 62],
            [562, 50],
          ].forEach(([sx, sy]) => {
            bgCtx.beginPath();
            bgCtx.arc(sx, sy, 1.4, 0, Math.PI * 2);
            bgCtx.fill();
          });
          // 초승달
          bgCtx.fillStyle = '#fef08a';
          bgCtx.beginPath();
          bgCtx.arc(542, 74, 15, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.fillStyle = '#11223d';
          bgCtx.beginPath();
          bgCtx.arc(548, 70, 13, 0, Math.PI * 2);
          bgCtx.fill();
          // 정박한 범선 실루엣
          bgCtx.fillStyle = '#090d16';
          bgCtx.fillRect(442, 122, 44, 12);
          bgCtx.fillRect(462, 92, 3, 30);
          bgCtx.beginPath();
          bgCtx.moveTo(464, 94);
          bgCtx.lineTo(486, 114);
          bgCtx.lineTo(464, 116);
          bgCtx.closePath();
          bgCtx.fill();
          bgCtx.restore();

          // 격자 창틀 프레임
          bgCtx.strokeStyle = '#5c2d16';
          bgCtx.lineWidth = 6;
          bgCtx.strokeRect(406, 36, 178, 138);
          bgCtx.lineWidth = 3.5;
          bgCtx.beginPath();
          bgCtx.moveTo(465, 36);
          bgCtx.lineTo(465, 174);
          bgCtx.moveTo(525, 36);
          bgCtx.lineTo(525, 174);
          bgCtx.moveTo(406, 82);
          bgCtx.lineTo(584, 82);
          bgCtx.moveTo(406, 128);
          bgCtx.lineTo(584, 128);
          bgCtx.stroke();

          // 천장에 매달린 흔들리는 황동 랜턴 & 따뜻한 빛 번짐
          const lanternSwing = Math.sin(t * 2.4) * 6;
          const lx = 290 + lanternSwing;
          const ly = 72;
          bgCtx.strokeStyle = '#78716c';
          bgCtx.lineWidth = 2.5;
          bgCtx.beginPath();
          bgCtx.moveTo(290, 22);
          bgCtx.lineTo(lx, ly - 10);
          bgCtx.stroke();

          const lanternGlow = bgCtx.createRadialGradient(lx, ly + 10, 6, lx, ly + 10, 128);
          lanternGlow.addColorStop(0, `rgba(251, 191, 36, ${0.42 + Math.sin(t * 7) * 0.05})`);
          lanternGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
          bgCtx.fillStyle = lanternGlow;
          bgCtx.beginPath();
          bgCtx.arc(lx, ly + 10, 128, 0, Math.PI * 2);
          bgCtx.fill();

          bgCtx.fillStyle = '#b45309';
          bgCtx.fillRect(lx - 13, ly - 8, 26, 7);
          bgCtx.fillStyle = '#fef08a';
          bgCtx.fillRect(lx - 10, ly - 1, 20, 26);
          bgCtx.strokeStyle = '#92400e';
          bgCtx.lineWidth = 2;
          bgCtx.strokeRect(lx - 10, ly - 1, 20, 26);
          bgCtx.fillStyle = '#b45309';
          bgCtx.fillRect(lx - 12, ly + 25, 24, 6);

          // 전경 육중한 오크 테이블 & 나무 결
          const tblGrad = bgCtx.createLinearGradient(0, 226, 0, H);
          tblGrad.addColorStop(0, '#5c2d14');
          tblGrad.addColorStop(1, '#361808');
          bgCtx.fillStyle = tblGrad;
          bgCtx.fillRect(0, 226, W, 134);
          bgCtx.strokeStyle = '#291105';
          bgCtx.lineWidth = 2;
          for (let ty = 248; ty < H; ty += 28) {
            bgCtx.beginPath();
            bgCtx.moveTo(0, ty);
            bgCtx.lineTo(W, ty);
            bgCtx.stroke();
          }

          // 테이블 위 양피지 보물지도
          bgCtx.save();
          bgCtx.fillStyle = '#e7d7b1';
          bgCtx.strokeStyle = '#92400e';
          bgCtx.lineWidth = 2;
          bgCtx.fillRect(190, 244, 178, 88);
          bgCtx.strokeRect(190, 244, 178, 88);
          // 지도 점선 항로 & X 표시
          bgCtx.strokeStyle = '#b91c1c';
          bgCtx.lineWidth = 2;
          bgCtx.setLineDash([5, 4]);
          bgCtx.beginPath();
          bgCtx.moveTo(212, 310);
          bgCtx.quadraticCurveTo(268, 262, 336, 286);
          bgCtx.stroke();
          bgCtx.setLineDash([]);
          bgCtx.beginPath();
          bgCtx.moveTo(332, 279);
          bgCtx.lineTo(344, 291);
          bgCtx.moveTo(344, 279);
          bgCtx.lineTo(332, 291);
          bgCtx.stroke();
          bgCtx.restore();

          // 지도 옆 번쩍이는 강철 단검
          bgCtx.save();
          bgCtx.translate(154, 272);
          bgCtx.rotate(0.45);
          bgCtx.fillStyle = '#cbd5e1';
          bgCtx.beginPath();
          bgCtx.moveTo(0, -26);
          bgCtx.lineTo(6, 6);
          bgCtx.lineTo(-6, 6);
          bgCtx.closePath();
          bgCtx.fill();
          bgCtx.fillStyle = '#d97706';
          bgCtx.fillRect(-10, 6, 20, 4);
          bgCtx.fillStyle = '#451a03';
          bgCtx.fillRect(-3.5, 10, 7, 16);
          bgCtx.restore();

          // 테이블 위 깜빡이는 촛불
          bgCtx.fillStyle = '#fef3c7';
          bgCtx.fillRect(396, 214, 14, 42);
          bgCtx.fillStyle = '#fbbf24';
          bgCtx.beginPath();
          bgCtx.ellipse(403, 204 + Math.sin(t * 10) * 1.4, 5, 10, 0, 0, Math.PI * 2);
          bgCtx.fill();

          // 손잡이 달린 나무 럼주 머그잔 + 거품 + 초록 유리 술병
          bgCtx.strokeStyle = '#78350f';
          bgCtx.lineWidth = 5;
          bgCtx.beginPath();
          bgCtx.arc(478, 252, 13, -Math.PI / 2, Math.PI / 2);
          bgCtx.stroke();
          bgCtx.fillStyle = '#92400e';
          bgCtx.fillRect(442, 232, 34, 42);
          bgCtx.strokeStyle = '#94a3b8';
          bgCtx.lineWidth = 3;
          bgCtx.beginPath();
          bgCtx.moveTo(442, 242);
          bgCtx.lineTo(476, 242);
          bgCtx.moveTo(442, 264);
          bgCtx.lineTo(476, 264);
          bgCtx.stroke();
          // 럼 거품
          bgCtx.fillStyle = '#fef9c3';
          bgCtx.beginPath();
          bgCtx.ellipse(459, 231, 18, 6, 0, 0, Math.PI * 2);
          bgCtx.fill();
          // 럼주병
          bgCtx.fillStyle = '#15803d';
          bgCtx.fillRect(512, 198, 26, 68);
          bgCtx.fillRect(520, 178, 10, 22);
        } else if (st === 'mutiny') {
          bgCtx.fillStyle = 'rgba(249, 115, 22, 0.25)';
          bgCtx.beginPath();
          bgCtx.arc(320, 210, 96, 0, Math.PI * 2);
          bgCtx.fill();
        } else if (st === 'pardon') {
          // 붉은 커튼 + 양피지 왕실 칙서 + 붉은 옥새 인장 + 깃펜
          bgCtx.fillStyle = '#7f1d1d';
          bgCtx.fillRect(0, 0, 95, H);
          bgCtx.fillRect(W - 95, 0, 95, H);
          bgCtx.fillStyle = '#fef3c7';
          bgCtx.strokeStyle = '#d97706';
          bgCtx.lineWidth = 5;
          bgCtx.fillRect(155, 42, 330, 276);
          bgCtx.strokeRect(155, 42, 330, 276);
          bgCtx.strokeStyle = '#78350f';
          bgCtx.lineWidth = 2.5;
          for (let ly = 86; ly <= 188; ly += 28) {
            bgCtx.beginPath();
            bgCtx.moveTo(195, ly);
            bgCtx.lineTo(445, ly);
            bgCtx.stroke();
          }
          // 붉은 왕실 옥새 인장 & 리본
          bgCtx.fillStyle = '#dc2626';
          bgCtx.beginPath();
          bgCtx.arc(405, 250, 32, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.strokeStyle = '#facc15';
          bgCtx.lineWidth = 3;
          bgCtx.stroke();
          // 황금 깃펜
          bgCtx.strokeStyle = '#f59e0b';
          bgCtx.lineWidth = 3;
          bgCtx.beginPath();
          bgCtx.moveTo(205, 272);
          bgCtx.quadraticCurveTo(235, 232, 268, 214);
          bgCtx.stroke();
        } else if (st === 'tavern_gunfight') {
          const flicker = 0.22 + Math.sin(t * 11) * 0.06;
          bgCtx.fillStyle = `rgba(220, 38, 38, ${flicker})`;
          bgCtx.beginPath();
          bgCtx.arc(320, 130, 145, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.fillStyle = '#29150b';
          bgCtx.fillRect(0, 248, W, 112);
          bgCtx.save();
          bgCtx.translate(225, 245);
          bgCtx.rotate(-0.28);
          bgCtx.fillStyle = '#5c2d16';
          bgCtx.fillRect(-75, -14, 150, 18);
          bgCtx.fillRect(-58, 4, 10, 46);
          bgCtx.fillRect(46, 4, 10, 46);
          bgCtx.restore();
          bgCtx.fillStyle = '#15803d';
          bgCtx.beginPath();
          bgCtx.ellipse(420, 286, 22, 10, -0.35, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.fillStyle = 'rgba(134, 239, 172, 0.55)';
          bgCtx.fillRect(448, 288, 9, 5);
          bgCtx.fillRect(462, 282, 7, 6);
          bgCtx.fillStyle = '#78350f';
          bgCtx.fillRect(310, 276, 28, 12);
          bgCtx.fillStyle = '#94a3b8';
          bgCtx.fillRect(334, 274, 46, 7);
          bgCtx.fillStyle = '#fbbf24';
          [285, 298, 344, 368].forEach((cx, i) => {
            bgCtx.beginPath();
            bgCtx.arc(cx, 298 + (i % 2) * 8, 4.5, 0, Math.PI * 2);
            bgCtx.fill();
          });
        } else if (st === 'gallows') {
          bgCtx.fillStyle = '#1e293b';
          bgCtx.fillRect(340, 232, 180, 20);
          bgCtx.fillStyle = '#292524';
          bgCtx.fillRect(368, 76, 14, 156);
          bgCtx.fillRect(368, 76, 108, 14);
          bgCtx.strokeStyle = '#d6d3d1';
          bgCtx.lineWidth = 3;
          bgCtx.beginPath();
          bgCtx.moveTo(456, 90);
          bgCtx.lineTo(456, 154);
          bgCtx.stroke();
          bgCtx.beginPath();
          bgCtx.ellipse(456, 166, 9, 12, 0, 0, Math.PI * 2);
          bgCtx.stroke();
        } else if (st === 'ending_glory') {
          bgCtx.fillStyle = 'rgba(251, 191, 36, 0.28)';
          bgCtx.beginPath();
          bgCtx.arc(320, 175, 130, 0, Math.PI * 2);
          bgCtx.fill();
          drawEnemyGalleon(bgCtx, 132, WATER_SURFACE_Y - 14 + bob * 0.45, pitchRad * 0.45);
          drawEnemyGalleon(bgCtx, 512, WATER_SURFACE_Y - 14 + bob * 0.45, -pitchRad * 0.45);
        } else if (st === 'execution_gallows') {
          bgCtx.fillStyle = '#18181b';
          bgCtx.fillRect(190, 244, 260, 22);
          bgCtx.fillRect(230, 72, 16, 172);
          bgCtx.fillRect(230, 72, 130, 16);
          const swayNoose = Math.sin(t * 2) * 5;
          bgCtx.strokeStyle = '#e4e4e7';
          bgCtx.lineWidth = 3;
          bgCtx.beginPath();
          bgCtx.moveTo(335, 88);
          bgCtx.lineTo(335 + swayNoose, 162);
          bgCtx.stroke();
          bgCtx.beginPath();
          bgCtx.ellipse(335 + swayNoose, 178, 12, 16, 0, 0, Math.PI * 2);
          bgCtx.stroke();
          bgCtx.strokeStyle = '#09090b';
          bgCtx.lineWidth = 2.5;
          [0, 1, 2].forEach((ci) => {
            const cx = ((t * 32 + ci * 130) % 520) + 60;
            const cy = 58 + ci * 22 + Math.sin(t * 6 + ci) * 4;
            bgCtx.beginPath();
            bgCtx.moveTo(cx - 10, cy + 4);
            bgCtx.quadraticCurveTo(cx - 4, cy - 5, cx, cy);
            bgCtx.quadraticCurveTo(cx + 4, cy - 5, cx + 10, cy + 4);
            bgCtx.stroke();
          });
          bgCtx.fillStyle = '#09090b';
          for (let px = 40; px <= 600; px += 46) {
            bgCtx.beginPath();
            bgCtx.arc(px, 322, 11, 0, Math.PI * 2);
            bgCtx.fill();
            bgCtx.fillRect(px - 14, 332, 28, 30);
          }
        } else if (st === 'mutiny_betrayal') {
          bgCtx.fillStyle = '#2e1a0f';
          bgCtx.fillRect(0, 215, W, 145);
          bgCtx.strokeStyle = '#1a0e07';
          bgCtx.lineWidth = 2;
          for (let py = 235; py < H; py += 26) {
            bgCtx.beginPath();
            bgCtx.moveTo(0, py);
            bgCtx.lineTo(W, py);
            bgCtx.stroke();
          }
          bgCtx.fillStyle = 'rgba(153, 27, 27, 0.84)';
          bgCtx.beginPath();
          bgCtx.ellipse(315, 286, 86, 22, 0.08, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.fillStyle = '#0f172a';
          bgCtx.beginPath();
          bgCtx.moveTo(180, 258);
          bgCtx.quadraticCurveTo(232, 206, 286, 256);
          bgCtx.closePath();
          bgCtx.fill();
          bgCtx.strokeStyle = '#fbbf24';
          bgCtx.lineWidth = 2.5;
          bgCtx.stroke();
          bgCtx.strokeStyle = '#e2e8f0';
          bgCtx.lineWidth = 5;
          bgCtx.beginPath();
          bgCtx.moveTo(310, 278);
          bgCtx.quadraticCurveTo(385, 250, 445, 212);
          bgCtx.stroke();
          bgCtx.fillStyle = '#b91c1c';
          bgCtx.fillRect(425, 214, 16, 6);
          bgCtx.fillStyle = '#15803d';
          bgCtx.beginPath();
          bgCtx.ellipse(480, 282, 26, 12, -0.2, 0, Math.PI * 2);
          bgCtx.fill();
        } else if (st === 'explosion_fire') {
          const flash = 0.28 + Math.sin(t * 10) * 0.14;
          bgCtx.fillStyle = `rgba(249, 115, 22, ${flash})`;
          bgCtx.beginPath();
          bgCtx.arc(320, 220, 155, 0, Math.PI * 2);
          bgCtx.fill();
        } else if (st === 'disease_starvation') {
          bgCtx.fillStyle = '#291a11';
          bgCtx.fillRect(0, 238, W, 122);
          bgCtx.fillStyle = '#d6c39c';
          bgCtx.fillRect(150, 252, 160, 74);
          bgCtx.strokeStyle = '#78350f';
          bgCtx.lineWidth = 2;
          bgCtx.strokeRect(150, 252, 160, 74);
          bgCtx.strokeStyle = '#fbbf24';
          bgCtx.lineWidth = 3;
          bgCtx.beginPath();
          bgCtx.moveTo(355, 185);
          bgCtx.lineTo(395, 185);
          bgCtx.lineTo(355, 255);
          bgCtx.lineTo(395, 255);
          bgCtx.closePath();
          bgCtx.stroke();
          bgCtx.fillStyle = '#451a03';
          bgCtx.fillRect(435, 195, 58, 72);
          bgCtx.strokeStyle = '#78350f';
          bgCtx.strokeRect(435, 195, 58, 72);
        } else if (st === 'poison_trap') {
          bgCtx.fillStyle = '#24140c';
          bgCtx.fillRect(0, 236, W, 124);
          bgCtx.fillStyle = 'rgba(251, 191, 36, 0.22)';
          bgCtx.beginPath();
          bgCtx.arc(220, 160, 78, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.fillStyle = '#fef3c7';
          bgCtx.fillRect(212, 178, 16, 62);
          bgCtx.fillStyle = '#fbbf24';
          bgCtx.beginPath();
          bgCtx.ellipse(220, 166 + Math.sin(t * 8) * 1.5, 6, 11, 0, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.fillStyle = '#fbbf24';
          bgCtx.beginPath();
          bgCtx.moveTo(300, 245);
          bgCtx.lineTo(345, 225);
          bgCtx.lineTo(355, 255);
          bgCtx.lineTo(308, 265);
          bgCtx.closePath();
          bgCtx.fill();
          bgCtx.fillStyle = '#581c87';
          bgCtx.beginPath();
          bgCtx.ellipse(392, 262, 56, 15, 0, 0, Math.PI * 2);
          bgCtx.fill();
        }

        // 중층 파도 (배 바로 뒤쪽 수면 경계)
        if (!isIndoor && st !== 'mutiny_betrayal') {
          drawWaveLayer(
            bgCtx,
            WATER_SURFACE_Y - 2,
            5.5 * ampBoost,
            0.026,
            -2.2,
            t,
            isSinking ? '#042033' : pal.seaMid,
            0.94
          );
        }

        bgCtx.restore();
      }

      // 3. 전경 캔버스 (배 하단 15%를 가리는 반투명 앞 파도 + 수면 포말 + 파티클 + 비네트)
      if (fgCtx) {
        fgCtx.clearRect(0, 0, fgCanvas.width, fgCanvas.height);
        fgCtx.save();
        fgCtx.scale(dpr, dpr);

        if (!isIndoor && st !== 'mutiny_betrayal') {
          // 배 홀수선 맞닿는 하얀 물보라(포말) 타원 라인
          if (placement.visible) {
            const shipCenterX = (placement.leftPct / 100) * W + sway * 1.1;
            const foamY = placement.waterlineYPx + 1 + bob * 0.9;
            const foamRx = (placement.widthPct / 100) * W * 0.36;

            fgCtx.save();
            fgCtx.strokeStyle = isSinking
              ? 'rgba(125, 211, 252, 0.55)'
              : 'rgba(255, 255, 255, 0.68)';
            fgCtx.lineWidth = 2.4;
            fgCtx.beginPath();
            fgCtx.ellipse(
              shipCenterX,
              foamY,
              foamRx + Math.sin(t * 3.6) * 6,
              4.2 + Math.cos(t * 2.8) * 1.1,
              (pitchRad * 0.5),
              0,
              Math.PI
            );
            fgCtx.stroke();

            fgCtx.fillStyle = isSinking
              ? 'rgba(186, 230, 253, 0.25)'
              : 'rgba(255, 255, 255, 0.32)';
            fgCtx.beginPath();
            fgCtx.ellipse(
              shipCenterX - 4,
              foamY + 2,
              foamRx * 0.85,
              3.2,
              0,
              0,
              Math.PI * 2
            );
            fgCtx.fill();
            fgCtx.restore();
          }

          if (bossMode || st === 'battle' || st === 'eastern_fleet') {
            const bossX = 0.73 * W - sway;
            const bossFoamY = WATER_SURFACE_Y + 9 - bob * 0.8;
            const bossRx = (bossMode ? 0.42 : 0.36) * W * 0.36;
            fgCtx.save();
            fgCtx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
            fgCtx.lineWidth = 2.4;
            fgCtx.beginPath();
            fgCtx.ellipse(
              bossX,
              bossFoamY,
              bossRx + Math.cos(t * 3.4) * 6,
              4.4,
              -pitchRad * 0.45,
              0,
              Math.PI
            );
            fgCtx.stroke();
            fgCtx.restore();

            // 바다에서 솟구치는 포격 물기둥(Splash Plumes)
            const splashPhase = (t * 1.4) % 1;
            const splashX = bossMode ? 245 : 325;
            const splashH = Math.sin(splashPhase * Math.PI) * 44;
            if (splashH > 6) {
              fgCtx.fillStyle = 'rgba(224, 242, 254, 0.7)';
              fgCtx.beginPath();
              fgCtx.ellipse(splashX, WATER_SURFACE_Y + 6 - splashH * 0.45, 7, splashH * 0.5, 0, 0, Math.PI * 2);
              fgCtx.fill();
            }
          }

          // 해협 소용돌이(Whirlpool) 그래픽
          if (isStraitEvent) {
            fgCtx.save();
            fgCtx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
            fgCtx.lineWidth = 2.2;
            const wx = 415;
            const wy = WATER_SURFACE_Y + 34;
            for (let ring = 0; ring < 3; ring++) {
              const rx = 22 + ring * 18 + Math.sin(t * 4 + ring) * 3;
              const ry = 7 + ring * 5;
              fgCtx.beginPath();
              fgCtx.ellipse(wx, wy, rx, ry, t * 1.5, 0.3 + ring, Math.PI * 1.7 + ring);
              fgCtx.stroke();
            }
            fgCtx.restore();
          }

          // 선체 하단 ~15%를 살짝 가리는 반투명 전경 파도 (foregroundWave)
          drawWaveLayer(
            fgCtx,
            WATER_SURFACE_Y + 6,
            5.8 * ampBoost,
            0.021,
            2.4,
            t,
            isSinking ? '#031524' : pal.seaFront,
            0.74,
            true
          );

          // 수면 반사광 하이라이트
          if (!isStormy && !isSinking) {
            fgCtx.save();
            fgCtx.strokeStyle = isBloodMoon
              ? 'rgba(248, 113, 113, 0.35)'
              : 'rgba(254, 249, 195, 0.26)';
            fgCtx.lineWidth = 2;
            for (let ri = 0; ri < 5; ri++) {
              const rx = 460 + Math.sin(t * 2 + ri) * 18;
              const ry = WATER_SURFACE_Y + 18 + ri * 14;
              const rw = 32 - ri * 3;
              fgCtx.beginPath();
              fgCtx.moveTo(rx - rw, ry);
              fgCtx.lineTo(rx + rw, ry);
              fgCtx.stroke();
            }
            fgCtx.restore();
          }

          // 최전경 깊은 파도 레이어
          drawWaveLayer(
            fgCtx,
            WATER_SURFACE_Y + 34,
            6.5 * ampBoost,
            0.018,
            -2.7,
            t,
            isSinking ? '#020617' : pal.seaFront,
            0.92
          );

          // 전경 육지/보물섬/야자수/보물상자 소품 (파도 위 전경)
          if (st === 'treasure' && !bossMode) {
            fgCtx.fillStyle = '#b45309';
            fgCtx.beginPath();
            fgCtx.moveTo(0, 264);
            fgCtx.quadraticCurveTo(155, 218, 310, 286);
            fgCtx.lineTo(310, H);
            fgCtx.lineTo(0, H);
            fgCtx.closePath();
            fgCtx.fill();
            // 열대 야자수 실루엣
            fgCtx.strokeStyle = '#451a03';
            fgCtx.lineWidth = 6;
            fgCtx.beginPath();
            fgCtx.moveTo(58, 252);
            fgCtx.quadraticCurveTo(68, 200, 92, 168);
            fgCtx.stroke();
            fgCtx.fillStyle = '#15803d';
            [
              [-28, -6],
              [26, -4],
              [-18, 12],
              [24, 14],
            ].forEach(([dx, dy]) => {
              fgCtx.beginPath();
              fgCtx.ellipse(92 + dx * 0.6, 168 + dy * 0.6, 22, 6, dx > 0 ? 0.35 : -0.35, 0, Math.PI * 2);
              fgCtx.fill();
            });
            // 보물 상자
            fgCtx.fillStyle = '#78350f';
            fgCtx.fillRect(102, 240, 96, 50);
            fgCtx.strokeStyle = '#fbbf24';
            fgCtx.lineWidth = 2.5;
            fgCtx.strokeRect(102, 240, 96, 50);
            fgCtx.fillStyle = '#fde047';
            for (let i = 0; i < 6; i++) {
              fgCtx.beginPath();
              fgCtx.arc(116 + i * 14, 240, 7, 0, Math.PI * 2);
              fgCtx.fill();
            }
          } else if (st === 'ending_glory') {
            fgCtx.fillStyle = '#78350f';
            fgCtx.fillRect(40, 282, 74, 42);
            fgCtx.fillStyle = '#fbbf24';
            for (let i = 0; i < 4; i++) {
              fgCtx.beginPath();
              fgCtx.arc(52 + i * 16, 280, 6, 0, Math.PI * 2);
              fgCtx.fill();
            }
          } else if (st === 'explosion_fire') {
            fgCtx.fillStyle = '#7c2d12';
            fgCtx.fillRect(285, 240, 34, 44);
            fgCtx.fillStyle = '#fde047';
            fgCtx.beginPath();
            fgCtx.arc(302, 232, 22 + Math.sin(t * 14) * 5, 0, Math.PI * 2);
            fgCtx.fill();
          } else if (st === 'sinking_wreck') {
            fgCtx.fillStyle = 'rgba(15, 23, 42, 0.55)';
            fgCtx.fillRect(190, 295, 76, 10);
            fgCtx.fillRect(375, 308, 64, 9);
          }
        }

        // 실시간 파티클 업데이트 & 렌더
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

          fgCtx.save();
          fgCtx.globalAlpha = Math.max(0, p.alpha);
          if (p.kind === 'rain') {
            fgCtx.strokeStyle = p.color;
            fgCtx.lineWidth = 1.4;
            fgCtx.beginPath();
            fgCtx.moveTo(p.x, p.y);
            fgCtx.lineTo(p.x + p.vx * 1.4, p.y + p.size);
            fgCtx.stroke();
          } else if (p.kind === 'ring') {
            fgCtx.strokeStyle = p.color;
            fgCtx.lineWidth = 2;
            fgCtx.beginPath();
            fgCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            fgCtx.stroke();
          } else if (p.kind === 'splinter') {
            fgCtx.translate(p.x, p.y);
            fgCtx.rotate(p.rot);
            fgCtx.fillStyle = p.color;
            fgCtx.fillRect(-p.size * 0.5, -1.5, p.size, 3);
          } else {
            fgCtx.fillStyle = p.color;
            fgCtx.beginPath();
            fgCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            fgCtx.fill();
          }
          fgCtx.restore();
        }

        // 레트로 목판화 가장자리 비네트
        const vig = fgCtx.createRadialGradient(
          W / 2,
          H / 2,
          H * 0.35,
          W / 2,
          H / 2,
          W * 0.65
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.42)');
        fgCtx.fillStyle = vig;
        fgCtx.fillRect(0, 0, W, H);

        fgCtx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const shipName = getShipSpec(shipLevel).name;
  const placement = getShipPlacement(sceneType, isBoss);
  const topPct = (placement.waterlineYPx / CANVAS_H) * 100;
  const showEnemyShipOverlay =
    sceneType !== 'tavern' &&
    sceneType !== 'pardon' &&
    sceneType !== 'disease_starvation' &&
    sceneType !== 'poison_trap' &&
    sceneType !== 'tavern_gunfight' &&
    sceneType !== 'execution_gallows' &&
    sceneType !== 'gallows' &&
    sceneType !== 'mutiny_betrayal' &&
    (isBoss || sceneType === 'battle' || sceneType === 'eastern_fleet');

  const enemyOverlayLevel = isBoss
    ? regionId === 'ea' || regionId === 'south_china'
      ? 13
      : 19
    : sceneType === 'eastern_fleet'
    ? 13
    : regionId === 'ea' || regionId === 'south_china'
    ? 12
    : 14;

  return (
    <div
      className={`${className} ${
        noFrame
          ? 'overflow-hidden bg-[#0B1120]'
          : 'rounded-2xl overflow-hidden border-2 border-slate-700/90 shadow-md bg-slate-950'
      } relative select-none`}
    >
      {/* 배경 하늘 + 원경 파도 */}
      <canvas
        ref={bgCanvasRef}
        className="w-full h-full block relative z-0"
        aria-label={`항해 장면: ${sceneType}`}
      />

      {/* 보스전/해전 우측 상대 전함 SVG 일러스트 오버레이 */}
      {showEnemyShipOverlay && (
        <div
          ref={bossOverlayRef}
          className="pointer-events-none absolute z-10"
          style={{
            left: '73%',
            top: `${((WATER_SURFACE_Y + 8) / CANVAS_H) * 100}%`,
            width: isBoss ? '42%' : '36%',
            transform: 'translate(-50%, -81%) scaleX(-1)',
          }}
        >
          <ShipIllustration
            level={enemyOverlayLevel}
            sailStyle={regionId === 'ea' || regionId === 'south_china' ? 'navy' : 'pirate'}
            regionId={regionId}
            inScene
            className={`w-full h-auto ${
              isBoss
                ? 'drop-shadow-[0_0_16px_rgba(220,38,38,0.55)]'
                : 'drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]'
            }`}
          />
        </div>
      )}

      {/* 수면 좌표에 홀수선이 밀착된 함선 오버레이 */}
      {placement.visible && (
        <div
          ref={shipOverlayRef}
          className="pointer-events-none absolute z-10"
          style={{
            left: `${placement.leftPct}%`,
            top: `${topPct.toFixed(2)}%`,
            width: `${placement.widthPct}%`,
            opacity: placement.opacity,
            transform: `translate(-50%, -81%) rotate(${placement.baseRotate}deg)`,
          }}
        >
          <ShipIllustration
            level={shipLevel}
            sailStyle={sailStyle}
            regionId={regionId}
            broken={placement.broken}
            inScene
            className="w-full h-auto drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
          />
        </div>
      )}

      {/* 전경 반투명 파도(선체 하단 15% 겹침) + 물보라 + 파티클 */}
      <canvas
        ref={fgCanvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full block z-20"
        aria-hidden="true"
      />

      {!hideShipBadge && (
        <div className="absolute bottom-2 right-2.5 z-30 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-xs text-amber-200 text-[10px] font-extrabold">
          {shipName}
        </div>
      )}

      {hideShipBadge && locationBadge && (
        <div className="absolute bottom-2 right-2.5 z-30 px-2.5 py-0.5 rounded-full bg-rose-950/85 border border-rose-500/40 backdrop-blur-xs text-rose-200 text-[10px] font-extrabold">
          {locationBadge}
        </div>
      )}
    </div>
  );
}
