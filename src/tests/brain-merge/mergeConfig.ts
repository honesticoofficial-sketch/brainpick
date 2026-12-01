export interface MergeItemSpec {
  level: number;
  name: string;
  shortLabel: string;
  radius: number;
  mergeScore: number;
  bgLight: string;
  bgDark: string;
  borderColor: string;
  accentColor: string;
  iconKey: string;
}

export const BOARD_WIDTH = 360;
export const BOARD_HEIGHT = 500;
export const SPAWN_Y = 44;
export const DEADLINE_Y = 92;

export const MERGE_ITEMS: MergeItemSpec[] = [
  {
    level: 1,
    name: '작은 생각',
    shortLabel: '생각',
    radius: 15,
    mergeScore: 4,
    bgLight: '#dbeafe',
    bgDark: '#60a5fa',
    borderColor: '#2563eb',
    accentColor: '#1e3a8a',
    iconKey: 'sparkles',
  },
  {
    level: 2,
    name: '메모',
    shortLabel: '메모',
    radius: 20,
    mergeScore: 8,
    bgLight: '#d1fae5',
    bgDark: '#34d399',
    borderColor: '#059669',
    accentColor: '#064e3b',
    iconKey: 'file-text',
  },
  {
    level: 3,
    name: '아이디어 전구',
    shortLabel: '전구',
    radius: 26,
    mergeScore: 14,
    bgLight: '#fef08a',
    bgDark: '#facc15',
    borderColor: '#ca8a04',
    accentColor: '#713f12',
    iconKey: 'lightbulb',
  },
  {
    level: 4,
    name: '돋보기',
    shortLabel: '탐구',
    radius: 33,
    mergeScore: 22,
    bgLight: '#fed7aa',
    bgDark: '#fb923c',
    borderColor: '#ea580c',
    accentColor: '#7c2d12',
    iconKey: 'search',
  },
  {
    level: 5,
    name: '나침반',
    shortLabel: '방향',
    radius: 40,
    mergeScore: 34,
    bgLight: '#fecdd3',
    bgDark: '#fb7185',
    borderColor: '#e11d48',
    accentColor: '#881337',
    iconKey: 'compass',
  },
  {
    level: 6,
    name: '퍼즐 큐브',
    shortLabel: '퍼즐',
    radius: 48,
    mergeScore: 50,
    bgLight: '#e9d5ff',
    bgDark: '#c084fc',
    borderColor: '#9333ea',
    accentColor: '#581c87',
    iconKey: 'grid',
  },
  {
    level: 7,
    name: '지식 백과',
    shortLabel: '백과',
    radius: 56,
    mergeScore: 72,
    bgLight: '#c7d2fe',
    bgDark: '#818cf8',
    borderColor: '#4f46e5',
    accentColor: '#312e81',
    iconKey: 'book-open',
  },
  {
    level: 8,
    name: '칩셋',
    shortLabel: '칩셋',
    radius: 65,
    mergeScore: 100,
    bgLight: '#a5f3fc',
    bgDark: '#22d3ee',
    borderColor: '#0891b2',
    accentColor: '#164e63',
    iconKey: 'cpu',
  },
  {
    level: 9,
    name: '신경망',
    shortLabel: '신경망',
    radius: 74,
    mergeScore: 140,
    bgLight: '#a7f3d0',
    bgDark: '#10b981',
    borderColor: '#047857',
    accentColor: '#022c22',
    iconKey: 'network',
  },
  {
    level: 10,
    name: 'AI 코어',
    shortLabel: 'AI코어',
    radius: 84,
    mergeScore: 200,
    bgLight: '#fbcfe8',
    bgDark: '#ec4899',
    borderColor: '#be185d',
    accentColor: '#831843',
    iconKey: 'atom',
  },
  {
    level: 11,
    name: '슈퍼 브레인',
    shortLabel: '슈퍼뇌',
    radius: 95,
    mergeScore: 350,
    bgLight: '#fef3c7',
    bgDark: '#f59e0b',
    borderColor: '#b45309',
    accentColor: '#451a03',
    iconKey: 'brain',
  },
];

export const MAX_SPAWN_LEVEL = 5; // 1~5단계만 드롭됨

export function pickRandomSpawnLevel(): number {
  const weights = [32, 26, 20, 14, 8];
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i + 1;
  }
  return 1;
}

/** 캔버스 위에 단계별 벡터 심볼과 입체 원형 오브젝트 그리기 */
export function drawMergeOrb(
  ctx: CanvasRenderingContext2D,
  item: MergeItemSpec,
  x: number,
  y: number,
  angle: number,
  scale = 1,
  alpha = 1
) {
  const r = item.radius * scale;
  if (r <= 1) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 입체 원형 그라데이션
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  grad.addColorStop(0, item.bgLight);
  grad.addColorStop(0.75, item.bgDark);
  grad.addColorStop(1, item.borderColor);

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = Math.max(1.5, r * 0.055);
  ctx.strokeStyle = item.borderColor;
  ctx.stroke();

  // 상단 광택 하이라이트
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.35, r * 0.32, r * 0.16, -0.45, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fill();

  // 중앙 단계별 심볼 (이모지 대신 깔끔한 벡터 도형)
  ctx.strokeStyle = item.accentColor;
  ctx.fillStyle = item.accentColor;
  ctx.lineWidth = Math.max(1.4, r * 0.065);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const s = r * 0.44;
  switch (item.level) {
    case 1: {
      // 작은 생각: 4각 반짝임 별
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(0, 0, s, 0);
      ctx.quadraticCurveTo(0, 0, 0, s);
      ctx.quadraticCurveTo(0, 0, -s, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s);
      ctx.fill();
      break;
    }
    case 2: {
      // 메모: 둥근 메모장 + 가로줄
      const w = s * 1.25;
      const h = s * 1.4;
      ctx.strokeRect(-w / 2, -h / 2, w, h);
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, -h * 0.15);
      ctx.lineTo(w * 0.28, -h * 0.15);
      ctx.moveTo(-w * 0.28, h * 0.15);
      ctx.lineTo(w * 0.2, h * 0.15);
      ctx.stroke();
      break;
    }
    case 3: {
      // 아이디어 전구
      ctx.beginPath();
      ctx.arc(0, -s * 0.15, s * 0.58, Math.PI * 0.8, Math.PI * 2.2);
      ctx.lineTo(s * 0.26, s * 0.55);
      ctx.lineTo(-s * 0.26, s * 0.55);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, s * 0.78);
      ctx.lineTo(s * 0.22, s * 0.78);
      ctx.stroke();
      break;
    }
    case 4: {
      // 돋보기
      ctx.beginPath();
      ctx.arc(-s * 0.15, -s * 0.15, s * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.22, s * 0.22);
      ctx.lineTo(s * 0.72, s * 0.72);
      ctx.stroke();
      break;
    }
    case 5: {
      // 나침반
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.48);
      ctx.lineTo(s * 0.24, 0);
      ctx.lineTo(0, s * 0.48);
      ctx.lineTo(-s * 0.24, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 6: {
      // 퍼즐 큐브 (2x2 격자)
      const q = s * 0.65;
      ctx.strokeRect(-q, -q, q * 2, q * 2);
      ctx.beginPath();
      ctx.moveTo(0, -q);
      ctx.lineTo(0, q);
      ctx.moveTo(-q, 0);
      ctx.lineTo(q, 0);
      ctx.stroke();
      break;
    }
    case 7: {
      // 지식 백과 (펼친 책)
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.45);
      ctx.quadraticCurveTo(-s * 0.45, -s * 0.7, -s * 0.85, -s * 0.4);
      ctx.lineTo(-s * 0.85, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.45, s * 0.3, 0, s * 0.55);
      ctx.quadraticCurveTo(s * 0.45, s * 0.3, s * 0.85, s * 0.55);
      ctx.lineTo(s * 0.85, -s * 0.4);
      ctx.quadraticCurveTo(s * 0.45, -s * 0.7, 0, -s * 0.45);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.45);
      ctx.lineTo(0, s * 0.55);
      ctx.stroke();
      break;
    }
    case 8: {
      // 칩셋 (CPU)
      const c = s * 0.58;
      ctx.strokeRect(-c, -c, c * 2, c * 2);
      ctx.fillRect(-c * 0.38, -c * 0.38, c * 0.76, c * 0.76);
      ctx.beginPath();
      for (const offset of [-c * 0.45, c * 0.45]) {
        ctx.moveTo(offset, -c);
        ctx.lineTo(offset, -c * 1.42);
        ctx.moveTo(offset, c);
        ctx.lineTo(offset, c * 1.42);
        ctx.moveTo(-c, offset);
        ctx.lineTo(-c * 1.42, offset);
        ctx.moveTo(c, offset);
        ctx.lineTo(c * 1.42, offset);
      }
      ctx.stroke();
      break;
    }
    case 9: {
      // 신경망 (연결된 노드 삼각형 + 중심)
      const pts: [number, number][] = [
        [0, -s * 0.75],
        [-s * 0.7, s * 0.5],
        [s * 0.7, s * 0.5],
      ];
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.closePath();
      ctx.stroke();
      for (const [px, py] of pts) {
        ctx.beginPath();
        ctx.arc(px, py, s * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, s * 0.1, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 10: {
      // AI 코어 (교차 궤도 + 중심 코어)
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.85, s * 0.34, 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.85, s * 0.34, -0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 11:
    default: {
      // 슈퍼 브레인 (왕관 + 빛나는 중심)
      ctx.beginPath();
      ctx.moveTo(-s * 0.78, s * 0.42);
      ctx.lineTo(-s * 0.85, -s * 0.35);
      ctx.lineTo(-s * 0.35, s * 0.05);
      ctx.lineTo(0, -s * 0.65);
      ctx.lineTo(s * 0.35, s * 0.05);
      ctx.lineTo(s * 0.85, -s * 0.35);
      ctx.lineTo(s * 0.78, s * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.75, s * 0.64);
      ctx.lineTo(s * 0.75, s * 0.64);
      ctx.stroke();
      break;
    }
  }

  // 4단계 이상은 하단에 짧은 라벨, 1~3단계는 숫자 표기로 직관성 강화
  if (item.level >= 4) {
    ctx.font = `800 ${Math.max(10, Math.round(r * 0.24))}px "Noto Sans KR", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = item.accentColor;
    ctx.fillText(item.shortLabel, 0, r * 0.62);
  } else if (item.level >= 2) {
    ctx.font = `800 ${Math.max(8, Math.round(r * 0.32))}px "Noto Sans KR", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = item.accentColor;
    ctx.fillText(`${item.level}`, 0, r * 0.64);
  }

  ctx.restore();
}
