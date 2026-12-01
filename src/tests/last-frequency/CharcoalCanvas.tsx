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
  onMovePlayer: (
    nextFloor: number,
    nextX: number,
    facing: 1 | -1,
    moving: boolean,
    climbing: boolean
  ) => void;
  onInteractHotspot?: (hotspot: HotspotDef) => void;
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
  node?: ScavengeNode;
  enemy?: ScavengeEnemy;
  exit?: boolean;
}

function getCharacterPose(
  anim: CharacterAnimState,
  t: number,
  facing: 1 | -1
): JointPose {
  if (anim === 'walk') {
    const phase = t * 7.6;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    return {
      torsoLean: 0.09 * facing,
      hipShiftY: Math.abs(c) * 2.4,
      coatSway: s * 0.14,
      armLUpper: s * 0.44,
      armLLower: s * 0.44 - 0.32 * facing,
      armRUpper: -s * 0.44,
      armRLower: -s * 0.44 - 0.32 * facing,
      legLUpper: -s * 0.48,
      legLLower: -s * 0.48 + (s > 0 ? 0.52 * facing : 0.12 * facing),
      legRUpper: s * 0.48,
      legRLower: s * 0.48 + (s < 0 ? 0.52 * facing : 0.12 * facing),
    };
  }
  if (anim === 'climb') {
    const phase = t * 6.8;
    const s = Math.sin(phase);
    return {
      torsoLean: 0.19 * facing,
      hipShiftY: Math.abs(s) * 2.8,
      coatSway: s * 0.08,
      armLUpper: -0.55 * facing + s * 0.35,
      armLLower: -1.05 * facing + s * 0.25,
      armRUpper: -0.55 * facing - s * 0.35,
      armRLower: -1.05 * facing - s * 0.25,
      legLUpper: s * 0.58,
      legLLower: s * 0.2 + 0.62 * facing,
      legRUpper: -s * 0.58,
      legRLower: -s * 0.2 + 0.62 * facing,
    };
  }
  if (anim === 'sit_fire') {
    const breathe = Math.sin(t * 2.2) * 0.03;
    return {
      torsoLean: 0.24 * facing,
      hipShiftY: 16,
      coatSway: 0.05 * facing,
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
    const swing = Math.sin(t * 8.5) * 0.4;
    return {
      torsoLean: 0.2 * facing,
      hipShiftY: 3.5,
      coatSway: 0.06 * facing,
      armLUpper: -0.45 * facing,
      armLLower: -1.05 * facing,
      armRUpper: (-0.75 + swing) * facing,
      armRLower: (-1.38 + swing * 1.15) * facing,
      legLUpper: 0.16,
      legLLower: 0.16,
      legRUpper: -0.2,
      legRLower: -0.08,
    };
  }
  if (anim === 'sneak') {
    const phase = t * 5.0;
    const s = Math.sin(phase);
    return {
      torsoLean: 0.3 * facing,
      hipShiftY: 8 + Math.abs(s) * 1.6,
      coatSway: s * 0.08,
      armLUpper: -0.62 * facing,
      armLLower: -1.18 * facing,
      armRUpper: s * 0.25,
      armRLower: -0.35 * facing,
      legLUpper: -s * 0.4,
      legLLower: 0.4 * facing,
      legRUpper: s * 0.4,
      legRLower: 0.4 * facing,
    };
  }
  const idleBreathe = Math.sin(t * 1.7) * 0.025;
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

/**
 * 테이퍼드 옷감·부츠 다각형 그리기 (졸라맨 선 대신 실제 옷 입은 팔다리 볼륨)
 */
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

  // 목탄 스케치 주름선
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x1 + dx * 0.25, y1 + dy * 0.25);
  ctx.lineTo(x1 + dx * 0.72, y1 + dy * 0.72);
  ctx.stroke();

  if (highlightColor) {
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x1 + rimSide * r1 * 0.9, y1);
    ctx.lineTo(x2 + rimSide * r2 * 0.9, y2);
    ctx.stroke();
  }
}

/**
 * <This War of Mine> 스타일 목탄화 음영 캐릭터 (옷 주름, 프로필 얼굴, 머리카락, 부츠, 림라이트)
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
  isEnemyKind?: 'raider' | 'survivor' | 'mutant'
) {
  ctx.save();

  // 접지 그림자
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, groundY, bodyType === 'injured_female' ? 34 : 13, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // 중상 입은 엄마: 목탄 스케치 매트리스 + 담요 + 붕대
  if (bodyType === 'injured_female') {
    // 원목 침대 프레임 & 매트리스
    ctx.fillStyle = '#1b1d24';
    ctx.fillRect(x - 34, groundY - 10, 68, 8);
    ctx.strokeStyle = '#3f4554';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - 34, groundY - 10, 68, 8);
    ctx.fillStyle = '#292d38';
    ctx.fillRect(x - 32, groundY - 15, 15, 6);

    const breathe = Math.sin(t * 1.9) * 1.1;

    // 얼굴 측면
    ctx.fillStyle = '#2a2d37';
    ctx.beginPath();
    ctx.ellipse(x - 22, groundY - 17, 5.2, 4.4, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4b5263';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 헝클어진 머리카락 & 이마 붕대
    ctx.fillStyle = '#14161c';
    ctx.beginPath();
    ctx.arc(x - 24, groundY - 18, 4.5, Math.PI * 0.6, Math.PI * 1.85);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x - 25, groundY - 21, 7.5, 2.5);

    // 두꺼운 목탄 담요 주름
    ctx.fillStyle = '#222631';
    ctx.beginPath();
    ctx.moveTo(x - 16, groundY - 12);
    ctx.quadraticCurveTo(x - 4, groundY - 22 - breathe, x + 12, groundY - 18 - breathe * 0.5);
    ctx.lineTo(x + 30, groundY - 13);
    ctx.lineTo(x + 30, groundY - 9);
    ctx.lineTo(x - 16, groundY - 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#474e5e';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 담요 위 팔 & 붕대
    drawTaperedSegment(ctx, x - 12, groundY - 15, 2.8, x - 2, groundY - 12, 2.3, '#cbd5e1', '#64748b');

    if (rimIntensity > 0.08) {
      ctx.strokeStyle = rimColor;
      ctx.globalAlpha = Math.min(0.85, rimIntensity * 0.85);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 26, groundY - 20);
      ctx.quadraticCurveTo(x - 3, groundY - 23 - breathe, x + 28, groundY - 13);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 체형별 7~7.5등신 실사 치수
  let headRx = 4.5;
  let headRy = 5.3;
  let torsoLen = 24;
  let thighLen = 17.5;
  let shinLen = 17.5;
  let upperArmLen = 13.5;
  let forearmLen = 12.5;
  let chestW = 7.4;
  let waistW = 5.8;
  let thighW = 4.2;
  let calfW = 3.1;
  let armW = 3.2;
  let coatExtra = 6; // 코트/점퍼 자락 길이

  let coatColor = '#252934';
  let coatShade = '#191c24';
  let pantsColor = '#1c2029';
  let contourColor = '#474f60';
  const hairColor = '#14161c';

  if (bodyType === 'adult_male') {
    headRx = 4.6;
    headRy = 5.5;
    torsoLen = 25;
    thighLen = 18;
    shinLen = 18;
    upperArmLen = 14.5;
    forearmLen = 13;
    chestW = 8.4;
    waistW = 6.6;
    thighW = 4.7;
    calfW = 3.5;
    armW = 3.7;
    coatExtra = 5;
    coatColor = '#272b36';
    coatShade = '#1a1d26';
    pantsColor = '#1b1f29';
  } else if (bodyType === 'adult_female') {
    headRx = 4.3;
    headRy = 5.0;
    torsoLen = 22.5;
    thighLen = 16.5;
    shinLen = 16.5;
    upperArmLen = 12.5;
    forearmLen = 11.5;
    chestW = 6.5;
    waistW = 5.1;
    thighW = 3.8;
    calfW = 2.8;
    armW = 2.8;
    coatExtra = 11; // 트렌치 코트
    coatColor = '#2b2630';
    coatShade = '#1d1922';
    pantsColor = '#191c24';
  } else if (bodyType === 'teen_male') {
    headRx = 4.1;
    headRy = 4.8;
    torsoLen = 20.5;
    thighLen = 15.5;
    shinLen = 15.5;
    upperArmLen = 12;
    forearmLen = 11;
    chestW = 6.0;
    waistW = 4.8;
    thighW = 3.5;
    calfW = 2.6;
    armW = 2.7;
    coatExtra = 3;
    coatColor = '#232936';
    coatShade = '#171b24';
  } else if (bodyType === 'child_female') {
    headRx = 3.8;
    headRy = 4.2;
    torsoLen = 13.5;
    thighLen = 9.5;
    shinLen = 9.5;
    upperArmLen = 7.8;
    forearmLen = 7.2;
    chestW = 4.8;
    waistW = 4.2;
    thighW = 2.8;
    calfW = 2.1;
    armW = 2.2;
    coatExtra = 5;
    coatColor = '#312c38';
    coatShade = '#211d26';
  }

  if (isEnemyKind === 'mutant') {
    chestW = 9.0;
    upperArmLen = 17.5;
    forearmLen = 16.5;
    coatColor = '#1f261d';
    coatShade = '#131712';
    pantsColor = '#161b15';
    contourColor = '#4d7c0f';
  } else if (isEnemyKind === 'raider') {
    coatColor = '#2c2023';
    coatShade = '#1a1214';
    contourColor = '#7f1d1d';
  }

  const pose = getCharacterPose(anim, t, facing);
  const hipY = groundY - (thighLen + shinLen) + pose.hipShiftY;
  const shoulderX = x + Math.sin(pose.torsoLean) * torsoLen;
  const shoulderY = hipY - Math.cos(pose.torsoLean) * torsoLen;
  const neckX = shoulderX + Math.sin(pose.torsoLean) * 3;
  const neckY = shoulderY - Math.cos(pose.torsoLean) * 3;
  const headX = neckX + facing * 0.8 + Math.sin(pose.torsoLean) * headRy;
  const headY = neckY - Math.cos(pose.torsoLean) * headRy;

  const rimHex = rimIntensity > 0.14 ? rimColor : undefined;

  // Helper: 다리 + 부츠 그리기
  const drawLegWithBoot = (
    hipOffset: number,
    ang1: number,
    ang2: number,
    isFront: boolean
  ) => {
    const hx = x + hipOffset;
    const kx = hx + Math.sin(ang1) * thighLen;
    const ky = hipY + Math.cos(ang1) * thighLen;
    const ax = kx + Math.sin(ang2) * shinLen;
    const ay = ky + Math.cos(ang2) * shinLen;

    const legFill = isFront ? pantsColor : '#151820';
    drawTaperedSegment(
      ctx,
      hx,
      hipY,
      thighW,
      kx,
      ky,
      calfW + 0.5,
      legFill,
      contourColor,
      isFront ? rimHex : undefined,
      rimSide
    );
    drawTaperedSegment(
      ctx,
      kx,
      ky,
      calfW + 0.3,
      ax,
      ay - 2,
      calfW * 0.82,
      legFill,
      contourColor,
      isFront ? rimHex : undefined,
      rimSide
    );

    // 묵직한 부츠 실루엣
    ctx.fillStyle = '#111318';
    ctx.strokeStyle = contourColor;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(ax - facing * 2.8, ay - 2.5);
    ctx.lineTo(ax + facing * 6.5, ay - 1);
    ctx.lineTo(ax + facing * 6.8, ay + 1.8);
    ctx.lineTo(ax - facing * 3.2, ay + 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  // Helper: 옷 입은 팔 + 손 그리기
  const drawClothedArm = (
    shOffset: number,
    ang1: number,
    ang2: number,
    isFront: boolean
  ) => {
    const sx = shoulderX + shOffset;
    const sy = shoulderY + 3.5;
    const ex = sx + Math.sin(ang1) * upperArmLen;
    const ey = sy + Math.cos(ang1) * upperArmLen;
    const wx = ex + Math.sin(ang2) * forearmLen;
    const wy = ey + Math.cos(ang2) * forearmLen;

    const sleeveFill = isFront ? coatColor : coatShade;
    drawTaperedSegment(
      ctx,
      sx,
      sy,
      armW,
      ex,
      ey,
      armW * 0.86,
      sleeveFill,
      contourColor,
      isFront ? rimHex : undefined,
      rimSide
    );
    drawTaperedSegment(
      ctx,
      ex,
      ey,
      armW * 0.84,
      wx,
      wy,
      armW * 0.68,
      sleeveFill,
      contourColor,
      isFront ? rimHex : undefined,
      rimSide
    );

    // 손/장갑 실루엣
    ctx.fillStyle = '#3b373a';
    ctx.beginPath();
    ctx.arc(wx, wy + 1, armW * 0.68, 0, Math.PI * 2);
    ctx.fill();
    return { wx, wy };
  };

  // 1) 뒤쪽 팔 & 뒤쪽 다리
  drawClothedArm(-facing * 2.2, pose.armLUpper, pose.armLLower, false);
  drawLegWithBoot(-facing * 1.8, pose.legLUpper, pose.legLLower, false);

  // 2) 조력자/아빠/생존자 등 뒤 배낭 실루엣
  if (bodyType === 'adult_male' || bodyType === 'teen_male' || isEnemyKind === 'survivor') {
    const bx = shoulderX - facing * (chestW + 1.2);
    ctx.fillStyle = '#1b1e26';
    ctx.strokeStyle = contourColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx - (facing === 1 ? 6 : 0), shoulderY + 2, 6.5, torsoLen * 0.72, 2.5);
    ctx.fill();
    ctx.stroke();
  }

  // 3) 코트/재킷 상체 볼륨 (깃, 주머니, 하단 자락 흔들림)
  ctx.fillStyle = coatColor;
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(shoulderX - chestW * 0.88, shoulderY);
  ctx.quadraticCurveTo(shoulderX, shoulderY - 3, shoulderX + chestW * 0.88, shoulderY);
  ctx.lineTo(x + waistW + coatExtra * 0.25 + pose.coatSway * 10, hipY + coatExtra);
  ctx.lineTo(x - waistW - coatExtra * 0.25 + pose.coatSway * 10, hipY + coatExtra);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 코트 음영 절반 & 목탄 해칭 주름
  ctx.fillStyle = coatShade;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(shoulderX - facing * chestW * 0.85, shoulderY);
  ctx.lineTo(x - facing * (waistW + coatExtra * 0.2), hipY + coatExtra);
  ctx.lineTo(x, hipY + coatExtra);
  ctx.closePath();
  ctx.fill();

  // 재킷 카라 / 스카프
  ctx.fillStyle = bodyType === 'adult_female' ? '#3d3442' : '#323746';
  ctx.beginPath();
  ctx.ellipse(neckX, shoulderY + 1.5, chestW * 0.56, 3.2, pose.torsoLean, 0, Math.PI * 2);
  ctx.fill();

  // 4) 앞쪽 다리 & 앞쪽 팔
  drawLegWithBoot(facing * 1.8, pose.legRUpper, pose.legRLower, true);
  const frontHand = drawClothedArm(facing * 2.0, pose.armRUpper, pose.armRLower, true);

  // 5) 사실적인 7.5등신 측면 얼굴 + 머리카락/모자/무기
  // 목
  ctx.fillStyle = '#2d2b30';
  ctx.fillRect(neckX - 2, neckY - 3, 4, 5);

  // 두상 + 코/턱 라인 측면 프로필
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(pose.torsoLean * 0.7);
  ctx.fillStyle = '#333138';
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 코 돌출 & 턱 윤곽
  ctx.fillStyle = '#333138';
  ctx.beginPath();
  ctx.moveTo(facing * headRx * 0.85, -1);
  ctx.lineTo(facing * (headRx + 1.8), 0.8);
  ctx.lineTo(facing * headRx * 0.8, 2.2);
  ctx.closePath();
  ctx.fill();

  // 캐릭터별 머리카락 / 모자 / 후드 디테일
  ctx.fillStyle = hairColor;
  if (bodyType === 'adult_male') {
    // 비니 모자 + 턱수염 음영
    ctx.beginPath();
    ctx.ellipse(-facing * 0.4, -headRy * 0.48, headRx + 0.6, headRy * 0.62, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f2128';
    ctx.fillRect(-headRx - 0.5, -headRy * 0.55, headRx * 2 + 1, 2.3);
  } else if (bodyType === 'adult_female') {
    // 뒤로 묶은 헤어 번 + 앞머리
    ctx.beginPath();
    ctx.arc(-facing * (headRx + 1.6), -1, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-facing * 0.8, -headRy * 0.35, headRx + 0.4, headRy * 0.68, 0, Math.PI * 0.85, Math.PI * 2.1);
    ctx.fill();
  } else if (bodyType === 'teen_male') {
    // 앞머리 덮인 청소년 헤어
    ctx.beginPath();
    ctx.ellipse(0, -headRy * 0.35, headRx + 0.7, headRy * 0.68, 0, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
  } else if (bodyType === 'child_female') {
    // 어린아이 털모자 방울
    ctx.beginPath();
    ctx.ellipse(0, -headRy * 0.45, headRx + 0.5, headRy * 0.65, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, -headRy - 1.2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isEnemyKind === 'mutant') {
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.arc(facing * 2.2, -0.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 어린 딸 손에 든 작은 곰인형 실루엣 / 약탈자 쇠파이프
  if (bodyType === 'child_female') {
    ctx.fillStyle = '#3a3330';
    ctx.beginPath();
    ctx.arc(frontHand.wx + facing * 1.5, frontHand.wy + 3.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (isEnemyKind === 'raider') {
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(frontHand.wx, frontHand.wy);
    ctx.lineTo(frontHand.wx + facing * 14, frontHand.wy - 10);
    ctx.stroke();
  }

  // 6) 광원(모닥불·전등·손전등) 방향 림 라이트 하이라이트
  if (rimIntensity > 0.1) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.92, rimIntensity);
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.6;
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
  const clickTargetRef = useRef<ClickTarget | null>(null);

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

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let stairCooldown = 0;

    const triggerInteraction = (s: typeof stateRef.current) => {
      if (s.mode === 'shelter') {
        const shelter = SHELTER_LIST.find((sh) => sh.id === s.shelterId) || SHELTER_LIST[0];
        const main = s.members.find((m) => m.isMainControl);
        if (!main) return;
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
        clickTargetRef.current = null; // 수동 키보드 입력 시 클릭 자동 이동 해제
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
      if (!stillMoving && !clickTargetRef.current) {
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

      const building =
        s.mode === 'shelter'
          ? SHELTER_LIST.find((sh) => sh.id === s.shelterId) || SHELTER_LIST[0]
          : SCAVENGE_LOCATIONS.find((l) => l.id === s.scavenge?.locationId) || SCAVENGE_LOCATIONS[0];

      const floorsCount = building.floors;
      const stairXList = building.stairX;

      // 1) 이동 업데이트 (키보드 우선, 없으면 클릭 목표 지점까지 계단 타고 자연스럽게 걸어감)
      const keys = keysRef.current;
      const moveLeft = keys.has('a') || keys.has('arrowleft');
      const moveRight = keys.has('d') || keys.has('arrowright');
      const moveUp = keys.has('w') || keys.has('arrowup');
      const moveDown = keys.has('s') || keys.has('arrowdown');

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

      if (moveLeft || moveRight || moveUp || moveDown) {
        let nextX = curX;
        let nextFloor = curFloor;
        let facing: 1 | -1 = curFacing;
        let moving = false;
        let climbing = false;

        if (moveLeft) {
          nextX = Math.max(0.06, curX - dt * 0.32);
          facing = -1;
          moving = true;
        } else if (moveRight) {
          nextX = Math.min(0.94, curX + dt * 0.32);
          facing = 1;
          moving = true;
        }

        if (stairCooldown <= 0 && (moveUp || moveDown)) {
          if (moveUp && curFloor < floorsCount - 1) {
            const sx = stairXList[curFloor] ?? 0.5;
            if (Math.abs(curX - sx) < 0.14) {
              nextFloor = curFloor + 1;
              nextX = sx;
              climbing = true;
              stairCooldown = 0.36;
            }
          } else if (moveDown && curFloor > 0) {
            const sx = stairXList[curFloor - 1] ?? 0.5;
            if (Math.abs(curX - sx) < 0.14) {
              nextFloor = curFloor - 1;
              nextX = sx;
              climbing = true;
              stairCooldown = 0.36;
            }
          }
        }
        if (moving || climbing) {
          s.onMovePlayer(nextFloor, nextX, facing, moving, climbing);
        }
      } else if (clickTargetRef.current) {
        const target = clickTargetRef.current;
        const speed = 0.32 * dt;

        if (curFloor !== target.floor) {
          const goingUp = target.floor > curFloor;
          const stairIdx = goingUp ? curFloor : curFloor - 1;
          const sx = stairXList[stairIdx] ?? 0.5;
          const dx = sx - curX;

          if (Math.abs(dx) > 0.025) {
            const facing: 1 | -1 = dx < 0 ? -1 : 1;
            const step = Math.sign(dx) * Math.min(Math.abs(dx), speed);
            s.onMovePlayer(curFloor, curX + step, facing, true, false);
          } else if (stairCooldown <= 0) {
            const nextF = goingUp ? curFloor + 1 : curFloor - 1;
            s.onMovePlayer(nextF, sx, curFacing, false, true);
            stairCooldown = 0.34;
          }
        } else {
          const dx = target.x - curX;
          if (Math.abs(dx) > 0.018) {
            const facing: 1 | -1 = dx < 0 ? -1 : 1;
            const step = Math.sign(dx) * Math.min(Math.abs(dx), speed);
            s.onMovePlayer(curFloor, curX + step, facing, true, false);
          } else {
            clickTargetRef.current = null;
            s.onMovePlayer(curFloor, target.x, curFacing, false, false);
            if (target.hotspot && s.onInteractHotspot) s.onInteractHotspot(target.hotspot);
            else if (target.node && s.onInteractNode) s.onInteractNode(target.node);
            else if (target.enemy && s.onInteractEnemy) s.onInteractEnemy(target.enemy);
            else if (target.exit && s.onExitScavenge) s.onExitScavenge();
          }
        }
      }

      // 2) 목탄화 하늘 & 잿빛 빗줄기 배경
      ctx.fillStyle = '#090a0d';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 28; i++) {
        const rx = ((i * 73 + t * 42) % (W + 40)) - 20;
        const ry = (i * 47 + t * 92) % H;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 13);
        ctx.stroke();
      }

      const padX = 48;
      const padTop = 26;
      const padBottom = 20;
      const bW = W - padX * 2;
      const bH = H - padTop - padBottom;
      const floorH = bH / floorsCount;
      const getFloorBottomY = (f: number) => H - padBottom - f * floorH;

      // 건물 단면도 외벽
      ctx.fillStyle = '#111318';
      ctx.fillRect(padX, padTop, bW, bH);
      ctx.strokeStyle = '#333846';
      ctx.lineWidth = 3;
      ctx.strokeRect(padX, padTop, bW, bH);

      // 지붕 파손 들보 & 목탄 스케치
      ctx.strokeStyle = '#2c313d';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(padX - 8, padTop);
      ctx.lineTo(padX + bW * 0.32, padTop - 11);
      ctx.lineTo(padX + bW * 0.68, padTop - 5);
      ctx.lineTo(padX + bW + 10, padTop);
      ctx.stroke();

      interface LightSource {
        x: number;
        y: number;
        radius: number;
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
            radius: 185 * flicker,
            alpha: 0.44,
            floor: sh.campfirePos.floor,
          });
        }
        if (s.facilities.generatorRunning && s.facilities.generatorFuel > 0) {
          for (let f = 0; f < floorsCount; f++) {
            lights.push({
              x: padX + bW * 0.5,
              y: getFloorBottomY(f) - floorH + 16,
              radius: 150,
              alpha: 0.25,
              floor: f,
            });
          }
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        const px = padX + sc.playerX * bW;
        const py = getFloorBottomY(sc.playerFloor) - 42;
        lights.push({
          x: sc.flashlightOn ? px + sc.playerFacing * 40 : px,
          y: py,
          radius: sc.flashlightOn ? 165 : 64,
          alpha: sc.flashlightOn ? 0.36 : 0.14,
          floor: sc.playerFloor,
        });
      }

      // 각 층 목탄 벽지 균열·벽돌·바닥선·창문·조명
      for (let f = 0; f < floorsCount; f++) {
        const bottomY = getFloorBottomY(f);
        const topY = bottomY - floorH;

        ctx.fillStyle = f % 2 === 0 ? '#14161c' : '#171920';
        ctx.fillRect(padX + 2, topY + 2, bW - 4, floorH - 4);

        // 목탄 벽면 균열/벽돌 질감
        ctx.strokeStyle = 'rgba(255,255,255,0.035)';
        ctx.lineWidth = 1;
        for (let hx = padX + 20; hx < padX + bW - 20; hx += 36) {
          ctx.beginPath();
          ctx.moveTo(hx, topY + 8);
          ctx.lineTo(hx + ((f * 13 + hx) % 7) - 3, bottomY - 8);
          ctx.stroke();
        }
        // 노출 벽돌 조각 디테일
        ctx.fillStyle = 'rgba(255,255,255,0.025)';
        ctx.fillRect(padX + 60 + f * 40, topY + floorH * 0.35, 16, 6);
        ctx.fillRect(padX + 78 + f * 40, topY + floorH * 0.35, 12, 6);

        // 국소 주황빛 조명(#ff9d42)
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

        // 층 슬래브
        ctx.fillStyle = '#242833';
        ctx.fillRect(padX, bottomY - 5, bW, 5);

        ctx.fillStyle = 'rgba(148, 163, 184, 0.58)';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(building.floorLabels[f] || `${f + 1}F`, padX + 8, topY + 15);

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
            ctx.fillStyle = '#4a3827';
            ctx.fillRect(winX - 2, winY + 4, 30, 5);
            ctx.fillRect(winX - 2, winY + 14, 30, 5);
            ctx.fillRect(winX - 2, winY + 24, 30, 5);
          } else {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.beginPath();
            ctx.moveTo(winX + 4, winY + 4);
            ctx.lineTo(winX + 16, winY + 18);
            ctx.lineTo(winX + 8, winY + 30);
            ctx.stroke();
          }
        }
      }

      // 층간 계단
      for (let f = 0; f < floorsCount - 1; f++) {
        const sx = padX + (stairXList[f] ?? 0.5) * bW;
        const yBot = getFloorBottomY(f) - 5;
        const yTop = getFloorBottomY(f + 1) - 5;
        ctx.strokeStyle = '#474e5e';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx - 16, yBot);
        ctx.lineTo(sx + 16, yTop);
        ctx.stroke();
        for (let st = 1; st < 6; st++) {
          const p = st / 6;
          const px = sx - 16 + p * 32;
          const py = yBot + (yTop - yBot) * p;
          ctx.beginPath();
          ctx.moveTo(px - 6, py);
          ctx.lineTo(px + 6, py);
          ctx.stroke();
        }
      }

      // 클릭 목표 지점 은은한 바닥 링
      if (clickTargetRef.current) {
        const ct = clickTargetRef.current;
        const tx = padX + ct.x * bW;
        const ty = getFloorBottomY(ct.floor) - 5;
        ctx.strokeStyle = 'rgba(255, 157, 66, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 8 + Math.sin(t * 8) * 2, 3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3) 은신처 가구/핫스팟 또는 수색지 오브젝트
      if (s.mode === 'shelter' && s.facilities) {
        const sh = building as (typeof SHELTER_LIST)[number];
        const main = s.members.find((m) => m.isMainControl);

        for (const hs of sh.hotspots) {
          const hx = padX + hs.x * bW;
          const hy = getFloorBottomY(hs.floor) - 5;
          const isNear = main && main.floor === hs.floor && Math.abs(main.x - hs.x) < 0.095;
          const isSelected = s.activeHotspotId === hs.id;

          if (hs.actionType === 'campfire') {
            ctx.fillStyle = '#3b281c';
            ctx.fillRect(hx - 15, hy - 5, 30, 5);
            if (s.facilities.campfireLit && s.facilities.campfireFuel > 0) {
              const fh = 15 + Math.sin(t * 14) * 3;
              ctx.fillStyle = '#ff9d42';
              ctx.beginPath();
              ctx.moveTo(hx - 10, hy - 4);
              ctx.quadraticCurveTo(hx, hy - 4 - fh, hx + 10, hy - 4);
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.moveTo(hx - 5, hy - 4);
              ctx.quadraticCurveTo(hx, hy - 4 - fh * 0.62, hx + 5, hy - 4);
              ctx.fill();
              // 불티 파티클
              for (let eIdx = 0; eIdx < 3; eIdx++) {
                const ey = hy - 14 - ((t * 18 + eIdx * 11) % 24);
                const ex = hx + Math.sin(t * 4 + eIdx * 2) * 6;
                ctx.fillStyle = 'rgba(255, 180, 90, 0.7)';
                ctx.fillRect(ex, ey, 1.8, 1.8);
              }
            }
          } else if (hs.actionType === 'radio') {
            ctx.fillStyle = '#282c36';
            ctx.fillRect(hx - 14, hy - 14, 28, 14);
            ctx.fillStyle = '#3f4654';
            ctx.fillRect(hx - 9, hy - 22, 18, 8);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(hx + 6, hy - 22);
            ctx.lineTo(hx + 9, hy - 35);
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
            ctx.fillStyle = s.facilities.generatorState === 'repaired' ? '#2c3e35' : '#2b2424';
            ctx.fillRect(hx - 14, hy - 18, 28, 18);
            ctx.strokeStyle = s.facilities.generatorRunning ? '#ff9d42' : '#4b5563';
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

          if (isNear || isSelected) {
            ctx.fillStyle = 'rgba(255, 157, 66, 0.94)';
            ctx.beginPath();
            ctx.arc(hx, hy - 38, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef3c7';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${hs.label}`, hx, hy - 46);
            ctx.textAlign = 'left';
          }
        }
      } else if (s.mode === 'scavenge' && s.scavenge) {
        const sc = s.scavenge;
        const exitX = padX + 22;
        const exitY = getFloorBottomY(0) - 5;
        ctx.fillStyle = '#14532d';
        ctx.fillRect(exitX - 12, exitY - 46, 24, 46);
        ctx.strokeStyle = '#34d399';
        ctx.strokeRect(exitX - 12, exitY - 46, 24, 46);
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('탈출구', exitX - 13, exitY - 50);

        for (const nd of sc.nodes) {
          const nx = padX + nd.x * bW;
          const ny = getFloorBottomY(nd.floor) - 5;
          const isNear =
            !nd.searched && nd.floor === sc.playerFloor && Math.abs(nd.x - sc.playerX) < 0.095;

          ctx.fillStyle = nd.searched ? '#1b1d24' : '#2e3440';
          ctx.fillRect(nx - 14, ny - 18, 28, 18);
          ctx.strokeStyle = nd.searched
            ? '#2b2f3a'
            : nd.isClueNode || nd.isMutantLoreNode
            ? '#f59e0b'
            : '#64748b';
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

        for (const en of sc.enemies) {
          if (en.resolved) continue;
          const ex = padX + en.x * bW;
          const ey = getFloorBottomY(en.floor) - 5;
          const distToLight = lights[0] ? Math.hypot(ex - lights[0].x, ey - lights[0].y) : 999;
          const rim = Math.max(0.14, 1 - distToLight / 170);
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

          const isNear = en.floor === sc.playerFloor && Math.abs(en.x - sc.playerX) < 0.095;
          if (isNear) {
            ctx.fillStyle = en.kind === 'survivor' ? '#93c5fd' : '#fca5a5';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`[E] ${en.name}`, ex, ey - 84);
            ctx.textAlign = 'left';
          }
        }
      }

      // 4) 아군·주인공 목탄화 캐릭터 렌더링
      if (s.mode === 'shelter') {
        const sh = building as (typeof SHELTER_LIST)[number];
        const fireX = sh.campfirePos.x;
        const fireFloor = sh.campfirePos.floor;

        for (const m of s.members) {
          const mx = padX + m.x * bW;
          const my = getFloorBottomY(m.floor) - 5;

          // 비조종 가족(딸 등)이 모닥불 근처면 따뜻하게 쪼그려 손 쬐는 모션
          let animToUse = m.animState;
          if (
            !m.isMainControl &&
            m.bodyType !== 'injured_female' &&
            m.floor === fireFloor &&
            Math.abs(m.x - fireX) < 0.14 &&
            s.facilities?.campfireLit
          ) {
            animToUse = 'sit_fire';
          }

          let bestRim = 0.08;
          let bestSide: 1 | -1 = m.facing;
          for (const lt of lights) {
            const d = Math.hypot(mx - lt.x, my - 35 - lt.y);
            const strength = Math.max(0, 1 - d / lt.radius) * 0.95;
            if (strength > bestRim) {
              bestRim = strength;
              bestSide = lt.x >= mx ? 1 : -1;
            }
          }

          drawCharcoalCharacter(
            ctx,
            mx,
            my,
            m.bodyType,
            m.facing,
            animToUse,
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

        if (sc.flashlightOn) {
          ctx.save();
          const grad = ctx.createLinearGradient(px, py - 44, px + sc.playerFacing * 155, py - 44);
          grad.addColorStop(0, 'rgba(255, 157, 66, 0.34)');
          grad.addColorStop(1, 'rgba(255, 157, 66, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(px + sc.playerFacing * 8, py - 46);
          ctx.lineTo(px + sc.playerFacing * 155, py - 78);
          ctx.lineTo(px + sc.playerFacing * 155, py - 10);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        drawCharcoalCharacter(
          ctx,
          px,
          py,
          mainMember?.bodyType || 'adult_male',
          sc.playerFacing,
          sc.playerAnim,
          t,
          sc.flashlightOn ? 0.8 : 0.2,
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
      Math.min(building.floors - 1, Math.floor((canvas.height - padBottom - clickY) / floorH))
    );

    if (s.mode === 'shelter') {
      const sh = building as (typeof SHELTER_LIST)[number];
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
      height={380}
      onClick={handleCanvasClick}
      className="w-full h-auto block rounded-xl border border-zinc-800 bg-[#090a0d] cursor-pointer touch-none"
    />
  );
}
