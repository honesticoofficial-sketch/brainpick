'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Matter from 'matter-js';
import {
  RotateCcw,
  Trophy,
  Copy,
  Sparkles,
  Brain,
  Lightbulb,
  FileText,
  Search,
  Compass,
  LayoutGrid,
  BookOpen,
  Cpu,
  Network,
  Atom,
  AlertTriangle,
} from 'lucide-react';
import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  SPAWN_Y,
  DEADLINE_Y,
  MERGE_ITEMS,
  pickRandomSpawnLevel,
  drawMergeOrb,
  type MergeItemSpec,
} from './mergeConfig';

const BEST_SCORE_STORAGE_KEY = 'brainpick_brain_merge_best';
const DROP_COOLDOWN_MS = 420;
const GRACE_PERIOD_MS = 1400;
const GAMEOVER_DANGER_MS = 2200;

interface OrbMeta {
  level: number;
  createdAt: number;
  spawnAnimStart: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  radius: number;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

function StageIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: string;
  className?: string;
}) {
  switch (iconKey) {
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'file-text':
      return <FileText className={className} />;
    case 'lightbulb':
      return <Lightbulb className={className} />;
    case 'search':
      return <Search className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'grid':
      return <LayoutGrid className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'network':
      return <Network className={className} />;
    case 'atom':
      return <Atom className={className} />;
    case 'brain':
    default:
      return <Brain className={className} />;
  }
}

function clampAimX(x: number, radius: number): number {
  const minX = radius + 6;
  const maxX = BOARD_WIDTH - radius - 6;
  return Math.max(minX, Math.min(maxX, x));
}

export default function BrainMergeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const orbMetaRef = useRef<Map<number, OrbMeta>>(new Map());
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);

  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [nextLevel, setNextLevel] = useState<number>(2);
  const [highestLevel, setHighestLevel] = useState<number>(1);
  const [status, setStatus] = useState<'playing' | 'gameover'>('playing');
  const [dangerRatio, setDangerRatio] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // 물리 루프에서 즉시 읽고 쓰는 refs
  const aimXRef = useRef(BOARD_WIDTH / 2);
  const canDropRef = useRef(true);
  const statusRef = useRef<'playing' | 'gameover'>('playing');
  const currentLevelRef = useRef(1);
  const nextLevelRef = useRef(2);
  const scoreRef = useRef(0);
  const bestScoreRef = useRef(0);
  const highestLevelRef = useRef(1);
  const dangerMsRef = useRef(0);
  const isTouchDraggingRef = useRef(false);
  const dropTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  const addScore = useCallback((delta: number) => {
    const next = scoreRef.current + delta;
    scoreRef.current = next;
    setScore(next);
    if (next > bestScoreRef.current) {
      bestScoreRef.current = next;
      setBestScore(next);
      setIsNewBest(true);
      try {
        localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
    }
  }, []);

  const spawnBurst = useCallback(
    (x: number, y: number, color: string, count: number) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 1.6 + Math.random() * 2.8;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          color,
          radius: 3 + Math.random() * 3,
          life: 0,
          maxLife: 24 + Math.random() * 12,
        });
      }
    },
    []
  );

  const initEngine = useCallback(() => {
    if (dropTimerRef.current) {
      clearTimeout(dropTimerRef.current);
      dropTimerRef.current = null;
    }

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.45, scale: 0.001 },
      positionIterations: 8,
      velocityIterations: 6,
    });

    const wallThick = 80;
    const floor = Matter.Bodies.rectangle(
      BOARD_WIDTH / 2,
      BOARD_HEIGHT + wallThick / 2,
      BOARD_WIDTH + wallThick * 2,
      wallThick,
      { isStatic: true, friction: 0.4, restitution: 0.15, label: 'wall' }
    );
    const leftWall = Matter.Bodies.rectangle(
      -wallThick / 2,
      BOARD_HEIGHT / 2,
      wallThick,
      BOARD_HEIGHT + 200,
      { isStatic: true, friction: 0.2, restitution: 0.15, label: 'wall' }
    );
    const rightWall = Matter.Bodies.rectangle(
      BOARD_WIDTH + wallThick / 2,
      BOARD_HEIGHT / 2,
      wallThick,
      BOARD_HEIGHT + 200,
      { isStatic: true, friction: 0.2, restitution: 0.15, label: 'wall' }
    );

    Matter.Composite.add(engine.world, [floor, leftWall, rightWall]);

    orbMetaRef.current = new Map();
    particlesRef.current = [];
    floatingTextsRef.current = [];
    engineRef.current = engine;

    const first = pickRandomSpawnLevel();
    const second = pickRandomSpawnLevel();
    currentLevelRef.current = first;
    nextLevelRef.current = second;
    aimXRef.current = BOARD_WIDTH / 2;
    canDropRef.current = true;
    statusRef.current = 'playing';
    scoreRef.current = 0;
    highestLevelRef.current = first;
    dangerMsRef.current = 0;

    setNextLevel(second);
    setScore(0);
    setIsNewBest(false);
    setHighestLevel(first);
    setStatus('playing');
    setDangerRatio(0);
    setCopied(false);

    // 충돌 시 같은 단계 합체 처리
    Matter.Events.on(engine, 'collisionStart', (event) => {
      if (statusRef.current !== 'playing') return;

      const mergedThisTick = new Set<number>();

      for (const pair of event.pairs) {
        const { bodyA, bodyB } = pair;
        if (bodyA.isStatic || bodyB.isStatic) continue;
        if (mergedThisTick.has(bodyA.id) || mergedThisTick.has(bodyB.id)) {
          continue;
        }

        const metaA = orbMetaRef.current.get(bodyA.id);
        const metaB = orbMetaRef.current.get(bodyB.id);
        if (!metaA || !metaB || metaA.level !== metaB.level) continue;

        mergedThisTick.add(bodyA.id);
        mergedThisTick.add(bodyB.id);

        const level = metaA.level;
        const midX = (bodyA.position.x + bodyB.position.x) / 2;
        const midY = (bodyA.position.y + bodyB.position.y) / 2;

        Matter.Composite.remove(engine.world, bodyA);
        Matter.Composite.remove(engine.world, bodyB);
        orbMetaRef.current.delete(bodyA.id);
        orbMetaRef.current.delete(bodyB.id);

        if (level < MERGE_ITEMS.length) {
          const nextLvl = level + 1;
          const nextSpec = MERGE_ITEMS[nextLvl - 1];
          const clampedX = Math.max(
            nextSpec.radius + 4,
            Math.min(BOARD_WIDTH - nextSpec.radius - 4, midX)
          );
          const clampedY = Math.min(
            BOARD_HEIGHT - nextSpec.radius - 2,
            midY
          );

          const mergedOrb = Matter.Bodies.circle(
            clampedX,
            clampedY,
            nextSpec.radius,
            {
              restitution: 0.22,
              friction: 0.16,
              frictionAir: 0.008,
              density: 0.002,
              label: `orb-${nextLvl}`,
            }
          );

          const now = performance.now();
          orbMetaRef.current.set(mergedOrb.id, {
            level: nextLvl,
            createdAt: now,
            spawnAnimStart: now,
          });
          Matter.Composite.add(engine.world, mergedOrb);

          addScore(nextSpec.mergeScore);
          spawnBurst(clampedX, clampedY, nextSpec.bgDark, 12);
          floatingTextsRef.current.push({
            x: clampedX,
            y: clampedY - nextSpec.radius * 0.4,
            text: `+${nextSpec.mergeScore}`,
            color: nextSpec.borderColor,
            life: 0,
            maxLife: 34,
          });

          if (nextLvl > highestLevelRef.current) {
            highestLevelRef.current = nextLvl;
            setHighestLevel(nextLvl);
          }
        } else {
          // 11단계 슈퍼 브레인 2개 합체 시 대폭발 보너스 점수!
          const megaBonus = 500;
          addScore(megaBonus);
          spawnBurst(midX, midY, '#f59e0b', 22);
          floatingTextsRef.current.push({
            x: midX,
            y: midY,
            text: `슈퍼 합체 +${megaBonus}!`,
            color: '#b45309',
            life: 0,
            maxLife: 45,
          });
        }
      }
    });

    return engine;
  }, [addScore, spawnBurst]);

  // 최고 기록 로드 및 물리 루프 시작
  useEffect(() => {
    const loadTimer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
        if (saved) {
          const parsed = Number(saved);
          if (!Number.isNaN(parsed) && parsed > 0) {
            bestScoreRef.current = parsed;
            setBestScore(parsed);
          }
        }
      } catch {
        // ignore
      }
      initEngine();
    }, 0);

    let rafId = 0;
    let lastTime = performance.now();

    const renderLoop = (now: number) => {
      const dt = Math.min(32, Math.max(8, now - lastTime));
      lastTime = now;

      const engine = engineRef.current;
      const canvas = canvasRef.current;

      if (engine && canvas) {
        if (statusRef.current === 'playing') {
          Matter.Engine.update(engine, 1000 / 60);

          // 데드라인 초과 체크
          let anyOverDeadline = false;
          const bodies = Matter.Composite.allBodies(engine.world);
          for (const body of bodies) {
            if (body.isStatic) continue;
            const meta = orbMetaRef.current.get(body.id);
            if (!meta) continue;
            if (now - meta.createdAt < GRACE_PERIOD_MS) continue;
            const item = MERGE_ITEMS[meta.level - 1];
            if (body.position.y - item.radius < DEADLINE_Y) {
              anyOverDeadline = true;
              break;
            }
          }

          if (anyOverDeadline) {
            dangerMsRef.current += dt;
            const ratio = Math.min(1, dangerMsRef.current / GAMEOVER_DANGER_MS);
            setDangerRatio(ratio);
            if (dangerMsRef.current >= GAMEOVER_DANGER_MS) {
              statusRef.current = 'gameover';
              setStatus('gameover');
            }
          } else if (dangerMsRef.current > 0) {
            dangerMsRef.current = Math.max(0, dangerMsRef.current - dt * 2.5);
            setDangerRatio(Math.min(1, dangerMsRef.current / GAMEOVER_DANGER_MS));
          }
        }

        // 캔버스 그리기
        const dpr = window.devicePixelRatio || 1;
        const targetW = Math.round(BOARD_WIDTH * dpr);
        const targetH = Math.round(BOARD_HEIGHT * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          // 배경
          const bgGrad = ctx.createLinearGradient(0, 0, 0, BOARD_HEIGHT);
          bgGrad.addColorStop(0, '#f8fafc');
          bgGrad.addColorStop(1, '#eef2ff');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

          // 데드라인 상단 위험 영역 배경
          if (dangerMsRef.current > 250) {
            const pulse = 0.08 + 0.1 * Math.sin(now * 0.015);
            ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
            ctx.fillRect(0, 0, BOARD_WIDTH, DEADLINE_Y);
          }

          // 상단 데드라인 점선
          ctx.save();
          ctx.setLineDash([6, 5]);
          ctx.lineWidth = dangerMsRef.current > 250 ? 2 : 1.5;
          ctx.strokeStyle =
            dangerMsRef.current > 250
              ? 'rgba(225, 29, 72, 0.85)'
              : 'rgba(148, 163, 184, 0.65)';
          ctx.beginPath();
          ctx.moveTo(10, DEADLINE_Y);
          ctx.lineTo(BOARD_WIDTH - 10, DEADLINE_Y);
          ctx.stroke();
          ctx.restore();

          // 데드라인 우측 라벨
          ctx.font = '700 10px "Noto Sans KR", sans-serif';
          ctx.fillStyle =
            dangerMsRef.current > 250
              ? 'rgba(225, 29, 72, 0.9)'
              : 'rgba(148, 163, 184, 0.85)';
          ctx.textAlign = 'right';
          ctx.fillText(
            dangerMsRef.current > 250 ? '위험! 선 아래로 내리세요' : '데드라인',
            BOARD_WIDTH - 12,
            DEADLINE_Y - 6
          );

          // 조준 가이드라인 & 대기 중인 아이템
          if (statusRef.current === 'playing' && canDropRef.current) {
            const curItem = MERGE_ITEMS[currentLevelRef.current - 1];
            const aimX = clampAimX(aimXRef.current, curItem.radius);

            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = 'rgba(99, 102, 241, 0.35)';
            ctx.beginPath();
            ctx.moveTo(aimX, SPAWN_Y + curItem.radius);
            ctx.lineTo(aimX, BOARD_HEIGHT - 6);
            ctx.stroke();
            ctx.restore();

            drawMergeOrb(ctx, curItem, aimX, SPAWN_Y, 0, 1, 0.95);
          }

          // 물리 바디 렌더링
          const bodies = Matter.Composite.allBodies(engine.world);
          for (const body of bodies) {
            if (body.isStatic) continue;
            const meta = orbMetaRef.current.get(body.id);
            if (!meta) continue;
            const item = MERGE_ITEMS[meta.level - 1];

            let scale = 1;
            const elapsed = now - meta.spawnAnimStart;
            if (elapsed < 160) {
              scale = 0.72 + 0.28 * (elapsed / 160);
            }
            drawMergeOrb(ctx, item, body.position.x, body.position.y, body.angle, scale);
          }

          // 파티클 업데이트 및 렌더링
          particlesRef.current = particlesRef.current.filter((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            p.life += 1;
            const alpha = Math.max(0, 1 - p.life / p.maxLife);
            if (alpha <= 0) return false;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * alpha, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return true;
          });

          // 떠오르는 점수 텍스트
          floatingTextsRef.current = floatingTextsRef.current.filter((ft) => {
            ft.y -= 0.9;
            ft.life += 1;
            const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
            if (alpha <= 0) return false;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.font = '900 14px "Noto Sans KR", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
            return true;
          });

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      clearTimeout(loadTimer);
      cancelAnimationFrame(rafId);
      if (dropTimerRef.current) clearTimeout(dropTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (engineRef.current) {
        Matter.Engine.clear(engineRef.current);
        engineRef.current = null;
      }
    };
  }, [initEngine]);

  const updateAimFromClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const logicalX = ((clientX - rect.left) / rect.width) * BOARD_WIDTH;
    const curItem = MERGE_ITEMS[currentLevelRef.current - 1];
    aimXRef.current = clampAimX(logicalX, curItem.radius);
  };

  const dropCurrentOrb = () => {
    const engine = engineRef.current;
    if (!engine || statusRef.current !== 'playing' || !canDropRef.current) return;

    const lvl = currentLevelRef.current;
    const item = MERGE_ITEMS[lvl - 1];
    const dropX = clampAimX(aimXRef.current, item.radius);

    const orb = Matter.Bodies.circle(dropX, SPAWN_Y, item.radius, {
      restitution: 0.22,
      friction: 0.16,
      frictionAir: 0.008,
      density: 0.002,
      label: `orb-${lvl}`,
    });

    const now = performance.now();
    orbMetaRef.current.set(orb.id, {
      level: lvl,
      createdAt: now,
      spawnAnimStart: now,
    });
    Matter.Composite.add(engine.world, orb);

    if (lvl > highestLevelRef.current) {
      highestLevelRef.current = lvl;
      setHighestLevel(lvl);
    }

    canDropRef.current = false;
    const upcoming = nextLevelRef.current;
    const future = pickRandomSpawnLevel();
    currentLevelRef.current = upcoming;
    nextLevelRef.current = future;
    setNextLevel(future);

    if (dropTimerRef.current) clearTimeout(dropTimerRef.current);
    dropTimerRef.current = setTimeout(() => {
      canDropRef.current = true;
    }, DROP_COOLDOWN_MS);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (statusRef.current !== 'playing') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateAimFromClientX(e.clientX);
    if (e.pointerType !== 'mouse') {
      isTouchDraggingRef.current = true;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (statusRef.current !== 'playing') return;
    if (e.pointerType === 'mouse' || isTouchDraggingRef.current) {
      updateAimFromClientX(e.clientX);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (statusRef.current !== 'playing') return;
    updateAimFromClientX(e.clientX);
    isTouchDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dropCurrentOrb();
  };

  const handlePointerCancel = () => {
    isTouchDraggingRef.current = false;
  };

  const handleRestart = () => {
    if (engineRef.current) {
      Matter.Engine.clear(engineRef.current);
      engineRef.current = null;
    }
    initEngine();
  };

  const handleCopyShare = async () => {
    const highestItem = MERGE_ITEMS[highestLevel - 1] ?? MERGE_ITEMS[0];
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = `브레인 머지 ${score}점 달성 🧠 최고 도달 단계: ${highestLevel}단계 '${highestItem.name}'! 너는 슈퍼 브레인까지 갈 수 있어? 👉 ${url}`;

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
    setCopied(true);
    showToast('점수 공유 문구가 복사되었어요!');
    setTimeout(() => setCopied(false), 2400);
  };

  const nextItemSpec: MergeItemSpec = MERGE_ITEMS[nextLevel - 1] ?? MERGE_ITEMS[0];
  const highestItemSpec: MergeItemSpec =
    MERGE_ITEMS[highestLevel - 1] ?? MERGE_ITEMS[0];

  return (
    <div className="max-w-[420px] mx-auto select-none pb-4">
      {/* 1. 상단 HUD: 현재 점수 · 최고 기록 · 다음 아이템 · 재시작 */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-slate-100 rounded-2xl px-3 py-2 text-center">
          <div className="text-[10px] font-bold text-slate-400">현재 점수</div>
          <div className="text-lg sm:text-xl font-black text-slate-800 tabular-nums leading-tight">
            {score.toLocaleString()}
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200/80 rounded-2xl px-3 py-2 text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-amber-700">
            <Trophy className="w-3 h-3" />
            최고 기록
          </div>
          <div className="text-lg sm:text-xl font-black text-amber-900 tabular-nums leading-tight">
            {bestScore.toLocaleString()}
          </div>
        </div>

        <div className="bg-indigo-50 border border-indigo-200/80 rounded-2xl px-2.5 py-2 flex flex-col items-center justify-center">
          <div className="text-[10px] font-bold text-indigo-600 mb-0.5">
            다음 아이템
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center border shadow-2xs shrink-0"
              style={{
                backgroundColor: nextItemSpec.bgLight,
                borderColor: nextItemSpec.borderColor,
                color: nextItemSpec.accentColor,
              }}
            >
              <StageIcon iconKey={nextItemSpec.iconKey} className="w-3.5 h-3.5" />
            </span>
            <span className="text-[11px] font-extrabold text-slate-800 truncate">
              {nextItemSpec.shortLabel}
            </span>
          </div>
        </div>
      </div>

      {/* 안내 & 데드라인 경고바 / 다시 시작 버튼 */}
      <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500">
          {dangerRatio > 0.15 ? (
            <span className="inline-flex items-center gap-1 text-rose-600 font-extrabold animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              데드라인 초과 주의! ({Math.round(dangerRatio * 100)}%)
            </span>
          ) : (
            <span>드래그·이동 후 놓아서 같은 단계를 합쳐보세요!</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          초기화
        </button>
      </div>

      {/* 2. 물리 엔진 캔버스 컨테이너 (모바일 터치 스크롤 완전 방지) */}
      <div className="relative w-full max-w-[380px] mx-auto rounded-2xl border-2 border-slate-300 bg-slate-50 shadow-inner overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="block w-full aspect-[360/500] cursor-crosshair touch-none overscroll-contain"
          style={{ touchAction: 'none' }}
        />

        {/* 3. 게임 오버 모달 */}
        {status === 'gameover' && (
          <div className="absolute inset-0 z-20 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in-up">
            <div className="w-full max-w-[310px] bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 text-center animate-scale-in">
              <div
                className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center border-2 shadow-md"
                style={{
                  backgroundColor: highestItemSpec.bgLight,
                  borderColor: highestItemSpec.borderColor,
                  color: highestItemSpec.accentColor,
                }}
              >
                <StageIcon iconKey={highestItemSpec.iconKey} className="w-8 h-8" />
              </div>

              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold mb-2">
                최고 도달: {highestLevel}단계 · {highestItemSpec.name}
              </div>

              <h3 className="text-2xl font-black text-slate-900 mb-1 tabular-nums">
                {score.toLocaleString()}점
              </h3>

              {isNewBest ? (
                <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold mb-4">
                  <Trophy className="w-3.5 h-3.5" />
                  최고 기록 경신!
                </div>
              ) : (
                <p className="text-xs text-slate-500 mb-4">
                  최고 기록: {bestScore.toLocaleString()}점
                </p>
              )}

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-indigo-200 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  {copied ? '복사 완료!' : '점수 공유 텍스트 복사하기'}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  다시 하기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. 11단계 진화 도감 (하단 여백 확보) */}
      <div className="mt-4 mb-2 bg-slate-50 rounded-2xl border border-slate-200/80 p-3">
        <div className="text-[11px] font-extrabold text-slate-500 text-center mb-2">
          11단계 두뇌 진화 순서
        </div>
        <div className="flex items-center justify-center flex-wrap gap-1.5">
          {MERGE_ITEMS.map((item) => {
            const reached = item.level <= highestLevel;
            return (
              <div
                key={item.level}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border transition-opacity ${
                  reached ? 'opacity-100' : 'opacity-55'
                }`}
                style={{
                  backgroundColor: item.bgLight,
                  borderColor: item.borderColor,
                  color: item.accentColor,
                }}
                title={`${item.level}단계: ${item.name}`}
              >
                <StageIcon iconKey={item.iconKey} className="w-3 h-3 shrink-0" />
                <span>
                  {item.level}.{item.shortLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 토스트 알림 */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 animate-toast pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur-sm text-white px-5 py-2.5 rounded-full shadow-lg text-xs sm:text-sm font-bold whitespace-nowrap">
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}
