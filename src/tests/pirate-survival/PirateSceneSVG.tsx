import type { SceneType, SeaRegionId } from './pirateData';

interface Palette {
  skyTop: string;
  skyBottom: string;
  sunColor: string;
  seaBack: string;
  seaFront: string;
  islandColor: string;
  accent: string;
}

const REGION_PALETTES: Record<SeaRegionId, Palette> = {
  ea: {
    skyTop: '#2c1f3b',
    skyBottom: '#d97757',
    sunColor: '#fcd34d',
    seaBack: '#153243',
    seaFront: '#0f2433',
    islandColor: '#1f2937',
    accent: '#fb923c',
  },
  caribbean: {
    skyTop: '#0369a1',
    skyBottom: '#7dd3fc',
    sunColor: '#fef08a',
    seaBack: '#0d9488',
    seaFront: '#0f766e',
    islandColor: '#134e4a',
    accent: '#fde047',
  },
  south_china: {
    skyTop: '#312e81',
    skyBottom: '#c084fc',
    sunColor: '#fed7aa',
    seaBack: '#1e3a5f',
    seaFront: '#162c47',
    islandColor: '#1e293b',
    accent: '#f43f5e',
  },
  mediterranean: {
    skyTop: '#1d4ed8',
    skyBottom: '#93c5fd',
    sunColor: '#fef9c3',
    seaBack: '#1e40af',
    seaFront: '#172554',
    islandColor: '#334155',
    accent: '#fbbf24',
  },
  indian: {
    skyTop: '#7c2d12',
    skyBottom: '#f59e0b',
    sunColor: '#fef08a',
    seaBack: '#1e3a8a',
    seaFront: '#172554',
    islandColor: '#292524',
    accent: '#fbbf24',
  },
  north_atlantic: {
    skyTop: '#111827',
    skyBottom: '#475569',
    sunColor: '#cbd5e1',
    seaBack: '#1e293b',
    seaFront: '#0f172a',
    islandColor: '#020617',
    accent: '#94a3b8',
  },
};

function renderWesternShip(
  x: number,
  y: number,
  scale = 1,
  tilt = 0,
  broken = false
) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${tilt}) scale(${scale})`}>
      {/* 선체 */}
      <path
        d="M -68 0 L 72 0 L 52 28 L -46 28 Z"
        fill="#3b2314"
        stroke="#1c0f07"
        strokeWidth="2.5"
      />
      <path d="M -56 8 L 62 8" stroke="#78350f" strokeWidth="2" />
      <rect x="-26" y="12" width="7" height="7" fill="#0f172a" />
      <rect x="-4" y="12" width="7" height="7" fill="#0f172a" />
      <rect x="18" y="12" width="7" height="7" fill="#0f172a" />
      {/* 주 돛대 */}
      <line
        x1="-4"
        y1="0"
        x2={broken ? '8' : '-4'}
        y2={broken ? '-46' : '-92'}
        stroke="#27160b"
        strokeWidth="4.5"
      />
      {/* 앞 돛대 */}
      <line x1="34" y1="0" x2="34" y2="-66" stroke="#27160b" strokeWidth="3.5" />
      {/* 돛 */}
      {!broken ? (
        <>
          <path
            d="M -32 -78 Q 10 -65 -32 -22 L 16 -22 Q 44 -55 16 -78 Z"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          <path
            d="M 18 -56 Q 48 -46 18 -16 L 52 -16 Q 68 -38 52 -56 Z"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth="1.5"
          />
          {/* 해적 깃발 */}
          <path d="M -4 -92 L -32 -86 L -4 -80 Z" fill="#0f172a" />
          <circle cx="-13" cy="-86" r="2.2" fill="#f8fafc" />
        </>
      ) : (
        <path
          d="M -22 -42 L 18 -30 L 8 -10 L -26 -14 Z"
          fill="#e2e8f0"
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
      )}
    </g>
  );
}

function renderTurtleShip(x: number, y: number, scale = 1) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* 판옥/귀선 하부 선체 */}
      <path
        d="M -78 4 L 78 4 L 62 30 L -62 30 Z"
        fill="#451a03"
        stroke="#1c0a00"
        strokeWidth="2.5"
      />
      {/* 거북 등껍질 철갑 지붕 */}
      <path
        d="M -66 4 Q 0 -36 66 4 Z"
        fill="#475569"
        stroke="#1e293b"
        strokeWidth="2.5"
      />
      {/* 지붕 위 송곳 */}
      {[-42, -26, -10, 6, 22, 38].map((sx) => (
        <polygon
          key={sx}
          points={`${sx - 3},-12 ${sx},-24 ${sx + 3},-12`}
          fill="#cbd5e1"
        />
      ))}
      {/* 용머리 선수상 + 유황 연기 */}
      <path
        d="M 66 4 L 90 -10 L 82 6 Z"
        fill="#b45309"
        stroke="#451a03"
        strokeWidth="1.5"
      />
      <circle cx="98" cy="-12" r="6" fill="#e2e8f0" opacity="0.7" />
      <circle cx="110" cy="-18" r="8" fill="#cbd5e1" opacity="0.5" />
      {/* 노 */}
      {[-44, -22, 0, 22, 44].map((ox) => (
        <line
          key={ox}
          x1={ox}
          y1="20"
          x2={ox - 12}
          y2="42"
          stroke="#78350f"
          strokeWidth="3"
        />
      ))}
    </g>
  );
}

function renderJunkShip(x: number, y: number, scale = 1) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d="M -62 4 L 66 0 L 48 28 L -46 28 Z"
        fill="#5c2d16"
        stroke="#271105"
        strokeWidth="2.5"
      />
      <line x1="-10" y1="2" x2="-10" y2="-88" stroke="#271105" strokeWidth="4" />
      <line x1="28" y1="2" x2="28" y2="-64" stroke="#271105" strokeWidth="3" />
      {/* 부채꼴 정크 돛 */}
      <path
        d="M -36 -80 L 22 -72 L 16 -14 L -38 -18 Z"
        fill="#fef3c7"
        stroke="#b45309"
        strokeWidth="2"
      />
      {[-62, -46, -30].map((ry) => (
        <line
          key={ry}
          x1="-37"
          y1={ry}
          x2="19"
          y2={ry + 4}
          stroke="#b45309"
          strokeWidth="1.5"
        />
      ))}
      <path
        d="M 14 -58 L 54 -50 L 48 -14 L 12 -16 Z"
        fill="#fde68a"
        stroke="#b45309"
        strokeWidth="1.5"
      />
      {/* 붉은 깃발 */}
      <path d="M -10 -88 L 16 -83 L -10 -78 Z" fill="#dc2626" />
    </g>
  );
}

export default function PirateSceneSVG({
  sceneType,
  regionId,
}: {
  sceneType: SceneType;
  regionId: SeaRegionId;
}) {
  const pal = REGION_PALETTES[regionId] ?? REGION_PALETTES.ea;
  const isStormy = sceneType === 'storm' || sceneType === 'shipwreck';
  const isIndoor = sceneType === 'tavern' || sceneType === 'pardon';
  const isDeath = sceneType === 'ending_death';

  return (
    <div className="w-full aspect-video rounded-2xl overflow-hidden border-2 border-slate-800/80 shadow-md bg-slate-900 relative select-none">
      <svg
        viewBox="0 0 640 360"
        className="w-full h-full block"
        role="img"
        aria-label={`장면 일러스트: ${sceneType}`}
      >
        <defs>
          <linearGradient id={`sky-${regionId}-${sceneType}`} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={isDeath ? '#020617' : isStormy ? '#0f172a' : pal.skyTop}
            />
            <stop
              offset="100%"
              stopColor={isDeath ? '#0f172a' : isStormy ? '#334155' : pal.skyBottom}
            />
          </linearGradient>
          <pattern
            id="woodcut-lines"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(25)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke="rgba(0,0,0,0.08)"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>

        {/* 배경 하늘 또는 실내 */}
        {isIndoor ? (
          <rect width="640" height="360" fill="#1e130c" />
        ) : (
          <rect
            width="640"
            height="360"
            fill={`url(#sky-${regionId}-${sceneType})`}
          />
        )}

        {/* 야외 장면 공통 원경 (태양/해무/다도해) */}
        {!isIndoor && !isDeath && (
          <>
            {!isStormy && (
              <circle
                cx="505"
                cy="95"
                r="42"
                fill={pal.sunColor}
                opacity="0.88"
              />
            )}
            {/* 해역별 원경 실루엣 */}
            {regionId === 'ea' || regionId === 'south_china' ? (
              <g fill={pal.islandColor} opacity="0.72">
                <path d="M 0 245 Q 45 190 95 230 Q 130 205 170 245 Z" />
                <path d="M 480 245 Q 535 178 580 225 Q 615 195 640 245 Z" />
              </g>
            ) : (
              <g fill={pal.islandColor} opacity="0.65">
                <path d="M 30 245 Q 110 212 195 245 Z" />
                <path d="M 465 245 Q 555 210 640 245 Z" />
              </g>
            )}
          </>
        )}

        {/* ===== 장면별 메인 일러스트 ===== */}
        {sceneType === 'voyage' && (
          <>
            {regionId === 'ea' || regionId === 'south_china'
              ? renderJunkShip(320, 224, 1.15)
              : renderWesternShip(320, 224, 1.15, -2)}
            <path
              d="M 140 85 Q 150 75 160 85 Q 170 75 180 85"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              opacity="0.7"
            />
            <path
              d="M 200 65 Q 208 57 216 65 Q 224 57 232 65"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.8"
              opacity="0.6"
            />
          </>
        )}

        {sceneType === 'storm' && (
          <>
            {/* 먹구름 */}
            <path
              d="M 40 70 Q 110 20 200 55 Q 290 15 380 55 Q 480 20 580 65 L 640 90 L 0 90 Z"
              fill="#020617"
              opacity="0.85"
            />
            {/* 번개 */}
            <polyline
              points="460,40 432,115 460,115 422,190"
              fill="none"
              stroke="#fde047"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* 기울어진 배 */}
            {renderWesternShip(270, 224, 1.08, -14)}
            {/* 빗줄기 */}
            {[80, 150, 230, 340, 510, 580].map((rx) => (
              <line
                key={rx}
                x1={rx}
                y1="70"
                x2={rx - 28}
                y2="210"
                stroke="#cbd5e1"
                strokeWidth="1.5"
                opacity="0.45"
              />
            ))}
          </>
        )}

        {sceneType === 'battle' && (
          <>
            {renderWesternShip(185, 222, 0.95, 3)}
            {regionId === 'ea' || regionId === 'south_china'
              ? renderJunkShip(465, 220, 0.95)
              : renderWesternShip(465, 220, 0.95, -4)}
            {/* 대포 불꽃 및 포연 */}
            <circle cx="282" cy="210" r="14" fill="#f97316" />
            <circle cx="288" cy="208" r="8" fill="#fef08a" />
            <circle cx="315" cy="195" r="18" fill="#e2e8f0" opacity="0.7" />
            <circle cx="352" cy="184" r="14" fill="#cbd5e1" opacity="0.6" />
            <path
              d="M 288 208 Q 335 162 395 198"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            <circle cx="395" cy="198" r="5" fill="#1e293b" />
          </>
        )}

        {sceneType === 'eastern_fleet' && (
          <>
            {renderTurtleShip(195, 220, 1.05)}
            {renderJunkShip(455, 220, 1.0)}
            <circle cx="322" cy="198" r="15" fill="#e2e8f0" opacity="0.6" />
            <circle cx="348" cy="188" r="10" fill="#fb923c" opacity="0.85" />
          </>
        )}

        {sceneType === 'tavern' && (
          <>
            {/* 목조 벽 기둥 */}
            {[80, 220, 420, 560].map((px) => (
              <rect key={px} x={px} y="0" width="22" height="360" fill="#2d1a10" />
            ))}
            {/* 천장 들보 & 등불 */}
            <rect x="0" y="0" width="640" height="28" fill="#2d1a10" />
            <line x1="320" y1="28" x2="320" y2="85" stroke="#78350f" strokeWidth="4" />
            <circle cx="320" cy="108" r="78" fill="#f59e0b" opacity="0.16" />
            <rect
              x="306"
              y="85"
              width="28"
              height="38"
              rx="6"
              fill="#fbbf24"
              stroke="#78350f"
              strokeWidth="3"
            />
            {/* 테이블 & 술통 & 실루엣 */}
            <ellipse cx="110" cy="270" rx="45" ry="52" fill="#451a03" stroke="#1c0a00" strokeWidth="3" />
            <ellipse cx="530" cy="270" rx="45" ry="52" fill="#451a03" stroke="#1c0a00" strokeWidth="3" />
            <rect x="210" y="255" width="220" height="20" rx="4" fill="#5c2d16" />
            <rect x="245" y="275" width="18" height="85" fill="#3b1b0a" />
            <rect x="375" y="275" width="18" height="85" fill="#3b1b0a" />
            {/* 마주 앉은 인물 실루엣 */}
            <circle cx="248" cy="196" r="20" fill="#0f172a" />
            <path d="M 218 255 Q 248 212 278 255 Z" fill="#0f172a" />
            <circle cx="392" cy="196" r="20" fill="#0f172a" />
            <path d="M 362 255 Q 392 212 422 255 Z" fill="#0f172a" />
            {/* 촛불 */}
            <rect x="316" y="232" width="8" height="23" fill="#fef3c7" />
            <ellipse cx="320" cy="224" rx="5" ry="8" fill="#fbbf24" />
          </>
        )}

        {sceneType === 'treasure' && (
          <>
            {renderWesternShip(490, 218, 0.8, 0)}
            {/* 해변과 보물 상자 */}
            <path d="M 0 260 Q 170 220 340 280 L 340 360 L 0 360 Z" fill="#ca8a04" opacity="0.9" />
            {/* 빛줄기 */}
            <polygon points="150,245 95,90 245,90 190,245" fill="#fef08a" opacity="0.22" />
            {/* 보물 상자 */}
            <rect x="108" y="228" width="110" height="62" rx="6" fill="#78350f" stroke="#271105" strokeWidth="3" />
            <path d="M 102 228 L 116 184 L 210 184 L 222 228 Z" fill="#92400e" stroke="#271105" strokeWidth="3" />
            {/* 금화 더미 */}
            {[126, 144, 162, 180, 198].map((cx) => (
              <circle key={cx} cx={cx} cy="224" r="9" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
            ))}
            <polygon points="160,206 168,218 152,218" fill="#38bdf8" />
          </>
        )}

        {sceneType === 'mutiny' && (
          <>
            {/* 갑판과 횃불 아래 칼을 든 선원들 */}
            <rect x="0" y="238" width="640" height="122" fill="#3b2314" />
            <circle cx="320" cy="145" r="70" fill="#f97316" opacity="0.22" />
            {[175, 260, 380, 465].map((mx, i) => (
              <g key={mx} transform={`translate(${mx}, 190)`}>
                <circle cx="0" cy="-24" r="14" fill="#0f172a" />
                <path d="M -18 48 L -12 -8 L 12 -8 L 18 48 Z" fill="#0f172a" />
                <path
                  d={i < 2 ? 'M 10 4 L 46 -28' : 'M -10 4 L -46 -28'}
                  stroke="#e2e8f0"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </>
        )}

        {sceneType === 'pardon' && (
          <>
            {/* 고급 양피지 왕실 사면령 / 초무 칙서 */}
            <rect
              x="160"
              y="48"
              width="320"
              height="264"
              rx="10"
              fill="#fef3c7"
              stroke="#92400e"
              strokeWidth="4"
            />
            {[95, 125, 155, 185].map((ly) => (
              <line
                key={ly}
                x1="205"
                y1={ly}
                x2="435"
                y2={ly}
                stroke="#78350f"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.7"
              />
            ))}
            {/* 붉은 왕실 인장 */}
            <circle cx="395" cy="245" r="32" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
            <circle cx="395" cy="245" r="22" fill="none" stroke="#fecaca" strokeWidth="1.5" strokeDasharray="4 2" />
            {/* 깃펜 */}
            <path d="M 210 265 L 268 205 L 254 228 Z" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
          </>
        )}

        {sceneType === 'shipwreck' && (
          <>
            {/* 암초 */}
            <polygon points="340,255 415,175 495,255" fill="#1e293b" />
            <polygon points="435,255 505,195 570,255" fill="#0f172a" />
            {/* 부러진 난파선 */}
            {renderWesternShip(350, 215, 1.05, 18, true)}
            {/* 인양 보트 */}
            <path d="M 110 250 L 185 250 L 170 268 L 125 268 Z" fill="#451a03" />
            <circle cx="145" cy="238" r="7" fill="#0f172a" />
          </>
        )}

        {sceneType === 'gallows' && (
          <>
            <rect x="0" y="255" width="640" height="105" fill="#334155" />
            {/* 감옥 창살 */}
            <rect x="70" y="95" width="120" height="160" fill="#0f172a" stroke="#475569" strokeWidth="4" />
            {[95, 120, 145, 170].map((bx) => (
              <line key={bx} x1={bx} y1="95" x2={bx} y2="255" stroke="#64748b" strokeWidth="4" />
            ))}
            {/* 교수형 집행대 실루엣 */}
            <rect x="330" y="235" width="190" height="20" fill="#1e1b18" />
            <rect x="365" y="75" width="14" height="160" fill="#292524" />
            <rect x="365" y="75" width="110" height="14" fill="#292524" />
            <line x1="455" y1="89" x2="455" y2="155" stroke="#d6d3d1" strokeWidth="3" />
            <ellipse cx="455" cy="168" rx="10" ry="13" fill="none" stroke="#d6d3d1" strokeWidth="3" />
          </>
        )}

        {sceneType === 'ending_glory' && (
          <>
            {/* 황금빛 후광 + 함대 + 보물 */}
            <circle cx="320" cy="145" r="105" fill="#fbbf24" opacity="0.25" />
            {renderWesternShip(170, 224, 0.85, 0)}
            {renderWesternShip(470, 224, 0.85, 0)}
            {regionId === 'ea' || regionId === 'south_china'
              ? renderJunkShip(320, 220, 1.15)
              : renderWesternShip(320, 220, 1.15, 0)}
            {/* 왕관/황금 상징 */}
            <polygon
              points="285,78 295,46 312,62 320,38 328,62 345,46 355,78"
              fill="#fbbf24"
              stroke="#92400e"
              strokeWidth="2.5"
            />
          </>
        )}

        {sceneType === 'ending_death' && (
          <>
            {/* 심해 속으로 가라앉는 배 */}
            <rect width="640" height="360" fill="#020617" opacity="0.55" />
            <g opacity="0.85">{renderWesternShip(325, 200, 1.1, 28, true)}</g>
            {[240, 290, 340, 385, 420].map((bx, i) => (
              <circle
                key={bx}
                cx={bx}
                cy={115 - i * 16}
                r={4 + (i % 3) * 2}
                fill="none"
                stroke="#7dd3fc"
                strokeWidth="1.5"
                opacity="0.6"
              />
            ))}
          </>
        )}

        {/* ===== 하단 애니메이션 파도 (야외/엔딩) ===== */}
        {!isIndoor && (
          <g>
            <path
              d="M -40 245 Q 40 232 120 245 T 280 245 T 440 245 T 600 245 T 760 245 L 760 360 L -40 360 Z"
              fill={isDeath ? '#082f49' : pal.seaBack}
            >
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 18,2; 0,0; -18,2; 0,0"
                dur="6s"
                repeatCount="indefinite"
              />
            </path>
            <path
              d="M -40 268 Q 50 252 140 268 T 320 268 T 500 268 T 680 268 L 680 360 L -40 360 Z"
              fill={isDeath ? '#020617' : pal.seaFront}
              opacity="0.92"
            >
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; -22,3; 0,0; 22,1; 0,0"
                dur="4.5s"
                repeatCount="indefinite"
              />
            </path>
            <path
              d="M 0 298 Q 70 286 140 298 T 280 298 T 420 298 T 560 298 T 640 298"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
            />
          </g>
        )}

        {/* 레트로 목판화 질감 오버레이 */}
        <rect width="640" height="360" fill="url(#woodcut-lines)" pointerEvents="none" />
      </svg>
    </div>
  );
}
