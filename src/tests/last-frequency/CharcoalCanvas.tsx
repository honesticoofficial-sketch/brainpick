'use client';

import { useEffect, useRef } from 'react';
import type {
  BodyType,
  CharacterAnimState,
  CharacterMember,
  ScavengeEnemy,
  ScavengeNode,
  ScavengeSession,
  ShelterFacilities,
} from './types';
import {
  SCAVENGE_LOCATIONS,
  SHELTER_LIST,
  type HotspotDef,
} from './gameData';

interface CharcoalCanvasProps {
  mode: 'shelter' | 'scavenge';
  shelterId: string;
  facilities?: ShelterFacilities;
  members?: CharacterMember[];
  scavenge?: ScavengeSession | null;
  activeHotspotId?: string | null;
  onMovePlayer: (nextFloor: number, nextX: number, facing: 1 | -1, moving: boolean, climbing: boolean) => void;
  onInteractHotspot?: (hotspot: HotspotDef) => void;
  onInteractNode?: (node: ScavengeNode) => void;
  onInteractEnemy?: (enemy: ScavengeEnemy) => void;
  onExitScavenge?: () => void;
}

interface JointPose {
  crouch: number; // 0~1
  torsoLean: number; // rad
  hipShiftY: number;
  armLUpper: number;
  armLLower: number;
  armRUpper: number;
  armRLower: number;
  legLUpper: number;
  legLLower: number;
  legRUpper: number;
  legRLower: number;
}

function getCharacterPose(anim: CharacterAnimState, t: number, facing: 1 | -1): JointPose {
  if (anim === 'walk') {
    const phase = t * 8.5;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    return {
      crouch: 0,
      torsoLean: 0.08 * facing,
      hipShiftY: Math.abs(c) * 2.2,
      armLUpper: s * 0.55,
      armLLower: s * 0.55 - 0.35 * facing,
      armRUpper: -s * 0.55,
      armRLower: -s * 0.55 - 0.35 * facing,
      legLUpper: -s * 0.55,
      legLLower: -s * 0.55 + (s > 0 ? 0.45 * facing : 0.08 * facing),
      legRUpper: s * 0.55,
      legRLower: s * 0.55 + (s < 0 ? 0.45 * facing : 0.08 * facing),
    };
  }
  if (anim === 'climb') {
    const phase = t * 7;
    const s = Math.sin(phase);
    return {
      crouch: 0.12,
      torsoLean: 0.16 * facing,
      hipShiftY: Math.abs(s) * 2.5,
      armLUpper: -0.7 + s * 0.4,
      armLLower: -1.1 + s * 0.3,
      armRUpper: -0.7 - s * 0.4,
      armRLower: -1.1 - s * 0.3,
      legLUpper: s * 0.65,
      legLLower: s * 0.25 + 0.55 * facing,
      legRUpper: -s * 0.65,
      legRLower: -s * 0.25 + 0.55 * facing,
    };
  }
  if (anim === 'sit_fire') {
    const breathe = Math.sin(t * 2.1) * 0.04;
    return {
      crouch: 0.65,
      torsoLean: 0.22 * facing,
      hipShiftY: 16,
      armLUpper: -0.95 * facing + breathe,
      armLLower: -1.35 * facing,
      armRUpper: -0.82 * facing - breathe,
      armRLower: -1.25 * facing,
      legLUpper: -1.15 * facing,
      legLLower: 0.65 * facing,
      legRUpper: -0.95 * facing,
      legRLower: 0.78 * facing,
    };
  }
  if (anim === 'work') {
    const swing = Math.sin(t * 9) * 0.45;
    return {
      crouch: 0.15,
      torsoLean: 0.18 * facing,
      hipShiftY: 3,
      armLUpper: -0.5 * facing,
      armLLower: -1.1 * facing,
      armRUpper: (-0.8 + swing) * facing,
      armRLower: (-1.45 + swing * 1.2) * facing,
      legLUpper: 0.15,
      legLLower: 0.15,
      legRUpper: -0.18,
      legRLower: -0.1,
    };
  }
  if (anim === 'sneak') {
    const phase = t * 5.2;
    const s = Math.sin(phase);
    return {
      crouch: 0.28,
      torsoLean: 0.26 * facing,
      hipShiftY: 7 + Math.abs(s) * 1.5,
      armLUpper: -0.7 * facing,
      armLLower: -1.2 * facing,
      armRUpper: s * 0.3,
      armRLower: -0.4 * facing,
      legLUpper: -s * 0.42,
      legLLower: 0.35 * facing,
      legRUpper: s * 0.42,
      legRLower: 0.35 * facing,
    };
  }
  const idleBreathe = Math.sin(t * 1.8) * 0.03;
  return {
    crouch: 0,
    torsoLean: 0.02 * facing,
    hipShiftY: 0,
    armLUpper: 0.08 + idleBreathe,
    armLLower: 0.12,
    armRUpper: -0.08 - idleBreathe,
    armRLower: -0.12,
    legLUpper: 0.05,
    legLLower: 0.05,
    legRUpper: -0.05,
    legRLower: -0.05,
  };
}

/**
 * 7~7.5등신 실사 비율 2D 실루엣 관절 렌더링 + 광원 림 라이트
 */
function drawRealisticSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  bodyType: BodyType,
  facing: 1 | -1,
  anim: CharacterAnimState,
  t: number,
  rimIntensity: number, // 0~1
  rimSide: 1 | -1, // 광원 방향
  rimColor = '#ff9d42',
  isEnemyKind?: 'raider' | 'survivor' | 'mutant'
) {
  ctx.save();

  // 중상 입은 엄마: 매트리스 위 누워 붕대 감은 모습
  if (bodyType === 'injured_female') {
    // 매트리스 & 베개
    ctx.fillStyle = '#1f232b';
    ctx.fillRect(x - 32, groundY - 9, 64, 9);
    ctx.strokeStyle = '#3b404d';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 32, groundY - 9, 64, 9);
    ctx.fillStyle = '#2b303a';
    ctx.fillRect(x - 30, groundY - 14, 14, 6);

    // 누운 성인 여성 실루엣 + 담요
    ctx.fillStyle = '#15181e';
    ctx.beginPath();
    ctx.arc(x - 21, groundY - 15, 4.6, 0, Math.PI * 2); // 머리 (7.5등신 비율)
    ctx.fill();

    // 담요 덮인 몸통 & 무릎 굴곡
    ctx.fillStyle = '#1b1f27';
    ctx.beginPath();
    ctx.moveTo(x - 16, groundY - 14);
    ctx.quadraticCurveTo(x - 4, groundY - 19, x + 12, groundY - 16);
    ctx.lineTo(x + 28, groundY - 11);
    ctx.lineTo(x + 28, groundY - 8);
    ctx.lineTo(x - 16, groundY - 8);
    ctx.closePath();
    ctx.fill();

    // 붕대 표시 (이마 & 팔)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x - 24.5, groundY - 18.5, 7, 2.2);
    ctx.fillRect(x - 12, groundY - 14, 5, 2.5);

    if (rimIntensity > 0.08) {
      ctx.strokeStyle = rimColor;
      ctx.globalAlpha = Math.min(0.85, rimIntensity * 0.9);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x - 21, groundY - 15, 4.8, -Math.PI * 0.9, -Math.PI * 0.1);
      ctx.moveTo(x - 15, groundY - 15);
      ctx.quadraticCurveTo(x - 2, groundY - 19, x + 26, groundY - 11.5);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 체형별 7~7.5등신 비율 치수
  let totalH = 72;
  let headR = 4.8; // 72 / 9.6 ≈ 7.5등신
  let torsoLen = 23;
  let thighLen = 17;
  let shinLen = 17;
  let upperArmLen = 13;
  let forearmLen = 12;
  let shoulderW = 5.5;
  let limbW = 3.6;

  if (bodyType === 'adult_male') {
    totalH = 75;
    headR = 4.9;
    torsoLen = 24;
    thighLen = 18;
    shinLen = 18;
    upperArmLen = 14;
    forearmLen = 13;
    shoulderW = 7.0;
    limbW = 4.2;
  } else if (bodyType === 'adult_female') {
    totalH = 69;
    headR = 4.5;
    torsoLen = 22;
    thighLen = 16.5;
    shinLen = 16.5;
    upperArmLen = 12.5;
    forearmLen = 11.5;
    shoulderW = 5.0;
    limbW = 3.3;
  } else if (bodyType === 'teen_male') {
    totalH = 63;
    headR = 4.3;
    torsoLen = 20;
    thighLen = 15;
    shinLen = 15;
    upperArmLen = 11.5;
    forearmLen = 10.5;
    shoulderW = 4.5;
    limbW = 3.0;
  } else if (bodyType === 'child_female') {
    totalH = 42;
    headR = 3.7;
    torsoLen = 13;
    thighLen = 9.5;
    shinLen = 9.5;
    upperArmLen = 7.5;
    forearmLen = 7.0;
    shoulderW = 3.4;
    limbW = 2.4;
  }

  if (isEnemyKind === 'mutant') {
    // 기괴하게 구부정하고 긴 팔을 가진 방사능 변이체 실루엣
    totalH = 74;
    upperArmLen = 18;
    forearmLen = 17;
    shoulderW = 7.8;
  }

  const pose = getCharacterPose(anim, t, facing);
  const hipY = groundY - (thighLen + shinLen) + pose.hipShiftY;
  const shoulderX = x + Math.sin(pose.torsoLean) * torsoLen;
  const shoulderY = hipY - Math.cos(pose.torsoLean) * torsoLen;
  const headX = shoulderX + Math.sin(pose.torsoLean) * (headR + 3.2);
  const headY = shoulderY - Math.cos(pose.torsoLean) * (headR + 3.2);

  const baseFill =
    isEnemyKind === 'mutant'
      ? '#1a1f1a'
      : isEnemyKind === 'raider'
      ? '#1a1517'
      : '#12141a';
  const contourStroke =
    isEnemyKind === 'mutant'
      ? '#4d7c0f'
      : isEnemyKind === 'raider'
      ? '#7f1d1d'
      : '#374151';

  const drawLimb = (
    sx: number,
    sy: number,
    len1: number,
    ang1: number,
    len2: number,
    ang2: number,
    width: number,
    isRim: boolean
  ) => {
    const jx = sx + Math.sin(ang1) * len1;
    const jy = sy + Math.cos(ang1) * len1;
    const ex = jx + Math.sin(ang2) * len2;
    const ey = jy + Math.cos(ang2) * len2;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (isRim) {
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx + rimSide * 1.2, sy);
      ctx.lineTo(jx + rimSide * 1.2, jy);
      ctx.lineTo(ex + rimSide * 1.2, ey);
      ctx.stroke();
    } else {
      ctx.strokeStyle = baseFill;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(jx, jy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = contourStroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    return { jx, jy, ex, ey };
  };

  // 뒷팔 & 뒷다리
  drawLimb(shoulderX - facing * 1.5, shoulderY + 2, upperArmLen, pose.armLUpper, forearmLen, pose.armLLower, limbW * 0.88, false);
  drawLimb(x - facing * 1.5, hipY, thighLen, pose.legLUpper, shinLen, pose.legLLower, limbW, false);

  // 몸통 (체형 구분)
  ctx.fillStyle = baseFill;
  ctx.strokeStyle = contourStroke;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(shoulderX - shoulderW, shoulderY);
  ctx.lineTo(shoulderX + shoulderW, shoulderY);
  ctx.lineTo(x + shoulderW * 0.72, hipY + 2);
  ctx.lineTo(x - shoulderW * 0.72, hipY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 앞다리 & 앞팔
  drawLimb(x + facing * 1.5, hipY, thighLen, pose.legRUpper, shinLen, pose.legRLower, limbW, false);
  const armEnd = drawLimb(
    shoulderX + facing * 1.5,
    shoulderY + 2,
    upperArmLen,
    pose.armRUpper,
    forearmLen,
    pose.armRLower,
    limbW * 0.9,
    false
  );

  // 머리 (7~7.5등신 비율)
  ctx.fillStyle = baseFill;
  ctx.beginPath();
  ctx.arc(headX, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = contourStroke;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // 캐릭터/적 고유 디테일
  if (bodyType === 'child_female') {
    // 어린아이 단발 리본 실루엣
    ctx.fillStyle = '#334155';
    ctx.fillRect(headX - facing * 3, headY - headR, 3, 2);
  } else if (isEnemyKind === 'mutant') {
    // 변이체 미세한 녹색 방사능 안광
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.arc(headX + facing * 2.4, headY - 0.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (isEnemyKind === 'raider') {
    // 약탈자 방망이/파이프 실루엣
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(armEnd.ex, armEnd.ey);
    ctx.lineTo(armEnd.ex + facing * 12, armEnd.ey - 8);
    ctx.stroke();
  }

  // 모닥불/전등/창문 빛 반사 림 라이트 (Rim Light)
  if (rimIntensity > 0.08) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.92, rimIntensity);
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.5;

    // 머리 윤곽선 빛 반사
    ctx.beginPath();
    const startAng = rimSide > 0 ? -Math.PI * 0.45 : Math.PI * 0.55;
    const endAng = rimSide > 0 ? Math.PI * 0.45 : Math.PI * 1.45;
    ctx.arc(headX, headY, headR + 0.5, startAng, endAng);
    ctx.stroke();

    // 어깨~몸통 림 라이트
    ctx.beginPath();
    ctx.moveTo(shoulderX + rimSide * shoulderW, shoulderY);
    ctx.lineTo(x + rimSide * shoulderW * 0.72, hipY + 1);
    ctx.stroke();

    drawLimb(x + facing * 1.5, hipY, thighLen, pose.legRUpper, shinLen, pose.legRLower, limbW, true);
    drawLimb(shoulderX + facing * 1.5, shoulderY + 2, upperArmLen, pose.armRUpper, forearmLen, pose.armRLower, limbW * 0.9, true);
    ctx.restore();
  }

  void totalH;
  ctx.restore();
}

export default function CharcoalCanvas({
  mode,
  shelterId,
  facilities,
  members = [],
  scavenge,
  activeHotspotId,
  onMovePlayer,
  onInteractHotspot,
  onInteractNode,
  onInteractEnemy,
  onExitScavenge,
}: CharcoalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const stateRef = useRef({
    mode,
    shelterId,
    facilities,
    members,
    scavenge,
    activeHotspotId,
    onMovePlayer,
    onInteractHotspot,
    onInteractNode,
    onInteractEnemy,
    onExitScavenge,
  });

  useEffect(() => {
    stateRef.current = {
      mode,
      shelterId,
      facilities,
      members,
      scavenge,
      activeHotspotId,
      onMovePlayer,
      onInteractHotspot,
      onInteractNode,
      onInteractEnemy,
      onExitScavenge,
    };
  });

  // 키보드 연속 이동 루프 + 렌더링 루프
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let stairCooldown = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'e', ' '].includes(k)) {
        // 입력 필드가 아닐 때만 스크롤 방지
        if (document.activeElement?.tagName !== 'INPUT') {
          if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
            e.preventDefault();
          }
        }
        keysRef.current.add(k);
      }

      if (k === 'e' || k === ' ') {
        const s = stateRef.current;
        if (s.mode === 'shelter') {
          const shelter = SHELTER_LIST.find((sh) => sh.id === s.shelterId) || SHELTER_LIST[0];
          const main = s.members.find((m) => m.isMainControl);
          if (!main) return;
          const nearest = shelter.hotspots.find(
            (h) => h.floor === main.floor && Math.abs(h.x - main.x) < 0.09
          );
          if (nearest && s.onInteractHotspot) s.onInteractHotspot(nearest);
        } else if (s.mode === 'scavenge' && s.scavenge) {
          const sc = s.scavenge;
          if (sc.playerFloor === 0 && sc.playerX < 0.14 && s.onExitScavenge) {
            s.onExitScavenge();
            return;
          }
          const nearEnemy = sc.enemies.find(
            (en) => !en.resolved && en.floor === sc.playerFloor && Math.abs(en.x - sc.playerX) < 0.09
          );
          if (nearEnemy && s.onInteractEnemy) {
            s.onInteractEnemy(nearEnemy);
            return;
          }
          const nearNode = sc.nodes.find(
            (nd) => !nd.searched && nd.floor === sc.playerFloor && Math.abs(nd.x - sc.playerX) < 0.09
          );
          if (nearNode && s.onInteractNode) {
            s.onInteractNode(nearNode);
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
      const keys = keysRef.current;
      const stillMoving =
        keys.has('a') || keys.has('d') || keys.has('arrowleft') || keys.has('arrowright') ||
        keys.has('w') || keys.has('s') || keys.has('arrowup') || keys.has('arrowdown');
      if (!stillMoving) {
        const s = stateRef.current;
        if (s.mode === 'shelter') {
          const main = s.members.find((m) => m.isMainControl);
          if (main && (main.animState === 'walk' || main.animState === 'climb')) {
            s.onMovePlayer(main.floor, main.x, main.facing, false, false);
          }
        } else if (s.mode === 'scavenge' && s.scavenge) {
          const sc = s.scavenge;
          if (sc.playerAnim === 'sneak' || sc.playerAnim === 'climb') {
            s.onMovePlayer(sc.playerFloor, sc.playerX, sc.playerFacing, false, false);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      stairCooldown = Math.max(0, stairCooldown - dt);

      const s = stateRef.current;
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const W = canvas.width;
      const H = canvas.height;
      const t = now / 1000;

      // 1) 이동 입력 처리
      const keys = keysRef.current;
      const moveLeft = keys.has('a') || keys.has('arrowleft');
      const moveRight = keys.has('d') || keys.has('arrowright');
      const moveUp = keys.has('w') || keys.has('arrowup');
      const moveDown = keys.has('s') || keys.has('arrowdown');

      const building =
        s.mode === 'shelter'
          ? SHELTER_LIST.find((sh) => sh.id === s.shelterId) || SHELTER_LIST[0]
          : SCAVENGE_LOCATIONS.find((l) => l.id === s.scavenge?.locationId) || SCAVENGE_LOCATIONS[0];

      const floorsCount = building.floors;
      const stairXList = building.stairX;

      if (s.mode === 'shelter') {
        const main = s.members.find((m) => m.isMainControl);
        if (main && (moveLeft || moveRight || moveUp || moveDown)) {
          let nextX = main.x;
          let nextFloor = main.floor;
          let facing = main.facing;
          let moving = false;
          let climbing = false;

          if (moveLeft) {
            nextX = Math.max(0.08, main.x - dt * 0.34);
            facing = -1;
            moving = true;
          } else if (moveRight) {
            nextX = Math.min(0.92, main.x + dt * 0.34);
            facing = 1;
            moving = true;
          }

          if (stairCooldown <= 0 && (moveUp || moveDown)) {
            if (moveUp && main.floor < floorsCount - 1) {
              const sx = stairXList[main.floor] ?? 0.5;
              if (Math.abs(main.x - sx) < 0.14) {
                nextFloor = main.floor + 1;
                nextX = sx;
                climbing = true;
                stairCooldown = 0.36;
              }
            } else if (moveDown && main.floor > 0) {
              const sx = stairXList[main.floor - 1] ?? 0.5;
              if (Math.abs(main.x - sx) < 0.14) {
                nextFloor = main.floor - 1;
                nextX = sx;
                climbing = true;
                stairCooldown = 0.36;
              }
            }
          }
          if (moving || climbing) {
            s.onMovePlayer(nextFloor, nextX, facing, moving, climbing);
          }
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        if (moveLeft || moveRight || moveUp || moveDown) {
          let nextX = sc.playerX;
          let nextFloor = sc.playerFloor;
          let facing = sc.playerFacing;
          let moving = false;
          let climbing = false;

          if (moveLeft) {
            nextX = Math.max(0.06, sc.playerX - dt * 0.36);
            facing = -1;
            moving = true;
          } else if (moveRight) {
            nextX = Math.min(0.94, sc.playerX + dt * 0.36);
            facing = 1;
            moving = true;
          }

          if (stairCooldown <= 0 && (moveUp || moveDown)) {
            if (moveUp && sc.playerFloor < floorsCount - 1) {
              const sx = stairXList[sc.playerFloor] ?? 0.5;
              if (Math.abs(sc.playerX - sx) < 0.14) {
                nextFloor = sc.playerFloor + 1;
                nextX = sx;
                climbing = true;
                stairCooldown = 0.36;
              }
            } else if (moveDown && sc.playerFloor > 0) {
              const sx = stairXList[sc.playerFloor - 1] ?? 0.5;
              if (Math.abs(sc.playerX - sx) < 0.14) {
                nextFloor = sc.playerFloor - 1;
                nextX = sx;
                climbing = true;
                stairCooldown = 0.36;
              }
            }
          }
          if (moving || climbing) {
            s.onMovePlayer(nextFloor, nextX, facing, moving, climbing);
          }
        }
      }

      // 2) 배경 목탄 하늘 & 폐허 실루엣
      ctx.fillStyle = '#0b0c0f';
      ctx.fillRect(0, 0, W, H);

      // 거친 목탄 대각선 빗줄기/재 분위기
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 24; i++) {
        const rx = ((i * 73 + t * 40) % (W + 40)) - 20;
        const ry = ((i * 47 + t * 90) % H);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 14);
        ctx.stroke();
      }

      // 건물 단면도 여백
      const padX = 48;
      const padTop = 26;
      const padBottom = 20;
      const bW = W - padX * 2;
      const bH = H - padTop - padBottom;
      const floorH = bH / floorsCount;

      // 층 좌표 helper (floor 0 = 맨 아래층)
      const getFloorBottomY = (f: number) => H - padBottom - f * floorH;

      // 건물 외벽 목탄 블록
      ctx.fillStyle = '#121419';
      ctx.fillRect(padX, padTop, bW, bH);
      ctx.strokeStyle = '#2d323d';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(padX, padTop, bW, bH);

      // 지붕 파손 들보 디테일
      ctx.strokeStyle = '#272b35';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX - 6, padTop);
      ctx.lineTo(padX + bW * 0.35, padTop - 10);
      ctx.lineTo(padX + bW * 0.65, padTop - 4);
      ctx.lineTo(padX + bW + 8, padTop);
      ctx.stroke();

      // 광원 리스트 수집 (따뜻한 주황 #ff9d42)
      interface LightSource {
        x: number;
        y: number;
        radius: number;
        color: string;
        alpha: number;
        floor: number;
      }
      const lights: LightSource[] = [];

      if (s.mode === 'shelter' && s.facilities) {
        const sh = building as (typeof SHELTER_LIST)[number];
        const fireX = padX + sh.campfirePos.x * bW;
        const fireY = getFloorBottomY(sh.campfirePos.floor) - 18;
        if (s.facilities.campfireLit && s.facilities.campfireFuel > 0) {
          const flicker = 1 + Math.sin(t * 11) * 0.05 + Math.cos(t * 17) * 0.04;
          lights.push({
            x: fireX,
            y: fireY,
            radius: 175 * flicker,
            color: '#ff9d42',
            alpha: 0.42,
            floor: sh.campfirePos.floor,
          });
        }
        // 발전기 가동 시 전등 조명
        if (s.facilities.generatorRunning && s.facilities.generatorFuel > 0) {
          for (let f = 0; f < floorsCount; f++) {
            lights.push({
              x: padX + bW * 0.5,
              y: getFloorBottomY(f) - floorH + 16,
              radius: 145,
              color: '#ff9d42',
              alpha: 0.25,
              floor: f,
            });
          }
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        const px = padX + sc.playerX * bW;
        const py = getFloorBottomY(sc.playerFloor) - 38;
        if (sc.flashlightOn) {
          lights.push({
            x: px + sc.playerFacing * 36,
            y: py,
            radius: 155,
            color: '#ff9d42',
            alpha: 0.34,
            floor: sc.playerFloor,
          });
        } else {
          lights.push({
            x: px,
            y: py,
            radius: 58,
            color: '#94a3b8',
            alpha: 0.14,
            floor: sc.playerFloor,
          });
        }
      }

      // 각 층 바닥, 목탄 벽 질감, 계단, 창문 그리기
      for (let f = 0; f < floorsCount; f++) {
        const bottomY = getFloorBottomY(f);
        const topY = bottomY - floorH;

        // 층 내부 어두운 목탄 명암
        ctx.fillStyle = f % 2 === 0 ? '#14161c' : '#171a21';
        ctx.fillRect(padX + 2, topY + 2, bW - 4, floorH - 4);

        // 목탄 수직 해칭/균열 선
        ctx.strokeStyle = 'rgba(255,255,255,0.035)';
        ctx.lineWidth = 1;
        for (let hx = padX + 18; hx < padX + bW - 18; hx += 34) {
          ctx.beginPath();
          ctx.moveTo(hx, topY + 6);
          ctx.lineTo(hx + ((f * 7 + hx) % 5) - 2, bottomY - 6);
          ctx.stroke();
        }

        // 따뜻한 조명 1차 방사 (벽과 바닥에만 먼저 은은하게)
        for (const lt of lights) {
          if (Math.abs(lt.floor - f) <= 1) {
            const g = ctx.createRadialGradient(lt.x, lt.y, 4, lt.x, lt.y, lt.radius);
            g.addColorStop(0, `rgba(255, 157, 66, ${lt.alpha})`);
            g.addColorStop(0.5, `rgba(255, 157, 66, ${lt.alpha * 0.35})`);
            g.addColorStop(1, 'rgba(255, 157, 66, 0)');
            ctx.save();
            ctx.beginPath();
            ctx.rect(padX + 2, topY + 2, bW - 4, floorH - 4);
            ctx.clip();
            ctx.fillStyle = g;
            ctx.fillRect(padX, topY, bW, floorH);
            ctx.restore();
          }
        }

        // 층 슬래브 바닥선
        ctx.fillStyle = '#252933';
        ctx.fillRect(padX, bottomY - 5, bW, 5);

        // 층 라벨
        ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(building.floorLabels[f] || `${f + 1}F`, padX + 8, topY + 15);

        // 우측 창문 (은신처일 때 보수 여부 표시)
        if (s.mode === 'shelter' && s.facilities) {
          const winX = padX + bW - 42;
          const winY = topY + floorH * 0.24;
          const repaired = s.facilities.windowsRepaired[f] ?? false;
          ctx.fillStyle = repaired ? '#2a2018' : '#0f172a';
          ctx.fillRect(winX, winY, 26, floorH * 0.42);
          ctx.strokeStyle = '#3b4252';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(winX, winY, 26, floorH * 0.42);
          if (repaired) {
            // 못 박힌 판자 3줄
            ctx.fillStyle = '#473626';
            ctx.fillRect(winX - 2, winY + 4, 30, 5);
            ctx.fillRect(winX - 2, winY + 14, 30, 5);
            ctx.fillRect(winX - 2, winY + 24, 30, 5);
          } else {
            // 깨진 창문 달빛/외풍 선
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
            ctx.beginPath();
            ctx.moveTo(winX + 4, winY + 4);
            ctx.lineTo(winX + 16, winY + 18);
            ctx.lineTo(winX + 8, winY + 30);
            ctx.stroke();
          }
        }
      }

      // 층간 계단 그리기
      for (let f = 0; f < floorsCount - 1; f++) {
        const sx = padX + (stairXList[f] ?? 0.5) * bW;
        const yBot = getFloorBottomY(f) - 5;
        const yTop = getFloorBottomY(f + 1) - 5;
        ctx.strokeStyle = '#474e5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 16, yBot);
        ctx.lineTo(sx + 16, yTop);
        ctx.stroke();
        // 디딤판
        const steps = 6;
        for (let st = 1; st < steps; st++) {
          const p = st / steps;
          const px = sx - 16 + p * 32;
          const py = yBot + (yTop - yBot) * p;
          ctx.beginPath();
          ctx.moveTo(px - 6, py);
          ctx.lineTo(px + 6, py);
          ctx.stroke();
        }
      }

      // 3) 은신처 가구/오브젝트 또는 수색지 루트 노드 그리기
      if (s.mode === 'shelter' && s.facilities) {
        const sh = building as (typeof SHELTER_LIST)[number];
        const main = s.members.find((m) => m.isMainControl);

        for (const hs of sh.hotspots) {
          const hx = padX + hs.x * bW;
          const hy = getFloorBottomY(hs.floor) - 5;
          const isNear = main && main.floor === hs.floor && Math.abs(main.x - hs.x) < 0.09;
          const isSelected = s.activeHotspotId === hs.id;

          if (hs.actionType === 'campfire') {
            // 장작 더미 & 모닥불 불꽃
            ctx.fillStyle = '#3b281c';
            ctx.fillRect(hx - 14, hy - 5, 28, 5);
            if (s.facilities.campfireLit && s.facilities.campfireFuel > 0) {
              const fh = 14 + Math.sin(t * 14) * 3;
              ctx.fillStyle = '#ff9d42';
              ctx.beginPath();
              ctx.moveTo(hx - 9, hy - 4);
              ctx.quadraticCurveTo(hx, hy - 4 - fh, hx + 9, hy - 4);
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.moveTo(hx - 4, hy - 4);
              ctx.quadraticCurveTo(hx, hy - 4 - fh * 0.6, hx + 4, hy - 4);
              ctx.fill();
            }
          } else if (hs.actionType === 'radio') {
            // 무전 탁자 & 안테나
            ctx.fillStyle = '#282c36';
            ctx.fillRect(hx - 14, hy - 14, 28, 14);
            ctx.fillStyle = '#3f4654';
            ctx.fillRect(hx - 9, hy - 22, 18, 8);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(hx + 6, hy - 22);
            ctx.lineTo(hx + 9, hy - 34);
            ctx.stroke();
            if (s.facilities.radioBattery > 0) {
              ctx.fillStyle = '#ff9d42';
              ctx.fillRect(hx - 6, hy - 19, 4, 2);
            }
          } else if (hs.actionType === 'bed') {
            ctx.fillStyle = s.facilities.bedLevel > 0 ? '#2f3542' : '#222630';
            ctx.fillRect(hx - 22, hy - 10, 44, 10);
            ctx.strokeStyle = '#4b5563';
            ctx.strokeRect(hx - 22, hy - 10, 44, 10);
          } else if (hs.actionType === 'generator') {
            ctx.fillStyle =
              s.facilities.generatorState === 'repaired' ? '#2c3e35' : '#2b2424';
            ctx.fillRect(hx - 14, hy - 18, 28, 18);
            ctx.strokeStyle =
              s.facilities.generatorRunning ? '#ff9d42' : '#4b5563';
            ctx.strokeRect(hx - 14, hy - 18, 28, 18);
          } else if (hs.actionType === 'trap') {
            ctx.fillStyle = '#2b2d36';
            ctx.fillRect(hx - 14, hy - 8, 28, 8);
            if (s.facilities.traps.glass || s.facilities.traps.wire || s.facilities.traps.nailBoard) {
              ctx.strokeStyle = '#f59e0b';
              ctx.beginPath();
              ctx.moveTo(hx - 12, hy - 10);
              ctx.lineTo(hx + 12, hy - 14);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = '#282c36';
            ctx.fillRect(hx - 15, hy - 16, 30, 16);
          }

          // 인터랙션 마커
          if (isNear || isSelected) {
            ctx.fillStyle = 'rgba(255, 157, 66, 0.92)';
            ctx.beginPath();
            ctx.arc(hx, hy - 36, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef3c7';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${hs.label}`, hx, hy - 44);
            ctx.textAlign = 'left';
          }
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;

        // 1층 좌측 탈출구 문
        const exitX = padX + 22;
        const exitY = getFloorBottomY(0) - 5;
        ctx.fillStyle = '#14532d';
        ctx.fillRect(exitX - 12, exitY - 44, 24, 44);
        ctx.strokeStyle = '#34d399';
        ctx.strokeRect(exitX - 12, exitY - 44, 24, 44);
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('탈출구', exitX - 13, exitY - 48);

        // 파밍 노드
        for (const nd of sc.nodes) {
          const nx = padX + nd.x * bW;
          const ny = getFloorBottomY(nd.floor) - 5;
          const isNear =
            !nd.searched && nd.floor === sc.playerFloor && Math.abs(nd.x - sc.playerX) < 0.09;

          ctx.fillStyle = nd.searched ? '#1b1d24' : '#2e3440';
          ctx.fillRect(nx - 14, ny - 18, 28, 18);
          ctx.strokeStyle = nd.searched ? '#2b2f3a' : nd.isClueNode || nd.isMutantLoreNode ? '#f59e0b' : '#64748b';
          ctx.strokeRect(nx - 14, ny - 18, 28, 18);

          if (!nd.searched) {
            ctx.fillStyle = nd.isClueNode || nd.isMutantLoreNode ? '#fbbf24' : '#ff9d42';
            ctx.beginPath();
            ctx.arc(nx, ny - 24, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
          if (isNear) {
            ctx.fillStyle = '#fef3c7';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${nd.label}`, nx, ny - 32);
            ctx.textAlign = 'left';
          }
        }

        // 적/생존자/변이체 실루엣
        for (const en of sc.enemies) {
          if (en.resolved) continue;
          const ex = padX + en.x * bW;
          const ey = getFloorBottomY(en.floor) - 5;
          const distToLight = lights[0] ? Math.hypot(ex - lights[0].x, ey - lights[0].y) : 999;
          const rim = Math.max(0.12, 1 - distToLight / 170);
          const rimSide: 1 | -1 = lights[0] && lights[0].x >= ex ? 1 : -1;

          drawRealisticSilhouette(
            ctx,
            ex,
            ey,
            en.kind === 'mutant' ? 'adult_male' : 'adult_male',
            en.dir,
            'idle',
            t,
            rim,
            rimSide,
            en.kind === 'mutant' ? '#a3e635' : '#f87171',
            en.kind
          );

          const isNear =
            en.floor === sc.playerFloor && Math.abs(en.x - sc.playerX) < 0.095;
          if (isNear) {
            ctx.fillStyle = en.kind === 'survivor' ? '#93c5fd' : '#fca5a5';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${en.name}`, ex, ey - 80);
            ctx.textAlign = 'left';
          }
        }
      }

      // 4) 아군 / 주인공 7~7.5등신 실루엣 렌더링
      if (s.mode === 'shelter') {
        for (const m of s.members) {
          const mx = padX + m.x * bW;
          const my = getFloorBottomY(m.floor) - 5;

          // 가장 가까운 주황빛(#ff9d42) 광원과의 거리 기반 림 라이트
          let bestRim = 0.05;
          let bestSide: 1 | -1 = m.facing;
          for (const lt of lights) {
            const d = Math.hypot(mx - lt.x, my - 35 - lt.y);
            const strength = Math.max(0, 1 - d / lt.radius) * 0.95;
            if (strength > bestRim) {
              bestRim = strength;
              bestSide = lt.x >= mx ? 1 : -1;
            }
          }

          drawRealisticSilhouette(
            ctx,
            mx,
            my,
            m.bodyType,
            m.facing,
            m.animState,
            t,
            bestRim,
            bestSide,
            '#ff9d42'
          );
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        const mainMember = s.members.find((m) => m.id === sc.scavengerId) || s.members[0];
        const px = padX + sc.playerX * bW;
        const py = getFloorBottomY(sc.playerFloor) - 5;

        // 손전등 시야 콘
        if (sc.flashlightOn) {
          ctx.save();
          const grad = ctx.createLinearGradient(px, py - 42, px + sc.playerFacing * 150, py - 42);
          grad.addColorStop(0, 'rgba(255, 157, 66, 0.34)');
          grad.addColorStop(1, 'rgba(255, 157, 66, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(px + sc.playerFacing * 8, py - 44);
          ctx.lineTo(px + sc.playerFacing * 150, py - 76);
          ctx.lineTo(px + sc.playerFacing * 150, py - 10);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        drawRealisticSilhouette(
          ctx,
          px,
          py,
          mainMember?.bodyType || 'adult_male',
          sc.playerFacing,
          sc.playerAnim,
          t,
          sc.flashlightOn ? 0.78 : 0.18,
          sc.playerFacing,
          '#ff9d42'
        );
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const clickY = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const s = stateRef.current;
    const building =
      s.mode === 'shelter'
        ? SHELTER_LIST.find((sh) => sh.id === s.shelterId) || SHELTER_LIST[0]
        : SCAVENGE_LOCATIONS.find((l) => l.id === s.scavenge?.locationId) || SCAVENGE_LOCATIONS[0];

    const padX = 48;
    const padTop = 26;
    const padBottom = 20;
    const bW = canvas.width - padX * 2;
    const bH = canvas.height - padTop - padBottom;
    const floorH = bH / building.floors;

    const normX = Math.max(0.06, Math.min(0.94, (clickX - padX) / bW));
    const clickedFloor = Math.max(
      0,
      Math.min(
        building.floors - 1,
        Math.floor((canvas.height - padBottom - clickY) / floorH)
      )
    );

    if (s.mode === 'shelter') {
      const sh = building as (typeof SHELTER_LIST)[number];
      const main = s.members.find((m) => m.isMainControl);
      const facing: 1 | -1 = main && normX < main.x ? -1 : 1;
      onMovePlayer(clickedFloor, normX, facing, true, main ? main.floor !== clickedFloor : false);

      const hit = sh.hotspots.find(
        (h) => h.floor === clickedFloor && Math.abs(h.x - normX) < 0.08
      );
      if (hit && onInteractHotspot) {
        onInteractHotspot(hit);
      }
    } else if (s.mode === 'scavenge' && s.scavenge) {
      const sc = s.scavenge;
      const facing: 1 | -1 = normX < sc.playerX ? -1 : 1;
      onMovePlayer(clickedFloor, normX, facing, true, sc.playerFloor !== clickedFloor);

      if (clickedFloor === 0 && normX < 0.14 && onExitScavenge) {
        onExitScavenge();
        return;
      }
      const hitEnemy = sc.enemies.find(
        (en) => !en.resolved && en.floor === clickedFloor && Math.abs(en.x - normX) < 0.085
      );
      if (hitEnemy && onInteractEnemy) {
        onInteractEnemy(hitEnemy);
        return;
      }
      const hitNode = sc.nodes.find(
        (nd) => !nd.searched && nd.floor === clickedFloor && Math.abs(nd.x - normX) < 0.085
      );
      if (hitNode && onInteractNode) {
        onInteractNode(hitNode);
      }
    }
  };

  return (
    <canvas
      ref={canvasRef}
      width={720}
      height={380}
      onClick={handleCanvasClick}
      className="w-full h-auto block rounded-xl border border-zinc-800 bg-[#0b0c0f] cursor-pointer touch-none"
    />
  );
}
