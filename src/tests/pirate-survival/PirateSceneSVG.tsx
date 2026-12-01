'use client';

import { useEffect, useRef } from 'react';
import type { SceneType, SeaRegionId } from './pirateData';

interface Palette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  sunColor: string;
  seaBack: string;
  seaMid: string;
  seaFront: string;
  islandColor: string;
}

const REGION_PALETTES: Record<SeaRegionId, Palette> = {
  ea: {
    skyTop: '#1e162b',
    skyMid: '#6b3648',
    skyBottom: '#d97757',
    sunColor: '#fcd34d',
    seaBack: '#1b3b4b',
    seaMid: '#132b38',
    seaFront: '#0b1b26',
    islandColor: '#161f29',
  },
  caribbean: {
    skyTop: '#0369a1',
    skyMid: '#0ea5e9',
    skyBottom: '#7dd3fc',
    sunColor: '#fef08a',
    seaBack: '#14b8a6',
    seaMid: '#0d9488',
    seaFront: '#0f766e',
    islandColor: '#115e59',
  },
  south_china: {
    skyTop: '#2e1065',
    skyMid: '#6d28d9',
    skyBottom: '#fb7185',
    sunColor: '#fed7aa',
    seaBack: '#1e3a5f',
    seaMid: '#172e4d',
    seaFront: '#0f1f36',
    islandColor: '#172030',
  },
  mediterranean: {
    skyTop: '#1e3a8a',
    skyMid: '#2563eb',
    skyBottom: '#93c5fd',
    sunColor: '#fef9c3',
    seaBack: '#1d4ed8',
    seaMid: '#1e40af',
    seaFront: '#172554',
    islandColor: '#334155',
  },
  indian: {
    skyTop: '#451a03',
    skyMid: '#b45309',
    skyBottom: '#f59e0b',
    sunColor: '#fef08a',
    seaBack: '#1e3a8a',
    seaMid: '#172554',
    seaFront: '#0f172a',
    islandColor: '#292524',
  },
  north_atlantic: {
    skyTop: '#090d16',
    skyMid: '#1e293b',
    skyBottom: '#475569',
    sunColor: '#cbd5e1',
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
  color: string;
  kind: 'rain' | 'spark' | 'smoke' | 'gold' | 'bubble' | 'fog';
}

function drawPlayerShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  shipLevel: 1 | 2 | 3,
  regionId: SeaRegionId,
  broken = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  const isEast = regionId === 'ea' || regionId === 'south_china';

  if (shipLevel === 1) {
    // Lv.1 낡은 단돛 조각배
    ctx.fillStyle = '#4a2c18';
    ctx.strokeStyle = '#1c0f07';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(46, -2);
    ctx.lineTo(32, 20);
    ctx.lineTo(-28, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 패치 나무판
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(-14, 5, 16, 7);

    // 단돛대
    ctx.strokeStyle = '#27160b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(broken ? 10 : 0, broken ? -34 : -64);
    ctx.stroke();

    if (!broken) {
      ctx.fillStyle = isEast ? '#fde68a' : '#e2e8f0';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-20, -54);
      ctx.quadraticCurveTo(10, -44, -20, -14);
      ctx.lineTo(14, -14);
      ctx.quadraticCurveTo(30, -34, 14, -54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 작은 깃발
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.lineTo(-18, -59);
      ctx.lineTo(0, -54);
      ctx.closePath();
      ctx.fill();
    }
  } else if (shipLevel === 2) {
    // Lv.2 대포 장착 쌍돛 범선
    ctx.fillStyle = '#3b2314';
    ctx.strokeStyle = '#140a04';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.lineTo(68, -2);
    ctx.lineTo(50, 26);
    ctx.lineTo(-46, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 선미 선실 + 포문 3문
    ctx.fillStyle = '#5c3419';
    ctx.fillRect(-60, -10, 28, 10);
    ctx.fillStyle = '#0f172a';
    for (const cx of [-24, 0, 24]) {
      ctx.fillRect(cx, 8, 8, 7);
    }

    // 쌍돛대
    ctx.strokeStyle = '#27160b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(broken ? 6 : -8, broken ? -42 : -84);
    ctx.moveTo(30, 0);
    ctx.lineTo(30, broken ? -28 : -62);
    ctx.stroke();

    if (!broken) {
      ctx.fillStyle = isEast ? '#fef3c7' : '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      // 주 돛
      ctx.beginPath();
      ctx.moveTo(-32, -72);
      ctx.quadraticCurveTo(8, -58, -32, -18);
      ctx.lineTo(14, -18);
      ctx.quadraticCurveTo(36, -48, 14, -72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 앞 돛
      ctx.beginPath();
      ctx.moveTo(18, -52);
      ctx.quadraticCurveTo(44, -42, 18, -14);
      ctx.lineTo(48, -14);
      ctx.quadraticCurveTo(64, -34, 48, -52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 해적 깃발
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-8, -84);
      ctx.lineTo(-34, -78);
      ctx.lineTo(-8, -72);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(-17, -78, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Lv.3 거대한 3단 돛 대형 전함
    ctx.fillStyle = '#2c180c';
    ctx.strokeStyle = '#0c0602';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-84, -4);
    ctx.lineTo(90, -6);
    ctx.lineTo(68, 30);
    ctx.lineTo(-64, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 황금 장식 띠 & 선수상
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-76, 4);
    ctx.lineTo(80, 2);
    ctx.stroke();

    // 선미 다층 루각
    ctx.fillStyle = '#4a2914';
    ctx.fillRect(-82, -18, 36, 14);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-76, -13, 6, 6);
    ctx.fillRect(-64, -13, 6, 6);

    // 5문 포문
    ctx.fillStyle = '#020617';
    for (const cx of [-38, -18, 2, 22, 42]) {
      ctx.fillRect(cx, 10, 8, 8);
    }

    // 3개 돛대
    ctx.strokeStyle = '#1f1006';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.lineTo(-36, broken ? -40 : -78);
    ctx.moveTo(4, -4);
    ctx.lineTo(4, broken ? -48 : -106);
    ctx.moveTo(46, -4);
    ctx.lineTo(46, broken ? -34 : -78);
    ctx.stroke();

    if (!broken) {
      const sailFill = isEast ? '#fef3c7' : '#ffffff';
      ctx.fillStyle = sailFill;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;

      // 후미 돛
      ctx.fillRect(-52, -66, 30, 42);
      ctx.strokeRect(-52, -66, 30, 42);
      // 중앙 2단 대형 돛
      ctx.fillRect(-16, -94, 42, 34);
      ctx.strokeRect(-16, -94, 42, 34);
      ctx.fillRect(-20, -54, 48, 38);
      ctx.strokeRect(-20, -54, 48, 38);
      // 전방 돛
      ctx.fillRect(30, -66, 34, 44);
      ctx.strokeRect(30, -66, 34, 44);

      // 붉은/검은 대장기
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(4, -106);
      ctx.lineTo(-32, -99);
      ctx.lineTo(4, -92);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(-10, -99, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawTurtleEnemy(ctx: CanvasRenderingContext2D, x: number, y: number, tilt: number) {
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

  // 철갑 거북 등껍질
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-64, 4);
  ctx.quadraticCurveTo(0, -36, 64, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 송곳
  ctx.fillStyle = '#cbd5e1';
  for (const sx of [-42, -26, -10, 6, 22, 38]) {
    ctx.beginPath();
    ctx.moveTo(sx - 3, -10);
    ctx.lineTo(sx, -24);
    ctx.lineTo(sx + 3, -10);
    ctx.closePath();
    ctx.fill();
  }

  // 용머리 (좌측 아군 향해 포효)
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(-64, 4);
  ctx.lineTo(-92, -12);
  ctx.lineTo(-82, 8);
  ctx.closePath();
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
}: {
  sceneType: SceneType;
  regionId: SeaRegionId;
  shipLevel?: 1 | 2 | 3;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ sceneType, regionId, shipLevel });

  useEffect(() => {
    stateRef.current = { sceneType, regionId, shipLevel };
  }, [sceneType, regionId, shipLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = 640;
    const H = 360;
    const particles: Particle[] = [];

    const spawnParticles = (st: SceneType) => {
      if (st === 'storm' || st === 'shipwreck') {
        for (let i = 0; i < 4; i++) {
          particles.push({
            x: Math.random() * (W + 100),
            y: -10,
            vx: -3.5 - Math.random() * 2,
            vy: 9 + Math.random() * 4,
            size: 14,
            alpha: 0.45,
            color: '#cbd5e1',
            kind: 'rain',
          });
        }
      } else if (st === 'battle' || st === 'eastern_fleet') {
        if (Math.random() < 0.45) {
          particles.push({
            x: 270 + Math.random() * 120,
            y: 185 + Math.random() * 25,
            vx: (Math.random() - 0.5) * 2.5,
            vy: -0.8 - Math.random() * 1.8,
            size: 8 + Math.random() * 14,
            alpha: 0.6,
            color: Math.random() < 0.35 ? '#fb923c' : '#e2e8f0',
            kind: Math.random() < 0.35 ? 'spark' : 'smoke',
          });
        }
      } else if (st === 'treasure' || st === 'ending_glory') {
        if (Math.random() < 0.35) {
          particles.push({
            x: 110 + Math.random() * 420,
            y: 230 + Math.random() * 20,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -1.2 - Math.random() * 1.4,
            size: 3 + Math.random() * 3,
            alpha: 0.9,
            color: '#fde047',
            kind: 'gold',
          });
        }
      } else if (st === 'ending_death') {
        if (Math.random() < 0.35) {
          particles.push({
            x: 180 + Math.random() * 280,
            y: 280 + Math.random() * 40,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -1.1 - Math.random() * 1.2,
            size: 3 + Math.random() * 5,
            alpha: 0.65,
            color: '#7dd3fc',
            kind: 'bubble',
          });
        }
      } else if (st === 'tavern' || st === 'mutiny') {
        if (Math.random() < 0.25) {
          particles.push({
            x: 220 + Math.random() * 200,
            y: 220,
            vx: (Math.random() - 0.5) * 0.7,
            vy: -1 - Math.random(),
            size: 2 + Math.random() * 2.5,
            alpha: 0.8,
            color: '#fb923c',
            kind: 'spark',
          });
        }
      }
    };

    let rafId = 0;
    const render = (now: number) => {
      const t = now * 0.001;
      const { sceneType: st, regionId: reg, shipLevel: lvl } = stateRef.current;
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
        const isIndoor = st === 'tavern' || st === 'pardon';
        const isDeath = st === 'ending_death';

        // 1. 하늘 / 실내 배경
        if (isIndoor) {
          const roomGrad = ctx.createLinearGradient(0, 0, 0, H);
          roomGrad.addColorStop(0, st === 'pardon' ? '#2c1e12' : '#1b110b');
          roomGrad.addColorStop(1, '#0f0906');
          ctx.fillStyle = roomGrad;
          ctx.fillRect(0, 0, W, H);
        } else {
          const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.72);
          skyGrad.addColorStop(0, isDeath ? '#020617' : isStormy ? '#0b1120' : pal.skyTop);
          skyGrad.addColorStop(0.55, isDeath ? '#082f49' : isStormy ? '#1e293b' : pal.skyMid);
          skyGrad.addColorStop(1, isDeath ? '#0c4a6e' : isStormy ? '#334155' : pal.skyBottom);
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, W, H);

          // 번개 섬광 (북대서양 또는 폭풍우)
          const lightningActive =
            (isStormy || reg === 'north_atlantic') &&
            Math.sin(t * 2.7) > 0.94;
          if (lightningActive) {
            ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
            ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(470, 15);
            ctx.lineTo(442, 95);
            ctx.lineTo(468, 95);
            ctx.lineTo(426, 195);
            ctx.stroke();
          }

          // 태양/달
          if (!isStormy && !isDeath) {
            ctx.save();
            ctx.fillStyle = pal.sunColor;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.arc(510, 92, 38, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // 해역별 원경 지형
          if (!isDeath) {
            ctx.fillStyle = pal.islandColor;
            ctx.beginPath();
            if (reg === 'ea' || reg === 'south_china') {
              ctx.moveTo(0, 246);
              ctx.quadraticCurveTo(45, 180, 95, 224);
              ctx.quadraticCurveTo(135, 196, 175, 246);
              ctx.moveTo(470, 246);
              ctx.quadraticCurveTo(530, 174, 580, 222);
              ctx.quadraticCurveTo(615, 194, 640, 246);
            } else if (reg === 'caribbean' || reg === 'indian') {
              ctx.moveTo(20, 246);
              ctx.quadraticCurveTo(110, 206, 205, 246);
              ctx.moveTo(455, 246);
              ctx.quadraticCurveTo(550, 204, 640, 246);
            } else {
              ctx.moveTo(0, 246);
              ctx.lineTo(50, 192);
              ctx.lineTo(120, 246);
              ctx.moveTo(520, 246);
              ctx.lineTo(590, 185);
              ctx.lineTo(640, 246);
            }
            ctx.fill();

            // 조선 남해안 짙은 해무
            if (reg === 'ea') {
              const fogShift = Math.sin(t * 0.4) * 28;
              ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
              ctx.beginPath();
              ctx.ellipse(180 + fogShift, 220, 170, 24, 0, 0, Math.PI * 2);
              ctx.ellipse(470 - fogShift, 230, 190, 22, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // 2. 장면별 중간 레이어 (배, 선술집, 교수대, 사면령 등)
        const bob = Math.sin(t * 2.1) * 5;
        const pitch = Math.sin(t * 1.7) * (isStormy ? 0.14 : 0.045);

        if (st === 'voyage') {
          drawPlayerShip(ctx, 320, 226 + bob, pitch, lvl, reg, false);
        } else if (st === 'storm') {
          drawPlayerShip(ctx, 290, 228 + bob * 1.6, pitch - 0.12, lvl, reg, false);
        } else if (st === 'battle') {
          drawPlayerShip(ctx, 185, 226 + bob, pitch, lvl, reg, false);
          drawEnemyGalleon(ctx, 475, 224 - bob * 0.8, -pitch);
          // 포탄 궤적
          const shotProgress = (t * 0.9) % 1;
          const sx = 240 + shotProgress * 195;
          const sy = 212 - Math.sin(shotProgress * Math.PI) * 58;
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(sx, sy, 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (st === 'eastern_fleet') {
          drawPlayerShip(ctx, 175, 226 + bob, pitch, lvl, reg, false);
          drawTurtleEnemy(ctx, 470, 224 - bob * 0.9, -pitch * 0.8);
        } else if (st === 'shipwreck') {
          // 암초 + 부서진 배
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(350, 260);
          ctx.lineTo(425, 172);
          ctx.lineTo(505, 260);
          ctx.closePath();
          ctx.fill();
          drawPlayerShip(ctx, 330, 218 + bob * 0.4, 0.28, lvl, reg, true);
        } else if (st === 'treasure') {
          drawPlayerShip(ctx, 475, 222 + bob * 0.6, pitch * 0.6, lvl, reg, false);
          // 해변 + 보물 상자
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
          // 흔들리는 등불 + 밀회
          const flicker = 0.16 + Math.sin(t * 9) * 0.04;
          ctx.fillStyle = `rgba(245, 158, 11, ${flicker})`;
          ctx.beginPath();
          ctx.arc(320, 115, 115, 0, Math.PI * 2);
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
          drawPlayerShip(ctx, 320, 228 + bob, pitch, lvl, reg, false);
          ctx.fillStyle = 'rgba(249, 115, 22, 0.25)';
          ctx.beginPath();
          ctx.arc(320, 195, 90, 0, Math.PI * 2);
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
          ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
          ctx.beginPath();
          ctx.arc(320, 155, 115, 0, Math.PI * 2);
          ctx.fill();
          drawPlayerShip(ctx, 160, 228 + bob * 0.5, pitch * 0.5, 1, reg, false);
          drawPlayerShip(ctx, 480, 228 + bob * 0.5, pitch * 0.5, 2, reg, false);
          drawPlayerShip(ctx, 320, 222 + bob * 0.7, pitch * 0.6, lvl, reg, false);
        } else if (st === 'ending_death') {
          ctx.save();
          ctx.globalAlpha = 0.85;
          drawPlayerShip(ctx, 325, 195 + Math.sin(t) * 6, 0.42, lvl, reg, true);
          ctx.restore();
        }

        // 3. 실시간 다중 파도 레이어 (실내 제외)
        if (!isIndoor) {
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
            for (let wx = 0; wx <= W; wx += 16) {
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

          const ampBoost = isStormy ? 1.8 : 1;
          drawWaveLayer(244, 5 * ampBoost, 0.022, 1.8, isDeath ? '#082f49' : pal.seaBack, 0.95);
          drawWaveLayer(266, 6 * ampBoost, 0.026, -2.2, isDeath ? '#042033' : pal.seaMid, 0.92);
          drawWaveLayer(292, 7 * ampBoost, 0.019, 2.6, isDeath ? '#020617' : pal.seaFront, 0.96);
        }

        // 4. 실시간 파티클 업데이트 & 렌더
        spawnParticles(st);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.kind === 'rain' ? 0.008 : 0.014;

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
        vig.addColorStop(1, 'rgba(0,0,0,0.38)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="w-full aspect-video rounded-2xl overflow-hidden border-2 border-slate-800/80 shadow-md bg-slate-950 relative select-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label={`항해 장면: ${sceneType}`}
      />
      <div className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-amber-200 text-[10px] font-extrabold">
        함선 Lv.{shipLevel}
      </div>
    </div>
  );
}
