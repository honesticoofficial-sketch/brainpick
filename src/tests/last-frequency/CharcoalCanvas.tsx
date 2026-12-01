'use client';

import { useEffect, useRef } from 'react';
import type {
  ActiveWorkState,
  BodyType,
  CharacterAnimState,
  CharacterMember,
  ScavengeEnemy,
  ScavengeNode,
  ScavengeSession,
  ShelterFacilities,
  ShelterFurnitureNode,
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
  activeWork?: ActiveWorkState | null;
  touchCommand?: { seq: number; dx: number; dFloor: number } | null;
  onMovePlayer: (
    nextFloor: number,
    nextX: number,
    facing: 1 | -1,
    moving: boolean,
    climbing: boolean
  ) => void;
  onInteractHotspot?: (hotspot: HotspotDef) => void;
  onInteractFurniture?: (furniture: ShelterFurnitureNode) => void;
  onInteractNode?: (node: ScavengeNode) => void;
  onInteractEnemy?: (enemy: ScavengeEnemy) => void;
  onExitScavenge?: () => void;
}

interface JointPose {
  torsoLean: number;
  hipShiftY: number;
  coatSway: number;
  armLUpper: number;
  armLLower: number;
  armRUpper: number;
  armRLower: number;
  legLUpper: number;
  legLLower: number;
  legRUpper: number;
  legRLower: number;
}

interface ClickTarget {
  floor: number;
  x: number;
  hotspot?: HotspotDef;
  furniture?: ShelterFurnitureNode;
  node?: ScavengeNode;
  enemy?: ScavengeEnemy;
  exit?: boolean;
}

interface StairClimbAnim {
  fromFloor: number;
  toFloor: number;
  stairIdx: number;
  progress: number;
  facing: 1 | -1;
}

/**
 * [2. 절차적 목탄(연필 빗금) 텍스처 엔진]
 * OffscreenCanvas(미지원 환경은 일반 캔버스)로 종이 질감 + 사선 연필 크로스해칭 패턴 생성
 */
function createCharcoalTextureCanvas(): HTMLCanvasElement | OffscreenCanvas | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const tex: HTMLCanvasElement | OffscreenCanvas =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(size, size)
      : Object.assign(document.createElement('canvas'), { width: size, height: size });

  const ctx = tex.getContext('2d') as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);

  // 거친 종이 섬유질 점묘
  let seed = 42197;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const bright = rand() > 0.5;
    ctx.fillStyle = bright
      ? `rgba(215, 222, 232, ${0.03 + rand() * 0.05})`
      : `rgba(0, 0, 0, ${0.08 + rand() * 0.14})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // 1차 사선 연필 빗금 (/)
  ctx.lineWidth = 0.85;
  for (let i = 0; i < 95; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 10 + rand() * 24;
    ctx.strokeStyle =
      rand() > 0.35
        ? `rgba(0, 0, 0, ${0.12 + rand() * 0.18})`
        : `rgba(180, 190, 205, ${0.04 + rand() * 0.06})`;
    ctx.beginPath();
    ctx.moveTo(x - len * 0.4, y + len * 0.4);
    ctx.lineTo(x + len * 0.4, y - len * 0.4);
    ctx.stroke();
  }

  // 2차 교차 사선 빗금 (\)
  for (let i = 0; i < 55; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 8 + rand() * 18;
    ctx.strokeStyle = `rgba(0, 0, 0, ${0.1 + rand() * 0.14})`;
    ctx.beginPath();
    ctx.moveTo(x - len * 0.35, y - len * 0.35);
    ctx.lineTo(x + len * 0.35, y + len * 0.35);
    ctx.stroke();
  }

  return tex;
}

function getCharacterPose(
  anim: CharacterAnimState,
  t: number,
  facing: 1 | -1
): JointPose {
  if (anim === 'walk') {
    // 민첩한 달리기/빠른 걸음 모션
    const phase = t * 9.2;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    return {
      torsoLean: 0.18 * facing,
      hipShiftY: Math.abs(c) * 3.0,
      coatSway: s * 0.18,
      armLUpper: s * 0.56,
      armLLower: s * 0.56 - 0.55 * facing,
      armRUpper: -s * 0.56,
      armRLower: -s * 0.56 - 0.55 * facing,
      legLUpper: -s * 0.58,
      legLLower: -s * 0.58 + (s > 0 ? 0.68 * facing : 0.14 * facing),
      legRUpper: s * 0.58,
      legRLower: s * 0.58 + (s < 0 ? 0.68 * facing : 0.14 * facing),
    };
  }
  if (anim === 'climb') {
    const phase = t * 8.2;
    const s = Math.sin(phase);
    return {
      torsoLean: 0.22 * facing,
      hipShiftY: Math.abs(s) * 2.6,
      coatSway: s * 0.08,
      armLUpper: -0.78 * facing + s * 0.42,
      armLLower: -1.35 * facing + s * 0.3,
      armRUpper: -0.78 * facing - s * 0.42,
      armRLower: -1.35 * facing - s * 0.3,
      legLUpper: s * 0.62,
      legLLower: s * 0.2 + 0.72 * facing,
      legRUpper: -s * 0.62,
      legRLower: -s * 0.2 + 0.72 * facing,
    };
  }
  if (anim === 'sit_fire') {
    const breathe = Math.sin(t * 2.2) * 0.03;
    return {
      torsoLean: 0.26 * facing,
      hipShiftY: 16,
      coatSway: 0.06 * facing,
      armLUpper: -0.82 * facing + breathe,
      armLLower: -1.28 * facing,
      armRUpper: -0.72 * facing - breathe,
      armRLower: -1.18 * facing,
      legLUpper: -1.08 * facing,
      legLLower: 0.72 * facing,
      legRUpper: -0.92 * facing,
      legRLower: 0.85 * facing,
    };
  }
  if (anim === 'work') {
    // 도끼/망치로 내리치는 역동적인 작업 모션
    const swing = Math.sin(t * 8.5);
    return {
      torsoLean: (0.2 + swing * 0.08) * facing,
      hipShiftY: 3.5 + Math.abs(swing) * 1.5,
      coatSway: 0.08 * facing,
      armLUpper: (-0.65 + swing * 0.45) * facing,
      armLLower: (-1.3 + swing * 0.55) * facing,
      armRUpper: (-0.78 + swing * 0.52) * facing,
      armRLower: (-1.45 + swing * 0.6) * facing,
      legLUpper: 0.22,
      legLLower: 0.18,
      legRUpper: -0.24,
      legRLower: -0.08,
    };
  }
  if (anim === 'sneak') {
    const phase = t * 5.6;
    const s = Math.sin(phase);
    return {
      torsoLean: 0.32 * facing,
      hipShiftY: 8 + Math.abs(s) * 1.8,
      coatSway: s * 0.08,
      armLUpper: -0.62 * facing,
      armLLower: -1.18 * facing,
      armRUpper: s * 0.25,
      armRLower: -0.35 * facing,
      legLUpper: -s * 0.42,
      legLLower: 0.44 * facing,
      legRUpper: s * 0.42,
      legRLower: 0.44 * facing,
    };
  }
  const idleBreathe = Math.sin(t * 1.7) * 0.02;
  return {
    torsoLean: 0.03 * facing,
    hipShiftY: 0,
    coatSway: idleBreathe,
    armLUpper: 0.08 + idleBreathe,
    armLLower: 0.14,
    armRUpper: -0.06 - idleBreathe,
    armRLower: -0.1,
    legLUpper: 0.06,
    legLLower: 0.06,
    legRUpper: -0.06,
    legRLower: -0.06,
  };
}

function drawTaperedSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number,
  fill: string,
  stroke: string,
  highlightColor?: string,
  rimSide: 1 | -1 = 1
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  ctx.beginPath();
  ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
  ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
  ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
  ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
  ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.05;
  ctx.stroke();

  if (highlightColor) {
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x1 + rimSide * r1 * 0.88, y1);
    ctx.lineTo(x2 + rimSide * r2 * 0.88, y2);
    ctx.stroke();
  }
}

/**
 * [5. 사실적인 7.5등신 인체 비율 캐릭터 렌더링 + 숯색 + 광원 림 라이트]
 */
function drawCharcoalCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  bodyType: BodyType,
  facing: 1 | -1,
  anim: CharacterAnimState,
  t: number,
  rimIntensity: number,
  rimSide: 1 | -1,
  rimColor = '#ff9d42',
  isEnemyKind?: 'raider' | 'survivor' | 'mutant',
  holdingTool: 'none' | 'axe' = 'none'
) {
  ctx.save();

  // 접지 그림자
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 1, bodyType === 'injured_female' ? 35 : 14, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (bodyType === 'injured_female') {
    ctx.fillStyle = '#181a20';
    ctx.fillRect(x - 34, groundY - 10, 68, 8);
    ctx.strokeStyle = '#3f4554';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - 34, groundY - 10, 68, 8);
    ctx.fillStyle = '#292d38';
    ctx.fillRect(x - 32, groundY - 15, 15, 6);

    const breathe = Math.sin(t * 1.9) * 1.1;
    ctx.fillStyle = '#242730';
    ctx.beginPath();
    ctx.ellipse(x - 22, groundY - 17, 4.8, 4.0, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111318';
    ctx.beginPath();
    ctx.arc(x - 24, groundY - 18, 4.2, Math.PI * 0.6, Math.PI * 1.85);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x - 25, groundY - 21, 7.5, 2.3);

    ctx.fillStyle = '#1f222b';
    ctx.beginPath();
    ctx.moveTo(x - 16, groundY - 12);
    ctx.quadraticCurveTo(x - 4, groundY - 22 - breathe, x + 12, groundY - 18 - breathe * 0.5);
    ctx.lineTo(x + 30, groundY - 13);
    ctx.lineTo(x + 30, groundY - 9);
    ctx.lineTo(x - 16, groundY - 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#474e5e';
    ctx.stroke();

    drawTaperedSegment(ctx, x - 12, groundY - 15, 2.6, x - 2, groundY - 12, 2.2, '#cbd5e1', '#64748b');

    if (rimIntensity > 0.08) {
      ctx.strokeStyle = rimColor;
      ctx.globalAlpha = Math.min(0.9, rimIntensity * 0.88);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 26, groundY - 20);
      ctx.quadraticCurveTo(x - 3, groundY - 23 - breathe, x + 28, groundY - 13);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 7.5등신 정밀 비율 (전체 키 대비 작은 머리!)
  let headRx = 4.1;
  let headRy = 4.8;
  let torsoLen = 26;
  let thighLen = 19;
  let shinLen = 19;
  let upperArmLen = 15;
  let forearmLen = 13.5;
  let chestW = 7.6;
  let waistW = 5.8;
  let thighW = 4.3;
  let calfW = 3.1;
  let armW = 3.1;
  let coatExtra = 5;

  let coatColor = '#1d2027';
  let coatShade = '#121419';
  const pantsColor = '#171920';
  let contourColor = '#3f4654';
  const hairColor = '#0d0f13';

  if (bodyType === 'adult_male') {
    headRx = 4.2;
    headRy = 5.0; // 전체 ~78px / 머리 10px ≈ 7.8등신
    torsoLen = 27;
    thighLen = 19.5;
    shinLen = 19.5;
    upperArmLen = 15.5;
    forearmLen = 14;
    chestW = 8.4;
    waistW = 6.5;
    thighW = 4.6;
    calfW = 3.4;
    armW = 3.5;
    coatExtra = 5;
  } else if (bodyType === 'adult_female') {
    headRx = 3.9;
    headRy = 4.6; // ~72px / 9.2px ≈ 7.8등신
    torsoLen = 24;
    thighLen = 18;
    shinLen = 18;
    upperArmLen = 13.5;
    forearmLen = 12;
    chestW = 6.4;
    waistW = 4.9;
    thighW = 3.7;
    calfW = 2.7;
    armW = 2.6;
    coatExtra = 11;
    coatColor = '#221f26';
    coatShade = '#151318';
  } else if (bodyType === 'teen_male') {
    headRx = 3.8;
    headRy = 4.4; // ~65px / 8.8px ≈ 7.4등신
    torsoLen = 22;
    thighLen = 16.5;
    shinLen = 16.5;
    upperArmLen = 12.5;
    forearmLen = 11.5;
    chestW = 5.8;
    waistW = 4.7;
    thighW = 3.4;
    calfW = 2.5;
    armW = 2.6;
    coatExtra = 3;
  } else if (bodyType === 'child_female') {
    headRx = 3.4;
    headRy = 3.8; // 5살 유아 비율 (~44px)
    torsoLen = 14.5;
    thighLen = 10;
    shinLen = 10;
    upperArmLen = 8.2;
    forearmLen = 7.4;
    chestW = 4.6;
    waistW = 4.0;
    thighW = 2.7;
    calfW = 2.0;
    armW = 2.1;
    coatExtra = 5;
    coatColor = '#26222c';
    coatShade = '#18151d';
  }

  if (isEnemyKind === 'mutant') {
    chestW = 9.0;
    upperArmLen = 18;
    forearmLen = 17;
    coatColor = '#192018';
    coatShade = '#0f130e';
    contourColor = '#4d7c0f';
  } else if (isEnemyKind === 'raider') {
    coatColor = '#241a1c';
    coatShade = '#140e10';
    contourColor = '#7f1d1d';
  }

  const pose = getCharacterPose(anim, t, facing);
  const hipY = groundY - (thighLen + shinLen) + pose.hipShiftY;
  const shoulderX = x + Math.sin(pose.torsoLean) * torsoLen;
  const shoulderY = hipY - Math.cos(pose.torsoLean) * torsoLen;
  const neckX = shoulderX + Math.sin(pose.torsoLean) * 2.8;
  const neckY = shoulderY - Math.cos(pose.torsoLean) * 2.8;
  const headX = neckX + facing * 0.7 + Math.sin(pose.torsoLean) * headRy;
  const headY = neckY - Math.cos(pose.torsoLean) * headRy;

  const rimHex = rimIntensity > 0.14 ? rimColor : undefined;

  const drawLegWithBoot = (hipOffset: number, ang1: number, ang2: number, isFront: boolean) => {
    const hx = x + hipOffset;
    const kx = hx + Math.sin(ang1) * thighLen;
    const ky = hipY + Math.cos(ang1) * thighLen;
    const ax = kx + Math.sin(ang2) * shinLen;
    const ay = ky + Math.cos(ang2) * shinLen;

    const legFill = isFront ? pantsColor : '#101217';
    drawTaperedSegment(ctx, hx, hipY, thighW, kx, ky, calfW + 0.4, legFill, contourColor, isFront ? rimHex : undefined, rimSide);
    drawTaperedSegment(ctx, kx, ky, calfW + 0.2, ax, ay - 2, calfW * 0.8, legFill, contourColor, isFront ? rimHex : undefined, rimSide);

    ctx.fillStyle = '#0d0e12';
    ctx.strokeStyle = contourColor;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(ax - facing * 2.6, ay - 2.5);
    ctx.lineTo(ax + facing * 6.4, ay - 0.8);
    ctx.lineTo(ax + facing * 6.6, ay + 1.8);
    ctx.lineTo(ax - facing * 3.0, ay + 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawClothedArm = (shOffset: number, ang1: number, ang2: number, isFront: boolean) => {
    const sx = shoulderX + shOffset;
    const sy = shoulderY + 3.2;
    const ex = sx + Math.sin(ang1) * upperArmLen;
    const ey = sy + Math.cos(ang1) * upperArmLen;
    const wx = ex + Math.sin(ang2) * forearmLen;
    const wy = ey + Math.cos(ang2) * forearmLen;

    const sleeveFill = isFront ? coatColor : coatShade;
    drawTaperedSegment(ctx, sx, sy, armW, ex, ey, armW * 0.86, sleeveFill, contourColor, isFront ? rimHex : undefined, rimSide);
    drawTaperedSegment(ctx, ex, ey, armW * 0.84, wx, wy, armW * 0.68, sleeveFill, contourColor, isFront ? rimHex : undefined, rimSide);

    ctx.fillStyle = '#322f34';
    ctx.beginPath();
    ctx.arc(wx, wy + 1, armW * 0.65, 0, Math.PI * 2);
    ctx.fill();
    return { wx, wy };
  };

  // 1) 뒷팔 & 뒷다리
  drawClothedArm(-facing * 2.0, pose.armLUpper, pose.armLLower, false);
  drawLegWithBoot(-facing * 1.6, pose.legLUpper, pose.legLLower, false);

  // 2) 배낭 실루엣 (아빠·청소년·생존자)
  if (bodyType === 'adult_male' || bodyType === 'teen_male' || isEnemyKind === 'survivor') {
    const bx = shoulderX - facing * (chestW + 1.0);
    ctx.fillStyle = '#14171e';
    ctx.strokeStyle = contourColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx - (facing === 1 ? 6.5 : 0), shoulderY + 2, 6.8, torsoLen * 0.72, 2.5);
    ctx.fill();
    ctx.stroke();
    if (rimHex && rimSide === -facing) {
      ctx.strokeStyle = rimHex;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(bx - (facing === 1 ? 6.5 : 0), shoulderY + 2, 6.8, torsoLen * 0.72);
    }
  }

  // 3) 숯색 코트/재킷 몸통
  ctx.fillStyle = coatColor;
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(shoulderX - chestW * 0.88, shoulderY);
  ctx.quadraticCurveTo(shoulderX, shoulderY - 3, shoulderX + chestW * 0.88, shoulderY);
  ctx.lineTo(x + waistW + coatExtra * 0.25 + pose.coatSway * 10, hipY + coatExtra);
  ctx.lineTo(x - waistW - coatExtra * 0.25 + pose.coatSway * 10, hipY + coatExtra);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = coatShade;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(shoulderX - facing * chestW * 0.85, shoulderY);
  ctx.lineTo(x - facing * (waistW + coatExtra * 0.2), hipY + coatExtra);
  ctx.lineTo(x, hipY + coatExtra);
  ctx.closePath();
  ctx.fill();

  // 카라/목도리
  ctx.fillStyle = bodyType === 'adult_female' ? '#332b38' : '#2a2f3b';
  ctx.beginPath();
  ctx.ellipse(neckX, shoulderY + 1.5, chestW * 0.54, 3.0, pose.torsoLean, 0, Math.PI * 2);
  ctx.fill();

  // 4) 앞다리 & 앞팔
  drawLegWithBoot(facing * 1.6, pose.legRUpper, pose.legRLower, true);
  const frontHand = drawClothedArm(facing * 1.8, pose.armRUpper, pose.armRLower, true);

  // 작업 시 도끼/손도끼 들고 휘두르는 디테일
  if (holdingTool === 'axe' || anim === 'work') {
    ctx.save();
    ctx.translate(frontHand.wx, frontHand.wy);
    ctx.rotate(facing * (-0.5 + Math.sin(t * 8.5) * 0.35));
    ctx.strokeStyle = '#6b4c35';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, -18);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(facing * 7, -16);
    ctx.lineTo(facing * 6, -11);
    ctx.lineTo(0, -13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 5) 7.5등신 작은 머리 + 측면 코/턱 + 헤어/비니
  ctx.fillStyle = '#252329';
  ctx.fillRect(neckX - 1.8, neckY - 3, 3.6, 5);

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(pose.torsoLean * 0.7);
  ctx.fillStyle = '#2b2930';
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2b2930';
  ctx.beginPath();
  ctx.moveTo(facing * headRx * 0.85, -1);
  ctx.lineTo(facing * (headRx + 1.6), 0.7);
  ctx.lineTo(facing * headRx * 0.8, 2.0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = hairColor;
  if (bodyType === 'adult_male') {
    ctx.beginPath();
    ctx.ellipse(-facing * 0.4, -headRy * 0.48, headRx + 0.5, headRy * 0.6, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b1d24';
    ctx.fillRect(-headRx - 0.4, -headRy * 0.55, headRx * 2 + 0.8, 2.2);
  } else if (bodyType === 'adult_female') {
    ctx.beginPath();
    ctx.arc(-facing * (headRx + 1.5), -1, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-facing * 0.7, -headRy * 0.35, headRx + 0.4, headRy * 0.66, 0, Math.PI * 0.85, Math.PI * 2.1);
    ctx.fill();
  } else if (bodyType === 'teen_male') {
    ctx.beginPath();
    ctx.ellipse(0, -headRy * 0.35, headRx + 0.6, headRy * 0.66, 0, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
  } else if (bodyType === 'child_female') {
    ctx.beginPath();
    ctx.ellipse(0, -headRy * 0.45, headRx + 0.5, headRy * 0.64, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, -headRy - 1.1, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isEnemyKind === 'mutant') {
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.arc(facing * 2.0, -0.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (bodyType === 'child_female') {
    ctx.fillStyle = '#332d2a';
    ctx.beginPath();
    ctx.arc(frontHand.wx + facing * 1.4, frontHand.wy + 3.2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (isEnemyKind === 'raider') {
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(frontHand.wx, frontHand.wy);
    ctx.lineTo(frontHand.wx + facing * 13, frontHand.wy - 9);
    ctx.stroke();
  }

  // 6) 광원 방향 밝은 하이라이트 림 라이트
  if (rimIntensity > 0.1) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.95, rimIntensity);
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    const sAng = rimSide > 0 ? -Math.PI * 0.45 : Math.PI * 0.55;
    const eAng = rimSide > 0 ? Math.PI * 0.45 : Math.PI * 1.45;
    ctx.ellipse(headX, headY, headRx + 0.6, headRy + 0.6, pose.torsoLean * 0.7, sAng, eAng);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(shoulderX + rimSide * chestW * 0.88, shoulderY);
    ctx.lineTo(x + rimSide * (waistW + coatExtra * 0.25) + pose.coatSway * 10, hipY + coatExtra);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 앙상한 나뭇가지 재귀 그리기 (바깥 풍경 실루엣)
 */
function drawBareTreeBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  len: number,
  depth: number
) {
  if (depth <= 0 || len < 4) return;
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  ctx.lineWidth = Math.max(0.7, depth * 0.75);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  drawBareTreeBranch(ctx, ex, ey, angle - 0.34, len * 0.7, depth - 1);
  drawBareTreeBranch(ctx, ex, ey, angle + 0.3, len * 0.66, depth - 1);
}

export default function CharcoalCanvas({
  mode,
  shelterId,
  facilities,
  members = [],
  scavenge,
  activeHotspotId,
  activeWork,
  touchCommand,
  onMovePlayer,
  onInteractHotspot,
  onInteractFurniture,
  onInteractNode,
  onInteractEnemy,
  onExitScavenge,
}: CharcoalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const texturePatternRef = useRef<CanvasPattern | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const clickTargetRef = useRef<ClickTarget | null>(null);
  const stairClimbRef = useRef<StairClimbAnim | null>(null);
  const lastTouchSeqRef = useRef<number>(0);

  const stateRef = useRef({
    mode,
    shelterId,
    facilities,
    members,
    scavenge,
    activeHotspotId,
    activeWork,
    onMovePlayer,
    onInteractHotspot,
    onInteractFurniture,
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
      activeWork,
      onMovePlayer,
      onInteractHotspot,
      onInteractFurniture,
      onInteractNode,
      onInteractEnemy,
      onExitScavenge,
    };
  });

  // 모바일 터치 D-pad 계단/이동 처리 (순간이동 없이 부드러운 계단 오르기)
  useEffect(() => {
    if (!touchCommand || touchCommand.seq === lastTouchSeqRef.current) return;
    lastTouchSeqRef.current = touchCommand.seq;
    if (stateRef.current.activeWork || stairClimbRef.current) return;

    const s = stateRef.current;
    const building =
      s.mode === 'shelter'
        ? SHELTER_LIST.find((sh) => sh.id === s.shelterId) || SHELTER_LIST[0]
        : SCAVENGE_LOCATIONS.find((l) => l.id === s.scavenge?.locationId) || SCAVENGE_LOCATIONS[0];

    const curFloor =
      s.mode === 'shelter'
        ? s.members.find((m) => m.isMainControl)?.floor ?? 0
        : s.scavenge?.playerFloor ?? 0;
    const curX =
      s.mode === 'shelter'
        ? s.members.find((m) => m.isMainControl)?.x ?? 0.5
        : s.scavenge?.playerX ?? 0.2;

    if (touchCommand.dFloor !== 0) {
      const targetF = curFloor + touchCommand.dFloor;
      if (targetF >= 0 && targetF < building.floors) {
        const stairIdx = touchCommand.dFloor > 0 ? curFloor : curFloor - 1;
        const sx = building.stairX[stairIdx] ?? 0.5;
        clickTargetRef.current = { floor: targetF, x: sx };
      }
    } else if (touchCommand.dx !== 0) {
      const targetX = Math.max(0.06, Math.min(0.94, curX + touchCommand.dx));
      clickTargetRef.current = { floor: curFloor, x: targetX };
    }
  }, [touchCommand]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const triggerInteraction = (s: typeof stateRef.current) => {
      if (s.activeWork) return;
      if (s.mode === 'shelter') {
        const shelter = SHELTER_LIST.find((sh) => sh.id === s.shelterId) || SHELTER_LIST[0];
        const main = s.members.find((m) => m.isMainControl);
        if (!main) return;
        const nearFurn = s.facilities?.furnitureNodes?.find(
          (fn) => !fn.salvaged && fn.floor === main.floor && Math.abs(fn.x - main.x) < 0.085
        );
        if (nearFurn && s.onInteractFurniture) {
          s.onInteractFurniture(nearFurn);
          return;
        }
        const nearest = shelter.hotspots.find(
          (h) => h.floor === main.floor && Math.abs(h.x - main.x) < 0.095
        );
        if (nearest && s.onInteractHotspot) s.onInteractHotspot(nearest);
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        if (sc.playerFloor === 0 && sc.playerX < 0.14 && s.onExitScavenge) {
          s.onExitScavenge();
          return;
        }
        const nearEnemy = sc.enemies.find(
          (en) => !en.resolved && en.floor === sc.playerFloor && Math.abs(en.x - sc.playerX) < 0.095
        );
        if (nearEnemy && s.onInteractEnemy) {
          s.onInteractEnemy(nearEnemy);
          return;
        }
        const nearNode = sc.nodes.find(
          (nd) => !nd.searched && nd.floor === sc.playerFloor && Math.abs(nd.x - sc.playerX) < 0.095
        );
        if (nearNode && s.onInteractNode) {
          s.onInteractNode(nearNode);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'e', ' '].includes(k)) {
        if (document.activeElement?.tagName !== 'INPUT') {
          if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
            e.preventDefault();
          }
        }
        keysRef.current.add(k);
        clickTargetRef.current = null;
      }

      if (k === 'e' || k === ' ') {
        triggerInteraction(stateRef.current);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
      const keys = keysRef.current;
      const stillMoving =
        keys.has('a') ||
        keys.has('d') ||
        keys.has('arrowleft') ||
        keys.has('arrowright') ||
        keys.has('w') ||
        keys.has('s') ||
        keys.has('arrowup') ||
        keys.has('arrowdown');
      if (!stillMoving && !clickTargetRef.current && !stairClimbRef.current) {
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

      // Offscreen 목탄 빗금 패턴 초기화 (1회)
      if (!texturePatternRef.current) {
        const tex = createCharcoalTextureCanvas();
        if (tex) {
          texturePatternRef.current = ctx.createPattern(tex, 'repeat');
        }
      }
      // Offscreen 조명 레이어 초기화
      if (!lightCanvasRef.current && typeof document !== 'undefined') {
        const lc = document.createElement('canvas');
        lc.width = W;
        lc.height = H;
        lightCanvasRef.current = lc;
      }

      const building =
        s.mode === 'shelter'
          ? SHELTER_LIST.find((sh) => sh.id === s.shelterId) || SHELTER_LIST[0]
          : SCAVENGE_LOCATIONS.find((l) => l.id === s.scavenge?.locationId) || SCAVENGE_LOCATIONS[0];

      const floorsCount = building.floors;
      const stairXList = building.stairX;

      const curFloor =
        s.mode === 'shelter'
          ? s.members.find((m) => m.isMainControl)?.floor ?? 0
          : s.scavenge?.playerFloor ?? 0;
      const curX =
        s.mode === 'shelter'
          ? s.members.find((m) => m.isMainControl)?.x ?? 0.5
          : s.scavenge?.playerX ?? 0.2;
      const curFacing =
        s.mode === 'shelter'
          ? s.members.find((m) => m.isMainControl)?.facing ?? 1
          : s.scavenge?.playerFacing ?? 1;

      // 1) 연속 계단 오르기 & 이동 업데이트
      if (!s.activeWork) {
        if (stairClimbRef.current) {
          const scAnim = stairClimbRef.current;
          scAnim.progress = Math.min(1, scAnim.progress + dt * 1.45);
          if (scAnim.progress >= 1) {
            const sx = stairXList[scAnim.stairIdx] ?? 0.5;
            const arrivedFloor = scAnim.toFloor;
            stairClimbRef.current = null;
            s.onMovePlayer(arrivedFloor, sx, scAnim.facing, false, false);
          }
        } else {
          const keys = keysRef.current;
          const moveLeft = keys.has('a') || keys.has('arrowleft');
          const moveRight = keys.has('d') || keys.has('arrowright');
          const moveUp = keys.has('w') || keys.has('arrowup');
          const moveDown = keys.has('s') || keys.has('arrowdown');

          if (moveLeft || moveRight || moveUp || moveDown) {
            let nextX = curX;
            let facing: 1 | -1 = curFacing;
            let moving = false;

            if (moveLeft) {
              nextX = Math.max(0.06, curX - dt * 0.27);
              facing = -1;
              moving = true;
            } else if (moveRight) {
              nextX = Math.min(0.94, curX + dt * 0.27);
              facing = 1;
              moving = true;
            }

            if (moveUp && curFloor < floorsCount - 1) {
              const sx = stairXList[curFloor] ?? 0.5;
              if (Math.abs(curX - sx) < 0.14) {
                stairClimbRef.current = {
                  fromFloor: curFloor,
                  toFloor: curFloor + 1,
                  stairIdx: curFloor,
                  progress: 0,
                  facing: 1,
                };
                s.onMovePlayer(curFloor, sx, 1, false, true);
              }
            } else if (moveDown && curFloor > 0) {
              const sx = stairXList[curFloor - 1] ?? 0.5;
              if (Math.abs(curX - sx) < 0.14) {
                stairClimbRef.current = {
                  fromFloor: curFloor,
                  toFloor: curFloor - 1,
                  stairIdx: curFloor - 1,
                  progress: 0,
                  facing: -1,
                };
                s.onMovePlayer(curFloor, sx, -1, false, true);
              }
            } else if (moving) {
              s.onMovePlayer(curFloor, nextX, facing, true, false);
            }
          } else if (clickTargetRef.current) {
            const target = clickTargetRef.current;
            const speed = 0.27 * dt;

            if (curFloor !== target.floor) {
              const goingUp = target.floor > curFloor;
              const stairIdx = goingUp ? curFloor : curFloor - 1;
              const sx = stairXList[stairIdx] ?? 0.5;
              const dx = sx - curX;

              if (Math.abs(dx) > 0.02) {
                const facing: 1 | -1 = dx < 0 ? -1 : 1;
                const step = Math.sign(dx) * Math.min(Math.abs(dx), speed);
                s.onMovePlayer(curFloor, curX + step, facing, true, false);
              } else {
                stairClimbRef.current = {
                  fromFloor: curFloor,
                  toFloor: goingUp ? curFloor + 1 : curFloor - 1,
                  stairIdx,
                  progress: 0,
                  facing: goingUp ? 1 : -1,
                };
                s.onMovePlayer(curFloor, sx, goingUp ? 1 : -1, false, true);
              }
            } else {
              const dx = target.x - curX;
              if (Math.abs(dx) > 0.016) {
                const facing: 1 | -1 = dx < 0 ? -1 : 1;
                const step = Math.sign(dx) * Math.min(Math.abs(dx), speed);
                s.onMovePlayer(curFloor, curX + step, facing, true, false);
              } else {
                clickTargetRef.current = null;
                s.onMovePlayer(curFloor, target.x, curFacing, false, false);
                if (target.furniture && s.onInteractFurniture) s.onInteractFurniture(target.furniture);
                else if (target.hotspot && s.onInteractHotspot) s.onInteractHotspot(target.hotspot);
                else if (target.node && s.onInteractNode) s.onInteractNode(target.node);
                else if (target.enemy && s.onInteractEnemy) s.onInteractEnemy(target.enemy);
                else if (target.exit && s.onExitScavenge) s.onExitScavenge();
              }
            }
          }
        }
      }

      // ==========================================================
      // [1. 차가운 회푸른 안개 하늘(#6b7a89) + 무너진 도시 + 앙상한 나뭇가지]
      // ==========================================================
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#4f5d6b');
      skyGrad.addColorStop(0.38, '#6b7a89');
      skyGrad.addColorStop(0.78, '#8fa0b0');
      skyGrad.addColorStop(1, '#2a323b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // 멀리 무너진 도시 실루엣
      const cityBlocks = [
        { x: 0, w: 72, h: 245, slope: 18 },
        { x: 58, w: 68, h: 195, slope: -12 },
        { x: W - 142, w: 75, h: 230, slope: 15 },
        { x: W - 70, w: 74, h: 270, slope: -20 },
      ];
      for (const cb of cityBlocks) {
        ctx.fillStyle = 'rgba(42, 52, 62, 0.55)';
        ctx.beginPath();
        ctx.moveTo(cb.x, H);
        ctx.lineTo(cb.x, H - cb.h);
        ctx.lineTo(cb.x + cb.w, H - cb.h + cb.slope);
        ctx.lineTo(cb.x + cb.w, H);
        ctx.closePath();
        ctx.fill();
      }

      // 앙상한 겨울 나뭇가지 실루엣 (하늘 위 & 우측 프레임 바깥)
      ctx.strokeStyle = 'rgba(18, 22, 27, 0.72)';
      drawBareTreeBranch(ctx, 290, 82, -Math.PI * 0.56, 36, 4);
      drawBareTreeBranch(ctx, W - 26, H - 18, -Math.PI * 0.68, 54, 5);
      drawBareTreeBranch(ctx, W - 12, H - 80, -Math.PI * 0.76, 44, 4);

      // 빗줄기
      ctx.strokeStyle = 'rgba(226, 236, 245, 0.22)';
      ctx.lineWidth = 0.9;
      for (let i = 0; i < 42; i++) {
        const rx = ((i * 73 + t * 54) % (W + 40)) - 20;
        const ry = (i * 47 + t * 125) % H;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 7, ry + 16);
        ctx.stroke();
      }

      // 2.5D 디오라마 건물 규격
      const padX = 56;
      const padTop = 44;
      const padBottom = 22;
      const bW = W - padX * 2;
      const bH = H - padTop - padBottom;
      const floorH = bH / floorsCount;
      const depthPx = 15; // 2.5D 원근 깊이!
      const getFloorBottomY = (f: number) => H - padBottom - f * floorH;

      // 건물 뒤쪽 지붕 파손 들보 실루엣 (완전 검정 #000000 액자 프레임)
      ctx.fillStyle = '#000000';
      // 지붕 삼각 뼈대 & 굴뚝
      ctx.beginPath();
      ctx.moveTo(padX - 12, padTop);
      ctx.lineTo(padX + bW * 0.16, padTop - 24);
      ctx.lineTo(padX + bW * 0.44, padTop - 16);
      ctx.lineTo(padX + bW * 0.74, padTop - 22);
      ctx.lineTo(padX + bW + 14, padTop);
      ctx.closePath();
      ctx.fill();
      // 지붕 굴뚝 & 목재 서까래 실루엣
      ctx.fillRect(padX + bW * 0.42, padTop - 38, 28, 24);
      ctx.fillRect(padX + bW * 0.18, padTop - 32, 18, 18);
      for (let rx = padX + 20; rx < padX + bW - 20; rx += 22) {
        ctx.fillRect(rx, padTop - 18, 4, 18);
      }

      // ==========================================================
      // [1 & 2. 2.5D 입체 단면도 방 구조 + 절차적 목탄 빗금 텍스처]
      // ==========================================================
      interface LightSource {
        x: number;
        y: number;
        radius: number;
        color: string;
        alpha: number;
        floor: number;
        isGodRay?: boolean;
        rayX?: number;
        rayTopY?: number;
        rayBotY?: number;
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
            radius: 195 * flicker,
            color: '#ff9d42',
            alpha: 0.92,
            floor: sh.campfirePos.floor,
          });
        }
        if (s.facilities.generatorRunning && s.facilities.generatorFuel > 0) {
          for (let f = 0; f < floorsCount; f++) {
            lights.push({
              x: padX + bW * 0.52,
              y: getFloorBottomY(f) - floorH + 22,
              radius: 165,
              color: '#ffbe6b',
              alpha: 0.78,
              floor: f,
            });
          }
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        const px = padX + sc.playerX * bW;
        const py = getFloorBottomY(sc.playerFloor) - 42;
        lights.push({
          x: sc.flashlightOn ? px + sc.playerFacing * 48 : px,
          y: py,
          radius: sc.flashlightOn ? 175 : 70,
          color: sc.flashlightOn ? '#ffbd69' : '#94a3b8',
          alpha: sc.flashlightOn ? 0.85 : 0.45,
          floor: sc.playerFloor,
        });
      }

      for (let f = 0; f < floorsCount; f++) {
        const bottomY = getFloorBottomY(f);
        const topY = bottomY - floorH;
        const backTopY = topY + depthPx * 0.75;
        const backBotY = bottomY - depthPx;
        const backLeftX = padX + depthPx * 1.1;
        const backRightX = padX + bW - depthPx * 1.1;
        const backW = backRightX - backLeftX;
        const backH = backBotY - backTopY;

        // (A) 2.5D 뒷벽 (Back Wall)
        const wallGrad = ctx.createLinearGradient(0, backTopY, 0, backBotY);
        wallGrad.addColorStop(0, '#3a414a');
        wallGrad.addColorStop(0.65, '#4c545e');
        wallGrad.addColorStop(1, '#363b42');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(backLeftX, backTopY, backW, backH);

        // 뒷벽 하단 웨인스코팅(걸레받이 목재 몰딩)
        ctx.fillStyle = '#2d3138';
        ctx.fillRect(backLeftX, backBotY - backH * 0.24, backW, backH * 0.24);
        ctx.strokeStyle = '#1b1e23';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(backLeftX, backBotY - backH * 0.24, backW, backH * 0.24);

        // (B) 사선 꺾인 좌측 옆벽 & 우측 옆벽 (2.5D Perspective Side Walls)
        ctx.fillStyle = '#262b32';
        ctx.beginPath();
        ctx.moveTo(padX, topY);
        ctx.lineTo(backLeftX, backTopY);
        ctx.lineTo(backLeftX, backBotY);
        ctx.lineTo(padX, bottomY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#22262d';
        ctx.beginPath();
        ctx.moveTo(padX + bW, topY);
        ctx.lineTo(backRightX, backTopY);
        ctx.lineTo(backRightX, backBotY);
        ctx.lineTo(padX + bW, bottomY);
        ctx.closePath();
        ctx.fill();

        // (C) 2.5D 사다리꼴 바닥 면 (나무 마루 vs 깨진 체크무늬 타일)
        const isTileFloor = f === 0; // 1층/반지하/차고는 체크무늬 타일 또는 돌바닥, 위층은 나무 마루
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(backLeftX, backBotY);
        ctx.lineTo(backRightX, backBotY);
        ctx.lineTo(padX + bW, bottomY);
        ctx.lineTo(padX, bottomY);
        ctx.closePath();
        ctx.clip();

        if (isTileFloor) {
          ctx.fillStyle = '#2d323a';
          ctx.fillRect(padX, backBotY, bW, depthPx);
          const cols = 22;
          const tileW = bW / cols;
          for (let ci = 0; ci < cols; ci++) {
            for (let ri = 0; ri < 2; ri++) {
              if ((ci + ri) % 2 === 0) {
                ctx.fillStyle = '#697480';
                const skew = (ri === 0 ? 1 : -1) * 4;
                ctx.fillRect(padX + ci * tileW + skew, backBotY + ri * (depthPx * 0.5), tileW - 1, depthPx * 0.48);
              }
            }
          }
        } else {
          ctx.fillStyle = '#3b2d23';
          ctx.fillRect(padX, backBotY, bW, depthPx);
          ctx.strokeStyle = '#1e1611';
          ctx.lineWidth = 1;
          for (let px = padX; px < padX + bW; px += 28) {
            ctx.beginPath();
            ctx.moveTo(px + 8, backBotY);
            ctx.lineTo(px, bottomY);
            ctx.stroke();
          }
        }
        ctx.restore();

        // (D) 천장 사다리꼴 윗면
        ctx.fillStyle = '#1d2128';
        ctx.beginPath();
        ctx.moveTo(padX, topY);
        ctx.lineTo(padX + bW, topY);
        ctx.lineTo(backRightX, backTopY);
        ctx.lineTo(backLeftX, backTopY);
        ctx.closePath();
        ctx.fill();

        // (E) 절차적 목탄 크로스해칭 텍스처 오버레이 (단색 평면 느낌 완벽 제거!)
        if (texturePatternRef.current) {
          ctx.save();
          ctx.fillStyle = texturePatternRef.current;
          ctx.fillRect(padX, topY, bW, floorH);
          ctx.restore();
        }

        // (F) 디테일한 방 내부 소품 (기울어진 액자, 깨진 벽 구멍/창문, 샹들리에, 칸막이 기둥)
        // 기울어진 액자
        ctx.save();
        ctx.translate(backLeftX + backW * 0.64, backTopY + backH * 0.36);
        ctx.rotate(f % 2 === 0 ? 0.14 : -0.11);
        ctx.fillStyle = '#25211e';
        ctx.fillRect(-16, -12, 32, 24);
        ctx.strokeStyle = '#6b5b4a';
        ctx.lineWidth = 2;
        ctx.strokeRect(-16, -12, 32, 24);
        ctx.fillStyle = '#474f59';
        ctx.fillRect(-12, -8, 24, 16);
        ctx.restore();

        // 방 칸막이 기둥 & 천장 전등 갓
        const pillarX = backLeftX + backW * (f % 2 === 0 ? 0.44 : 0.56);
        ctx.fillStyle = '#07080a';
        ctx.fillRect(pillarX - 5, backTopY, 10, backH);

        const lampX = backLeftX + backW * 0.72;
        ctx.strokeStyle = '#121419';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(lampX, backTopY);
        ctx.lineTo(lampX, backTopY + 14);
        ctx.stroke();
        ctx.fillStyle = '#1f232b';
        ctx.beginPath();
        ctx.moveTo(lampX - 10, backTopY + 19);
        ctx.lineTo(lampX + 10, backTopY + 19);
        ctx.lineTo(lampX + 4, backTopY + 13);
        ctx.lineTo(lampX - 4, backTopY + 13);
        ctx.closePath();
        ctx.fill();

        // (G) 깨진 벽 구멍 & 창문 (판자로 막지 않으면 바깥 빛이 실내로 쏟아짐!)
        if (s.mode === 'shelter' && s.facilities) {
          const winX = backRightX - 48;
          const winY = backTopY + backH * 0.18;
          const winW = 36;
          const winH = backH * 0.48;
          const repaired = s.facilities.windowsRepaired[f] ?? false;

          if (repaired) {
            ctx.fillStyle = '#241b14';
            ctx.fillRect(winX, winY, winW, winH);
            ctx.fillStyle = '#3d2d20';
            ctx.fillRect(winX - 2, winY + 4, winW + 4, 6);
            ctx.fillRect(winX - 2, winY + 16, winW + 4, 6);
            ctx.fillRect(winX - 2, winY + 28, winW + 4, 6);
            ctx.strokeStyle = '#0f1116';
            ctx.strokeRect(winX, winY, winW, winH);
          } else {
            // 바깥 안개빛이 그대로 뚫려 보이는 깨진 창문 / 벽 구멍
            ctx.fillStyle = '#dbeafe';
            ctx.fillRect(winX, winY, winW, winH);
            ctx.strokeStyle = '#1c2128';
            ctx.lineWidth = 2;
            ctx.strokeRect(winX, winY, winW, winH);
            // 창틀 십자 + 깨진 유리 틈
            ctx.beginPath();
            ctx.moveTo(winX + winW / 2, winY);
            ctx.lineTo(winX + winW / 2, winY + winH);
            ctx.moveTo(winX, winY + winH / 2);
            ctx.lineTo(winX + winW, winY + winH / 2);
            ctx.stroke();

            // 실시간 God Ray 광원 등록!
            lights.push({
              x: winX + winW / 2,
              y: winY + winH / 2,
              radius: 185,
              color: '#e0f2fe',
              alpha: 0.92,
              floor: f,
              isGodRay: true,
              rayX: winX,
              rayTopY: winY,
              rayBotY: bottomY - 6,
            });
          }
        } else if (s.mode === 'scavenge') {
          // 수색지 깨진 벽 구멍 빛
          const holeX = backLeftX + backW * 0.24;
          const holeY = backTopY + backH * 0.2;
          ctx.fillStyle = '#cfe4f7';
          ctx.beginPath();
          ctx.moveTo(holeX, holeY + 10);
          ctx.lineTo(holeX + 18, holeY);
          ctx.lineTo(holeX + 42, holeY + 6);
          ctx.lineTo(holeX + 36, holeY + 28);
          ctx.lineTo(holeX + 8, holeY + 32);
          ctx.closePath();
          ctx.fill();
          lights.push({
            x: holeX + 20,
            y: holeY + 16,
            radius: 135,
            color: '#dbeafe',
            alpha: 0.65,
            floor: f,
            isGodRay: true,
            rayX: holeX,
            rayTopY: holeY,
            rayBotY: bottomY - 6,
          });
        }
      }

      // 층간 사다리/계단
      for (let f = 0; f < floorsCount - 1; f++) {
        const sx = padX + (stairXList[f] ?? 0.5) * bW;
        const yBot = getFloorBottomY(f) - 7;
        const yTop = getFloorBottomY(f + 1) - 7;
        ctx.strokeStyle = '#36302a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx - 18, yBot);
        ctx.lineTo(sx + 18, yTop);
        ctx.moveTo(sx - 4, yBot);
        ctx.lineTo(sx + 32, yTop);
        ctx.stroke();
        ctx.lineWidth = 2.2;
        for (let st = 1; st < 8; st++) {
          const p = st / 8;
          const px = sx - 18 + p * 36;
          const py = yBot + (yTop - yBot) * p;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + 14, py);
          ctx.stroke();
        }
      }

      // ==========================================================
      // [4. 디테일한 가구·잔해·설비 아트]
      // ==========================================================
      if (s.mode === 'shelter' && s.facilities) {
        const sh = building as (typeof SHELTER_LIST)[number];

        // 파쇄 가능한 가구 (명암 + 디테일 있는 실루엣 아트)
        for (const fn of s.facilities.furnitureNodes || []) {
          if (fn.salvaged) continue;
          const fx = padX + fn.x * bW;
          const fy = getFloorBottomY(fn.floor) - 8;

          if (fn.kind === 'wardrobe') {
            ctx.fillStyle = '#33251b';
            ctx.fillRect(fx - 15, fy - 44, 30, 44);
            ctx.fillStyle = '#241912';
            ctx.fillRect(fx - 17, fy - 47, 34, 4); // 상단 크라운 몰딩
            ctx.strokeStyle = '#140e0a';
            ctx.lineWidth = 1.3;
            ctx.strokeRect(fx - 12, fy - 40, 10, 34);
            ctx.strokeRect(fx + 2, fy - 40, 10, 34);
          } else if (fn.kind === 'bookshelf') {
            ctx.fillStyle = '#2d2118';
            ctx.fillRect(fx - 16, fy - 36, 32, 36);
            ctx.strokeStyle = '#17110d';
            ctx.strokeRect(fx - 16, fy - 36, 32, 36);
            for (let row = 0; row < 3; row++) {
              const sy = fy - 10 - row * 10;
              ctx.fillStyle = '#17110d';
              ctx.fillRect(fx - 15, sy, 30, 2);
              ctx.fillStyle = '#4f463d';
              ctx.fillRect(fx - 12, sy - 7, 4, 7);
              ctx.fillRect(fx - 7, sy - 6, 3, 6);
              ctx.fillRect(fx + 3, sy - 7, 5, 7);
            }
          } else if (fn.kind === 'table') {
            // 흰 천이 덮인 테이블
            ctx.fillStyle = '#2a2018';
            ctx.fillRect(fx - 15, fy - 14, 3, 14);
            ctx.fillRect(fx + 12, fy - 14, 3, 14);
            ctx.fillStyle = '#9aa3ad';
            ctx.beginPath();
            ctx.moveTo(fx - 19, fy - 18);
            ctx.lineTo(fx + 19, fy - 18);
            ctx.lineTo(fx + 21, fy - 7);
            ctx.quadraticCurveTo(fx + 10, fy - 10, fx, fy - 6);
            ctx.quadraticCurveTo(fx - 10, fy - 10, fx - 21, fy - 7);
            ctx.closePath();
            ctx.fill();
          } else {
            // 철제 선반 + 잔해 파편
            ctx.fillStyle = '#2c313b';
            ctx.fillRect(fx - 14, fy - 32, 28, 32);
            ctx.fillStyle = '#161920';
            ctx.fillRect(fx - 12, fy - 28, 24, 9);
            ctx.fillRect(fx - 12, fy - 15, 24, 10);
          }
        }

        // 핫스팟 설비 디테일
        for (const hs of sh.hotspots) {
          const hx = padX + hs.x * bW;
          const hy = getFloorBottomY(hs.floor) - 8;

          if (hs.actionType === 'campfire') {
            // 벽돌 화덕 + 통나무 + 부서진 파편
            ctx.fillStyle = '#23262e';
            ctx.beginPath();
            ctx.ellipse(hx, hy, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#3f2a1d';
            ctx.fillRect(hx - 12, hy - 7, 24, 5);
            if (s.facilities.campfireLit && s.facilities.campfireFuel > 0) {
              const fh = 18 + Math.sin(t * 14) * 3.5;
              ctx.fillStyle = '#ff9d42';
              ctx.beginPath();
              ctx.moveTo(hx - 11, hy - 5);
              ctx.quadraticCurveTo(hx, hy - 5 - fh, hx + 11, hy - 5);
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.moveTo(hx - 5, hy - 5);
              ctx.quadraticCurveTo(hx, hy - 5 - fh * 0.65, hx + 5, hy - 5);
              ctx.fill();
            }
          } else if (hs.actionType === 'radio') {
            ctx.fillStyle = '#2d231b';
            ctx.fillRect(hx - 16, hy - 16, 32, 16);
            ctx.fillStyle = '#343b46';
            ctx.fillRect(hx - 10, hy - 25, 20, 9);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(hx + 7, hy - 25);
            ctx.lineTo(hx + 10, hy - 39);
            ctx.stroke();
            if (s.facilities.radioBattery > 0) {
              ctx.fillStyle = '#ff9d42';
              ctx.fillRect(hx - 7, hy - 22, 5, 2.5);
            }
          } else if (hs.actionType === 'bed') {
            ctx.fillStyle = '#21242c';
            ctx.fillRect(hx - 24, hy - 18, 3, 18); // 침대 헤드보드
            ctx.fillRect(hx + 21, hy - 12, 3, 12);
            ctx.fillStyle = s.facilities.bedLevel > 0 ? '#373e4d' : '#262a34';
            ctx.fillRect(hx - 21, hy - 11, 42, 7);
          } else if (hs.actionType === 'generator') {
            ctx.fillStyle = s.facilities.generatorState === 'repaired' ? '#2c3d35' : '#2e2424';
            ctx.fillRect(hx - 16, hy - 20, 32, 20);
            ctx.strokeStyle = s.facilities.generatorRunning ? '#ff9d42' : '#525b6b';
            ctx.strokeRect(hx - 16, hy - 20, 32, 20);
          } else if (hs.actionType === 'trap') {
            // 부서진 목재 파편 + 철사/못 함정 잔해 더미
            ctx.fillStyle = '#26211d';
            ctx.beginPath();
            ctx.moveTo(hx - 18, hy);
            ctx.lineTo(hx - 8, hy - 12);
            ctx.lineTo(hx + 6, hy - 10);
            ctx.lineTo(hx + 18, hy);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = '#2a241f';
            ctx.fillRect(hx - 17, hy - 18, 34, 18);
          }
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        const exitX = padX + 24;
        const exitY = getFloorBottomY(0) - 8;
        ctx.fillStyle = '#14532d';
        ctx.fillRect(exitX - 12, exitY - 48, 24, 48);
        ctx.strokeStyle = '#34d399';
        ctx.strokeRect(exitX - 12, exitY - 48, 24, 48);

        for (const nd of sc.nodes) {
          const nx = padX + nd.x * bW;
          const ny = getFloorBottomY(nd.floor) - 8;
          ctx.fillStyle = nd.searched ? '#1d2027' : '#2e3440';
          ctx.fillRect(nx - 15, ny - 20, 30, 20);
          ctx.strokeStyle = nd.searched ? '#2b2f3a' : nd.isClueNode || nd.isMutantLoreNode ? '#f59e0b' : '#64748b';
          ctx.strokeRect(nx - 15, ny - 20, 30, 20);
        }

        for (const en of sc.enemies) {
          if (en.resolved) continue;
          const ex = padX + en.x * bW;
          const ey = getFloorBottomY(en.floor) - 8;
          const distToLight = lights[0] ? Math.hypot(ex - lights[0].x, ey - lights[0].y) : 999;
          const rim = Math.max(0.16, 1 - distToLight / 170);
          const rimSide: 1 | -1 = lights[0] && lights[0].x >= ex ? 1 : -1;

          drawCharcoalCharacter(
            ctx,
            ex,
            ey,
            'adult_male',
            en.dir,
            'idle',
            t,
            rim,
            rimSide,
            en.kind === 'mutant' ? '#a3e635' : '#f87171',
            en.kind
          );
        }
      }

      // ==========================================================
      // [5. 사실적인 7.5등신 캐릭터 렌더링 (조명 곱셈 레이어 전/후)]
      // ==========================================================
      const computeClimbVisualPos = () => {
        const scAnim = stairClimbRef.current;
        if (!scAnim) return null;
        const sx = padX + (stairXList[scAnim.stairIdx] ?? 0.5) * bW;
        const p = scAnim.progress;
        const xFrom = scAnim.toFloor > scAnim.fromFloor ? sx - 18 : sx + 18;
        const xTo = scAnim.toFloor > scAnim.fromFloor ? sx + 18 : sx - 18;
        const yFrom = getFloorBottomY(scAnim.fromFloor) - 8;
        const yTo = getFloorBottomY(scAnim.toFloor) - 8;
        return {
          x: xFrom + (xTo - xFrom) * p,
          y: yFrom + (yTo - yFrom) * p,
          facing: scAnim.facing,
        };
      };

      const climbPos = computeClimbVisualPos();

      if (s.mode === 'shelter') {
        const sh = building as (typeof SHELTER_LIST)[number];
        const fireX = sh.campfirePos.x;
        const fireFloor = sh.campfirePos.floor;

        for (const m of s.members) {
          let mx = padX + m.x * bW;
          let my = getFloorBottomY(m.floor) - 8;
          let facing = m.facing;
          let animToUse = m.animState;

          if (m.isMainControl && climbPos) {
            mx = climbPos.x;
            my = climbPos.y;
            facing = climbPos.facing;
            animToUse = 'climb';
          } else if (m.isMainControl && s.activeWork) {
            animToUse = 'work';
          } else if (
            !m.isMainControl &&
            m.bodyType !== 'injured_female' &&
            m.floor === fireFloor &&
            Math.abs(m.x - fireX) < 0.14 &&
            s.facilities?.campfireLit
          ) {
            animToUse = 'sit_fire';
          }

          let bestRim = 0.1;
          let bestSide: 1 | -1 = facing;
          let bestColor = '#ff9d42';
          for (const lt of lights) {
            const d = Math.hypot(mx - lt.x, my - 35 - lt.y);
            const strength = Math.max(0, 1 - d / lt.radius) * 0.95;
            if (strength > bestRim) {
              bestRim = strength;
              bestSide = lt.x >= mx ? 1 : -1;
              bestColor = lt.isGodRay ? '#e0f2fe' : '#ff9d42';
            }
          }

          drawCharcoalCharacter(
            ctx,
            mx,
            my,
            m.bodyType,
            facing,
            animToUse,
            t,
            bestRim,
            bestSide,
            bestColor,
            undefined,
            m.isMainControl && s.activeWork?.kind === 'salvage' ? 'axe' : 'none'
          );
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        const mainMember = s.members.find((m) => m.id === sc.scavengerId) || s.members[0];
        let px = padX + sc.playerX * bW;
        let py = getFloorBottomY(sc.playerFloor) - 8;
        let facing = sc.playerFacing;
        let animToUse = sc.playerAnim;

        if (climbPos) {
          px = climbPos.x;
          py = climbPos.y;
          facing = climbPos.facing;
          animToUse = 'climb';
        } else if (s.activeWork) {
          animToUse = 'work';
        }

        drawCharcoalCharacter(
          ctx,
          px,
          py,
          mainMember?.bodyType || 'adult_male',
          facing,
          animToUse,
          t,
          sc.flashlightOn ? 0.85 : 0.25,
          facing,
          '#ffbd69'
        );
      }

      // ==========================================================
      // [3. 다중 레이어 볼류메트릭 조명 (globalCompositeOperation = 'multiply')]
      // ==========================================================
      const lc = lightCanvasRef.current;
      if (lc) {
        const lctx = lc.getContext('2d');
        if (lctx) {
          lctx.globalCompositeOperation = 'source-over';
          // 바깥 하늘은 맑게 남기고 건물 내부만 깊은 어둠으로 덮음
          lctx.fillStyle = '#d4dde6';
          lctx.fillRect(0, 0, W, H);
          lctx.fillStyle = '#15181f';
          lctx.fillRect(padX, padTop, bW, bH);

          lctx.globalCompositeOperation = 'lighter';
          for (const lt of lights) {
            const grad = lctx.createRadialGradient(lt.x, lt.y, 4, lt.x, lt.y, lt.radius);
            if (lt.isGodRay) {
              grad.addColorStop(0, 'rgba(235, 245, 255, 0.95)');
              grad.addColorStop(0.55, 'rgba(186, 215, 245, 0.48)');
              grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            } else {
              grad.addColorStop(0, 'rgba(255, 175, 85, 0.95)');
              grad.addColorStop(0.45, 'rgba(255, 145, 55, 0.48)');
              grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            }
            lctx.fillStyle = grad;
            lctx.beginPath();
            lctx.arc(lt.x, lt.y, lt.radius, 0, Math.PI * 2);
            lctx.fill();

            // 창문/벽 구멍에서 실내 바닥으로 사선으로 쏟아지는 빛줄기(God Ray)
            if (lt.isGodRay && lt.rayX !== undefined && lt.rayTopY !== undefined && lt.rayBotY !== undefined) {
              const beamGrad = lctx.createLinearGradient(lt.rayX, lt.rayTopY, lt.rayX - 85, lt.rayBotY);
              beamGrad.addColorStop(0, 'rgba(240, 248, 255, 0.85)');
              beamGrad.addColorStop(1, 'rgba(200, 225, 250, 0.05)');
              lctx.fillStyle = beamGrad;
              lctx.beginPath();
              lctx.moveTo(lt.rayX, lt.rayTopY);
              lctx.lineTo(lt.rayX + 36, lt.rayTopY);
              lctx.lineTo(lt.rayX - 42, lt.rayBotY);
              lctx.lineTo(lt.rayX - 96, lt.rayBotY);
              lctx.closePath();
              lctx.fill();
            }
          }

          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.drawImage(lc, 0, 0);
          ctx.restore();
        }
      }

      // God Ray 사선 빛 먼지(Screen/Additive 블룸)
      ctx.save();
      for (const lt of lights) {
        if (lt.isGodRay && lt.rayX !== undefined && lt.rayTopY !== undefined && lt.rayBotY !== undefined) {
          const g = ctx.createLinearGradient(lt.rayX, lt.rayTopY, lt.rayX - 85, lt.rayBotY);
          g.addColorStop(0, 'rgba(235, 245, 255, 0.22)');
          g.addColorStop(1, 'rgba(235, 245, 255, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(lt.rayX, lt.rayTopY);
          ctx.lineTo(lt.rayX + 36, lt.rayTopY);
          ctx.lineTo(lt.rayX - 42, lt.rayBotY);
          ctx.lineTo(lt.rayX - 96, lt.rayBotY);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();

      // ==========================================================
      // [1. 순수 검정(#000000) 칠흑 액자 외벽 & 층간 슬래브 마감]
      // ==========================================================
      ctx.fillStyle = '#000000';
      // 좌/우 두꺼운 외벽 기둥
      ctx.fillRect(padX - 8, padTop - 4, 10, bH + 8);
      ctx.fillRect(padX + bW - 2, padTop - 4, 10, bH + 8);
      // 층간 두꺼운 검정 슬래브
      for (let f = 0; f <= floorsCount; f++) {
        const sy = getFloorBottomY(f) - 5;
        ctx.fillRect(padX - 8, sy, bW + 16, 8);
      }

      // ==========================================================
      // [UI 오버레이: 클릭 목표 링, 인터랙션 프롬프트, 작업 진행 게이지]
      // ==========================================================
      if (clickTargetRef.current) {
        const ct = clickTargetRef.current;
        const tx = padX + ct.x * bW;
        const ty = getFloorBottomY(ct.floor) - 8;
        ctx.strokeStyle = 'rgba(255, 157, 66, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 8 + Math.sin(t * 8) * 2, 3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (s.mode === 'shelter' && s.facilities) {
        const sh = building as (typeof SHELTER_LIST)[number];
        const main = s.members.find((m) => m.isMainControl);
        for (const fn of s.facilities.furnitureNodes || []) {
          if (fn.salvaged) continue;
          const fx = padX + fn.x * bW;
          const fy = getFloorBottomY(fn.floor) - 8;
          if (main && main.floor === fn.floor && Math.abs(main.x - fn.x) < 0.085) {
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(fx, fy - 48, 3.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef3c7';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${fn.label}`, fx, fy - 56);
            ctx.textAlign = 'left';
          }
        }
        for (const hs of sh.hotspots) {
          const hx = padX + hs.x * bW;
          const hy = getFloorBottomY(hs.floor) - 8;
          const isNear = main && main.floor === hs.floor && Math.abs(main.x - hs.x) < 0.095;
          if (isNear || s.activeHotspotId === hs.id) {
            ctx.fillStyle = '#ff9d42';
            ctx.beginPath();
            ctx.arc(hx, hy - 40, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef3c7';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${hs.label}`, hx, hy - 48);
            ctx.textAlign = 'left';
          }
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        const exitX = padX + 24;
        const exitY = getFloorBottomY(0) - 8;
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('탈출구', exitX - 13, exitY - 52);

        for (const nd of sc.nodes) {
          if (nd.searched) continue;
          const nx = padX + nd.x * bW;
          const ny = getFloorBottomY(nd.floor) - 8;
          ctx.fillStyle = nd.isClueNode || nd.isMutantLoreNode ? '#fbbf24' : '#ff9d42';
          ctx.beginPath();
          ctx.arc(nx, ny - 25, 3.2, 0, Math.PI * 2);
          ctx.fill();
          if (nd.floor === sc.playerFloor && Math.abs(nd.x - sc.playerX) < 0.095) {
            ctx.fillStyle = '#fef3c7';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${nd.label}`, nx, ny - 34);
            ctx.textAlign = 'left';
          }
        }
        for (const en of sc.enemies) {
          if (en.resolved) continue;
          if (en.floor === sc.playerFloor && Math.abs(en.x - sc.playerX) < 0.095) {
            const ex = padX + en.x * bW;
            const ey = getFloorBottomY(en.floor) - 8;
            ctx.fillStyle = en.kind === 'survivor' ? '#93c5fd' : '#fca5a5';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${en.name}`, ex, ey - 86);
            ctx.textAlign = 'left';
          }
        }
      }

      // 실시간 작업 게이지 오버레이
      if (s.activeWork) {
        const cx =
          s.mode === 'shelter'
            ? padX + (s.members.find((m) => m.isMainControl)?.x ?? 0.5) * bW
            : padX + (s.scavenge?.playerX ?? 0.3) * bW;
        const cy =
          s.mode === 'shelter'
            ? getFloorBottomY(s.members.find((m) => m.isMainControl)?.floor ?? 0) - 8
            : getFloorBottomY(s.scavenge?.playerFloor ?? 0) - 8;

        const bw = 88;
        const bh = 7;
        const bx = cx - bw / 2;
        const by = cy - 94;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
        ctx.fillRect(bx - 3, by - 16, bw + 6, 27);
        ctx.strokeStyle = '#ff9d42';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(bx - 3, by - 16, bw + 6, 27);

        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${s.activeWork.label} ${Math.round(s.activeWork.progress)}%`, cx, by - 5);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#272a34';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#ff9d42';
        ctx.fillRect(bx, by, (bw * Math.max(0, Math.min(100, s.activeWork.progress))) / 100, bh);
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
    if (stateRef.current.activeWork) return;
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

    const padX = 56;
    const padTop = 44;
    const padBottom = 22;
    const bW = canvas.width - padX * 2;
    const bH = canvas.height - padTop - padBottom;
    const floorH = bH / building.floors;

    const normX = Math.max(0.06, Math.min(0.94, (clickX - padX) / bW));
    const clickedFloor = Math.max(
      0,
      Math.min(building.floors - 1, Math.floor((canvas.height - padBottom - clickY) / floorH))
    );

    if (s.mode === 'shelter') {
      const sh = building as (typeof SHELTER_LIST)[number];
      const hitFurn = s.facilities?.furnitureNodes?.find(
        (fn) => !fn.salvaged && fn.floor === clickedFloor && Math.abs(fn.x - normX) < 0.08
      );
      if (hitFurn) {
        clickTargetRef.current = { floor: clickedFloor, x: hitFurn.x, furniture: hitFurn };
        return;
      }
      const hit = sh.hotspots.find(
        (h) => h.floor === clickedFloor && Math.abs(h.x - normX) < 0.08
      );
      clickTargetRef.current = {
        floor: clickedFloor,
        x: hit ? hit.x : normX,
        hotspot: hit,
      };
    } else if (s.mode === 'scavenge' && s.scavenge) {
      const sc = s.scavenge;
      if (clickedFloor === 0 && normX < 0.14) {
        clickTargetRef.current = { floor: 0, x: 0.1, exit: true };
        return;
      }
      const hitEnemy = sc.enemies.find(
        (en) => !en.resolved && en.floor === clickedFloor && Math.abs(en.x - normX) < 0.085
      );
      if (hitEnemy) {
        clickTargetRef.current = { floor: clickedFloor, x: hitEnemy.x, enemy: hitEnemy };
        return;
      }
      const hitNode = sc.nodes.find(
        (nd) => !nd.searched && nd.floor === clickedFloor && Math.abs(nd.x - normX) < 0.085
      );
      clickTargetRef.current = {
        floor: clickedFloor,
        x: hitNode ? hitNode.x : normX,
        node: hitNode,
      };
    }
  };

  return (
    <canvas
      ref={canvasRef}
      width={720}
      height={390}
      onClick={handleCanvasClick}
      className="w-full h-auto block rounded-xl border border-black bg-[#090a0d] cursor-pointer touch-none"
    />
  );
}
