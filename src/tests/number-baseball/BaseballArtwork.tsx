interface Point {
  x: number;
  y: number;
}

function quadPoint(p0: Point, p1: Point, p2: Point, t: number): Point {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

function quadTangent(p0: Point, p1: Point, p2: Point, t: number): Point {
  const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

function buildChevronStitches(
  p0: Point,
  p1: Point,
  p2: Point,
  count: number,
  halfWidth: number,
  chevronLag: number
): string[] {
  const paths: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = 0.09 + (i / (count - 1)) * 0.82;
    const pt = quadPoint(p0, p1, p2, t);
    const tan = quadTangent(p0, p1, p2, t);
    const norm = { x: -tan.y, y: tan.x };

    const leftX = (pt.x - norm.x * halfWidth - tan.x * chevronLag).toFixed(2);
    const leftY = (pt.y - norm.y * halfWidth - tan.y * chevronLag).toFixed(2);
    const midX = (pt.x + tan.x * (chevronLag * 0.45)).toFixed(2);
    const midY = (pt.y + tan.y * (chevronLag * 0.45)).toFixed(2);
    const rightX = (pt.x + norm.x * halfWidth - tan.x * chevronLag).toFixed(2);
    const rightY = (pt.y + norm.y * halfWidth - tan.y * chevronLag).toFixed(2);

    paths.push(`M ${leftX} ${leftY} L ${midX} ${midY} L ${rightX} ${rightY}`);
  }
  return paths;
}

const LEFT_P0: Point = { x: 25, y: 12 };
const LEFT_P1: Point = { x: 48, y: 50 };
const LEFT_P2: Point = { x: 25, y: 88 };

const RIGHT_P0: Point = { x: 75, y: 12 };
const RIGHT_P1: Point = { x: 52, y: 50 };
const RIGHT_P2: Point = { x: 75, y: 88 };

const LEFT_STITCHES = buildChevronStitches(LEFT_P0, LEFT_P1, LEFT_P2, 10, 4.1, 3.2);
const RIGHT_STITCHES = buildChevronStitches(RIGHT_P0, RIGHT_P1, RIGHT_P2, 10, 4.1, 3.2);

/**
 * 3D 구형 음영·가죽 패널·V형 겹실밥이 적용된 야구공 SVG
 */
export function ProBaseballSVG({
  className = 'w-6 h-6',
  idPrefix = 'nb-ball',
}: {
  className?: string;
  idPrefix?: string;
}) {
  const clipId = `${idPrefix}-clip`;
  const sphereGradId = `${idPrefix}-sphere`;
  const glossGradId = `${idPrefix}-gloss`;
  const rimGradId = `${idPrefix}-rim`;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="43" />
        </clipPath>
        <radialGradient id={sphereGradId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#f5f3ee" />
          <stop offset="82%" stopColor="#d6d3cb" />
          <stop offset="100%" stopColor="#94a3b8" />
        </radialGradient>
        <radialGradient id={glossGradId} cx="32%" cy="25%" r="36%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={rimGradId} cx="50%" cy="50%" r="50%">
          <stop offset="82%" stopColor="#0f172a" stopOpacity="0" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.22" />
        </radialGradient>
      </defs>

      {/* 기본 구형 가죽 바디 */}
      <circle cx="50" cy="50" r="43" fill={`url(#${sphereGradId})`} />

      <g clipPath={`url(#${clipId})`}>
        {/* 입체 음영 오버레이 */}
        <circle cx="50" cy="50" r="43" fill={`url(#${rimGradId})`} />
        <ellipse cx="36" cy="30" rx="22" ry="15" fill={`url(#${glossGradId})`} />

        {/* 가죽 솔기 홈 그림자 */}
        <path
          d="M 25 12 Q 48 50 25 88"
          fill="none"
          stroke="#94a3b8"
          strokeOpacity="0.45"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M 75 12 Q 52 50 75 88"
          fill="none"
          stroke="#94a3b8"
          strokeOpacity="0.45"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* 빨간 실밥 센터 라인 */}
        <path
          d="M 25 12 Q 48 50 25 88"
          fill="none"
          stroke="#b91c1c"
          strokeWidth="1.2"
          strokeOpacity="0.7"
        />
        <path
          d="M 75 12 Q 52 50 75 88"
          fill="none"
          stroke="#b91c1c"
          strokeWidth="1.2"
          strokeOpacity="0.7"
        />

        {/* V자 쉐브론 겹실밥 (그림자 + 밝은 레드 실) */}
        {LEFT_STITCHES.map((d, i) => (
          <g key={`ls-${i}`}>
            <path
              d={d}
              fill="none"
              stroke="#7f1d1d"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={d}
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}
        {RIGHT_STITCHES.map((d, i) => (
          <g key={`rs-${i}`}>
            <path
              d={d}
              fill="none"
              stroke="#7f1d1d"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={d}
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </g>

      {/* 외곽선 마감 */}
      <circle cx="50" cy="50" r="43" fill="none" stroke="#94a3b8" strokeOpacity="0.55" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * 입체 원통 그라데이션 나무 배트 + 야구공 엠블럼 SVG
 */
export function ProBatAndBallSVG({
  className = 'w-12 h-12',
  idPrefix = 'nb-emblem',
}: {
  className?: string;
  idPrefix?: string;
}) {
  const batGradId = `${idPrefix}-bat`;
  const batDarkGradId = `${idPrefix}-bat-dark`;
  const gripGradId = `${idPrefix}-grip`;
  const ballClipId = `${idPrefix}-ball-clip`;
  const ballSphereId = `${idPrefix}-ball-sphere`;

  return (
    <svg viewBox="0 0 140 140" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={batGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="28%" stopColor="#f59e0b" />
          <stop offset="48%" stopColor="#fef3c7" />
          <stop offset="76%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={batDarkGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#78350f" />
          <stop offset="35%" stopColor="#d97706" />
          <stop offset="52%" stopColor="#fde68a" />
          <stop offset="80%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={gripGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="45%" stopColor="#334155" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <clipPath id={ballClipId}>
          <circle cx="70" cy="86" r="28" />
        </clipPath>
        <radialGradient id={ballSphereId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#f5f3ee" />
          <stop offset="84%" stopColor="#d6d3cb" />
          <stop offset="100%" stopColor="#94a3b8" />
        </radialGradient>
      </defs>

      {/* 뒤쪽 배트 1 */}
      <g transform="translate(70, 68) rotate(-42)">
        {/* 배트 전체 실루엣 */}
        <path
          d="M -6.2 -54 C -6.2 -58 6.2 -58 6.2 -54 L 5.6 -18 C 5.2 -6 2.8 8 2.8 22 L 2.8 48 L 5.2 51.5 C 5.6 54 -5.6 54 -5.2 51.5 L -2.8 48 L -2.8 22 C -2.8 8 -5.2 -6 -5.6 -18 Z"
          fill={`url(#${batDarkGradId})`}
          stroke="#451a03"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
        {/* 나뭇결 링 */}
        <path d="M -3.5 -44 Q 0 -30 -3 -16" fill="none" stroke="#78350f" strokeOpacity="0.28" strokeWidth="0.9" />
        <path d="M 2.5 -40 Q 0 -24 2.5 -10" fill="none" stroke="#78350f" strokeOpacity="0.24" strokeWidth="0.9" />
        {/* 배럴 포인트 링 */}
        <rect x="-4.4" y="-8" width="8.8" height="3" rx="1" fill="#b91c1c" />
        {/* 블랙 그립 테이프 */}
        <path
          d="M -2.9 18 L 2.9 18 L 2.9 48 L -2.9 48 Z"
          fill={`url(#${gripGradId})`}
        />
        <path
          d="M -2.9 22 L 2.9 25 M -2.9 28 L 2.9 31 M -2.9 34 L 2.9 37 M -2.9 40 L 2.9 43"
          stroke="#64748b"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
      </g>

      {/* 앞쪽 배트 2 */}
      <g transform="translate(70, 68) rotate(42)">
        <path
          d="M -6.2 -54 C -6.2 -58 6.2 -58 6.2 -54 L 5.6 -18 C 5.2 -6 2.8 8 2.8 22 L 2.8 48 L 5.2 51.5 C 5.6 54 -5.6 54 -5.2 51.5 L -2.8 48 L -2.8 22 C -2.8 8 -5.2 -6 -5.6 -18 Z"
          fill={`url(#${batGradId})`}
          stroke="#451a03"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
        <path d="M -3 -44 Q 0 -28 -2.5 -14" fill="none" stroke="#78350f" strokeOpacity="0.25" strokeWidth="0.9" />
        <rect x="-4.4" y="-8" width="8.8" height="3" rx="1" fill="#15803d" />
        <path
          d="M -2.9 18 L 2.9 18 L 2.9 48 L -2.9 48 Z"
          fill={`url(#${gripGradId})`}
        />
        <path
          d="M -2.9 22 L 2.9 25 M -2.9 28 L 2.9 31 M -2.9 34 L 2.9 37 M -2.9 40 L 2.9 43"
          stroke="#64748b"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
      </g>

      {/* 공 그림자 */}
      <ellipse cx="70" cy="115" rx="22" ry="5" fill="#0f172a" opacity="0.25" />

      {/* 전경 3D 야구공 */}
      <circle cx="70" cy="86" r="28" fill={`url(#${ballSphereId})`} />
      <g clipPath={`url(#${ballClipId})`}>
        <ellipse cx="60" cy="72" rx="14" ry="9" fill="#ffffff" opacity="0.7" />
        {/* 가죽 패널 곡선 + V자 실밥 */}
        <g transform="translate(42, 58) scale(0.56)">
          <path d="M 25 12 Q 48 50 25 88" fill="none" stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="4.5" />
          <path d="M 75 12 Q 52 50 75 88" fill="none" stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="4.5" />
          <path d="M 25 12 Q 48 50 25 88" fill="none" stroke="#b91c1c" strokeWidth="1.4" strokeOpacity="0.75" />
          <path d="M 75 12 Q 52 50 75 88" fill="none" stroke="#b91c1c" strokeWidth="1.4" strokeOpacity="0.75" />
          {LEFT_STITCHES.map((d, i) => (
            <g key={`ebl-${i}`}>
              <path d={d} fill="none" stroke="#7f1d1d" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d={d} fill="none" stroke="#ef4444" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
          {RIGHT_STITCHES.map((d, i) => (
            <g key={`ebr-${i}`}>
              <path d={d} fill="none" stroke="#7f1d1d" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d={d} fill="none" stroke="#ef4444" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
        </g>
      </g>
      <circle cx="70" cy="86" r="28" fill="none" stroke="#94a3b8" strokeOpacity="0.6" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * 미리보기 카드용 싱글 메이플 배트 SVG (단독 기울임 배치용)
 */
export function ProSingleBatSVG({
  className = 'w-14 h-20',
  idPrefix = 'nb-sbat',
}: {
  className?: string;
  idPrefix?: string;
}) {
  const batGradId = `${idPrefix}-wood`;
  const gripGradId = `${idPrefix}-grip`;

  return (
    <svg viewBox="0 0 60 130" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={batGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="28%" stopColor="#f59e0b" />
          <stop offset="48%" stopColor="#fef3c7" />
          <stop offset="76%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={gripGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="45%" stopColor="#334155" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
      </defs>

      <g transform="translate(30, 65)">
        <path
          d="M -8.5 -54 C -8.5 -59 8.5 -59 8.5 -54 L 7.6 -16 C 7.0 -3 3.6 12 3.6 26 L 3.6 52 L 6.6 56 C 7.2 59 -7.2 59 -6.6 56 L -3.6 52 L -3.6 26 C -3.6 12 -7.0 -3 -7.6 -16 Z"
          fill={`url(#${batGradId})`}
          stroke="#451a03"
          strokeOpacity="0.55"
          strokeWidth="1.1"
        />
        <path d="M -4.2 -46 Q 0 -30 -3.5 -14" fill="none" stroke="#78350f" strokeOpacity="0.28" strokeWidth="1" />
        <path d="M 3.5 -42 Q 0 -24 3 -10" fill="none" stroke="#78350f" strokeOpacity="0.22" strokeWidth="1" />
        <rect x="-6.0" y="-6" width="12" height="3.5" rx="1.2" fill="#dc2626" />
        <path d="M -3.7 22 L 3.7 22 L 3.7 52 L -3.7 52 Z" fill={`url(#${gripGradId})`} />
        <path
          d="M -3.7 26 L 3.7 30 M -3.7 33 L 3.7 37 M -3.7 40 L 3.7 44 M -3.7 47 L 3.7 51"
          stroke="#64748b"
          strokeOpacity="0.6"
          strokeWidth="1.1"
        />
      </g>
    </svg>
  );
}
