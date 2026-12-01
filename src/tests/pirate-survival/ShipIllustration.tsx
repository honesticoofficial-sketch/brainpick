'use client';

import React, { useId } from 'react';
import type { SeaRegionId } from './pirateData';

export type ShipSailStyle = 'patched' | 'navy' | 'pirate';

interface ShipIllustrationProps {
  level: number;
  sailStyle?: ShipSailStyle;
  regionId?: SeaRegionId;
  broken?: boolean;
  inScene?: boolean;
  className?: string;
}

function clampShipLevel(level: number): number {
  return Math.max(1, Math.min(20, Math.round(level)));
}

function getSailPalette(sailStyle: ShipSailStyle, level: number) {
  if (sailStyle === 'navy') {
    return {
      main: level >= 15 ? '#f8fafc' : '#e2e8f0',
      shade: '#94a3b8',
      trim: level >= 11 ? '#eab308' : '#1d4ed8',
      flag: '#1e40af',
    };
  }
  if (sailStyle === 'pirate') {
    return {
      main: level >= 15 ? '#1e293b' : '#334155',
      shade: '#0f172a',
      trim: level >= 14 ? '#f59e0b' : '#ef4444',
      flag: '#09090b',
    };
  }
  return {
    main: level >= 14 ? '#fef3c7' : '#e7dcc8',
    shade: '#b8a07e',
    trim: level >= 11 ? '#dc2626' : '#854d0e',
    flag: '#991b1b',
  };
}

function getHullPalette(level: number, regionId?: SeaRegionId) {
  if (level === 20) {
    return {
      dark: '#161b33',
      mid: '#28315c',
      light: '#43538f',
      trim: '#38bdf8',
      accent: '#c084fc',
    };
  }
  if (level === 19) {
    return {
      dark: '#09090b',
      mid: '#1c1917',
      light: '#3f3f46',
      trim: '#f59e0b',
      accent: '#ef4444',
    };
  }
  if (level >= 16) {
    return {
      dark: '#3b1d0a',
      mid: '#6b3410',
      light: '#9a521f',
      trim: '#facc15',
      accent: '#dc2626',
    };
  }
  if (level === 13) {
    return {
      dark: '#1f2937',
      mid: '#374151',
      light: '#4b5563',
      trim: '#d97706',
      accent: '#22c55e',
    };
  }
  if (regionId === 'ea' || regionId === 'south_china') {
    return {
      dark: '#3e2112',
      mid: '#68391e',
      light: '#8d512e',
      trim: level >= 9 ? '#eab308' : '#b45309',
      accent: '#dc2626',
    };
  }
  return {
    dark: '#3f2210',
    mid: '#6d3e1e',
    light: '#95582e',
    trim: level >= 10 ? '#f59e0b' : '#b45309',
    accent: '#ef4444',
  };
}

function renderCannonPorts(count: number, startX: number, endX: number, y: number, lit: boolean) {
  const ports = [];
  const step = count > 1 ? (endX - startX) / (count - 1) : 0;
  for (let i = 0; i < count; i++) {
    const px = startX + step * i;
    ports.push(
      <g key={i}>
        <rect x={px - 2.6} y={y - 2.4} width={5.2} height={4.8} rx={1} fill="#09090b" stroke="#f59e0b" strokeWidth={0.55} />
        {lit && (
          <circle cx={px} cy={y} r={1.6} fill={i % 2 === 0 ? '#fbbf24' : '#f97316'} opacity={0.9} />
        )}
      </g>,
    );
  }
  return ports;
}

export default function ShipIllustration({
  level,
  sailStyle = 'patched',
  regionId,
  broken = false,
  inScene = false,
  className = '',
}: ShipIllustrationProps) {
  const uid = useId().replace(/:/g, '');
  const lv = clampShipLevel(level);
  const sail = getSailPalette(sailStyle, lv);
  const hull = getHullPalette(lv, regionId);

  const shadowX = 112;
  const tiltTransform = broken ? 'rotate(-16 112 96) translate(0, 8)' : undefined;

  return (
    <svg
      viewBox="0 0 224 140"
      className={`select-none overflow-visible ${className}`}
      role="img"
      aria-label={`Lv.${lv} 함선 일러스트`}
    >
      <defs>
        <linearGradient id={`hull-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hull.light} />
          <stop offset="55%" stopColor={hull.mid} />
          <stop offset="100%" stopColor={hull.dark} />
        </linearGradient>
        <linearGradient id={`sail-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={sail.main} />
          <stop offset="100%" stopColor={sail.shade} />
        </linearGradient>
        <radialGradient id={`spirit-${uid}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#818cf8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`goldAura-${uid}`} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Waterline Foam Shadow (preview card only; scene canvas draws live white seafoam) */}
      {!inScene && (
        <ellipse
          cx={shadowX}
          cy={122}
          rx={lv <= 3 ? 44 : lv <= 8 ? 64 : 84}
          ry={6.5}
          fill={lv === 20 ? '#38bdf8' : '#0f172a'}
          opacity={lv === 20 ? 0.35 : 0.32}
        />
      )}

      {/* Escort silhouettes for Lv.18 Armada Flagship */}
      {lv === 18 && !broken && (
        <g opacity={0.62}>
          <g transform="translate(8, 22) scale(0.45)">
            <path d="M12 88 L88 88 L76 108 L22 108 Z" fill="#1e293b" />
            <rect x="46" y="24" width="3" height="64" fill="#334155" />
            <path d="M49 28 Q74 44 49 66 Z" fill="#cbd5e1" />
            <path d="M46 34 Q24 50 46 68 Z" fill="#94a3b8" />
          </g>
          <g transform="translate(172, 24) scale(0.43)">
            <path d="M12 88 L88 88 L76 108 L22 108 Z" fill="#1e293b" />
            <rect x="46" y="24" width="3" height="64" fill="#334155" />
            <path d="M49 28 Q74 44 49 66 Z" fill="#cbd5e1" />
            <path d="M46 34 Q24 50 46 68 Z" fill="#94a3b8" />
          </g>
        </g>
      )}

      {/* Lv.19 Bow Wave / Lv.20 Spirit Aura */}
      {lv === 19 && !broken && <ellipse cx={112} cy={80} rx={96} ry={52} fill={`url(#goldAura-${uid})`} />}
      {lv === 20 && !broken && <ellipse cx={112} cy={76} rx={102} ry={58} fill={`url(#spirit-${uid})`} />}

      <g transform={tiltTransform}>
        {/* LV.1: 통나무 뗏목 */}
        {lv === 1 && (
          <g>
            {[0, 1, 2, 3, 4].map((idx) => (
              <g key={idx}>
                <rect
                  x={52 + idx * 2}
                  y={96 + idx * 4.5}
                  width={116 - idx * 4}
                  height={6}
                  rx={3}
                  fill={idx % 2 === 0 ? '#78350f' : '#92400e'}
                  stroke="#451a03"
                  strokeWidth={0.9}
                />
                <circle cx={56 + idx * 2} cy={99 + idx * 4.5} r={2.2} fill="#b45309" />
              </g>
            ))}
            {/* Rope bindings */}
            <path d="M74 95 L74 120 M148 95 L148 120" stroke="#d6d3d1" strokeWidth={2.5} strokeDasharray="3 2" />
            {/* Crooked branch mast + torn rag */}
            <path d="M108 98 L104 42" stroke="#573215" strokeWidth={3.5} strokeLinecap="round" />
            <line x1="88" y1="52" x2="128" y2="48" stroke="#78350f" strokeWidth={2.5} />
            <path d="M90 52 Q112 58 126 50 L122 80 Q108 74 92 84 Z" fill={`url(#sail-${uid})`} stroke="#78716c" strokeWidth={0.9} />
            {sailStyle === 'navy' && <path d="M96 64 L118 64" stroke="#1d4ed8" strokeWidth={3} />}
            {sailStyle === 'pirate' && <circle cx="108" cy="65" r={3} fill="#f8fafc" />}
            {sailStyle === 'patched' && <path d="M102 60 L114 66 M108 58 L104 71" stroke="#a8a29e" strokeWidth={1.2} />}
            {/* Wooden crate */}
            <rect x="122" y="86" width="16" height="12" fill="#a16207" stroke="#451a03" strokeWidth={1} />
          </g>
        )}

        {/* LV.2: 작은 노 젓는 보트 */}
        {lv === 2 && (
          <g>
            {/* Oars */}
            <line x1="82" y1="104" x2="62" y2="124" stroke="#78350f" strokeWidth={3} strokeLinecap="round" />
            <line x1="138" y1="104" x2="158" y2="124" stroke="#78350f" strokeWidth={3} strokeLinecap="round" />
            {/* Open curved rowboat */}
            <path d="M46 95 Q112 103 178 93 L166 116 Q112 122 58 116 Z" fill={`url(#hull-${uid})`} stroke="#291508" strokeWidth={1.3} />
            <path d="M54 97 Q112 104 170 96" stroke="#d97706" strokeWidth={1.5} fill="none" />
            {/* Bench planks */}
            <rect x="78" y="96" width="14" height="4" fill="#92400e" />
            <rect x="126" y="96" width="14" height="4" fill="#92400e" />
            {/* Short mast & triangular patchwork sail */}
            <rect x="108" y="38" width="3.5" height="60" fill="#573215" />
            <path d="M111 40 L152 84 L111 88 Z" fill={`url(#sail-${uid})`} stroke="#78716c" strokeWidth={1} />
            <rect x="118" y="64" width="12" height="10" fill={sail.trim} opacity={0.55} />
          </g>
        )}

        {/* LV.3: 낡은 어선 */}
        {lv === 3 && (
          <g>
            {/* Hull with aft wheelhouse/cabin */}
            <path d="M36 92 L184 90 L170 118 L48 118 Z" fill={`url(#hull-${uid})`} stroke="#291508" strokeWidth={1.4} />
            <rect x="48" y="75" width="32" height="17" rx={2} fill="#7c4722" stroke="#291508" strokeWidth={1.1} />
            <rect x="54" y="80" width="8" height="7" fill="#fef08a" stroke="#451a03" strokeWidth={0.8} />
            {/* Swivel gun on bow */}
            <rect x="166" y="84" width="14" height="3.5" rx={1} fill="#374151" />
            <line x1="169" y1="87" x2="169" y2="92" stroke="#1f2937" strokeWidth={2.5} />
            {/* Fishing net draping aft */}
            <path d="M40 94 Q54 114 78 106" fill="none" stroke="#d6d3d1" strokeWidth={1.5} strokeDasharray="3 2" />
            {/* Mast & square patched sail */}
            <rect x="114" y="28" width="4" height="64" fill="#573215" />
            <line x1="88" y1="36" x2="146" y2="36" stroke="#573215" strokeWidth={2.6} />
            <path d="M90 36 Q118 46 144 36 L140 78 Q116 70 92 78 Z" fill={`url(#sail-${uid})`} stroke="#78716c" strokeWidth={1} />
            <rect x="102" y="48" width="14" height="12" fill={sail.shade} stroke="#78716c" strokeWidth={0.8} />
            {/* Lantern */}
            <circle cx="81" cy="79" r={3} fill="#fde047" />
          </g>
        )}

        {/* LV.4: 작은 범선 슬루프 */}
        {lv === 4 && (
          <g>
            <line x1="172" y1="88" x2="206" y2="75" stroke="#573215" strokeWidth={3} strokeLinecap="round" />
            <path d="M36 88 L178 88 L164 118 L48 118 Z" fill={`url(#hull-${uid})`} stroke="#291508" strokeWidth={1.4} />
            <path d="M40 96 L172 96" stroke={hull.trim} strokeWidth={1.6} />
            <rect x="44" y="78" width="38" height="10" fill={hull.mid} stroke="#291508" strokeWidth={1} />
            {/* Tall single mast with gaff sail + jib */}
            <rect x="110" y="18" width="4.5" height="72" fill="#573215" />
            <path d="M114 24 L198 76 L114 82 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={0.9} opacity={0.92} />
            <path d="M110 26 L68 42 L68 80 L110 82 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={1} />
            <path d="M110 18 L92 22 L110 26 Z" fill={sail.flag} />
          </g>
        )}

        {/* LV.5: 무장 정크선 */}
        {lv === 5 && (
          <g>
            {/* High curved East Asian stern & bow */}
            <path d="M28 74 Q36 92 44 118 L176 118 L192 84 Q140 94 34 86 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.5} />
            <path d="M36 94 L184 94" stroke="#dc2626" strokeWidth={2.4} />
            {/* Painted dragon eye on bow */}
            <circle cx="174" cy="94" r={4} fill="#fef2f2" stroke="#18181b" strokeWidth={1} />
            <circle cx="175" cy="94" r={1.8} fill="#18181b" />
            {/* Two ribbed batten junk sails */}
            <rect x="82" y="24" width="4" height="64" fill="#451a03" />
            <rect x="132" y="18" width="4.5" height="72" fill="#451a03" />
            {/* Aft ribbed sail */}
            <path d="M84 26 L112 32 L108 76 L84 74 Z" fill={`url(#sail-${uid})`} stroke="#57534e" strokeWidth={1} />
            {[36, 48, 60].map((ry) => (
              <line key={ry} x1="84" y1={ry} x2="110" y2={ry + 3} stroke="#451a03" strokeWidth={1.4} />
            ))}
            {/* Main ribbed sail */}
            <path d="M135 20 L172 30 L166 80 L135 78 Z" fill={`url(#sail-${uid})`} stroke="#57534e" strokeWidth={1} />
            {[32, 44, 56, 68].map((ry) => (
              <line key={ry} x1="135" y1={ry} x2="169" y2={ry + 3} stroke="#451a03" strokeWidth={1.5} />
            ))}
            <path d="M132 18 L116 22 L132 27 Z" fill="#dc2626" />
          </g>
        )}

        {/* LV.6: 쾌속 스쿠너 */}
        {lv === 6 && (
          <g>
            <line x1="176" y1="88" x2="212" y2="72" stroke="#573215" strokeWidth={3} />
            {/* Sleek low-drag hull */}
            <path d="M26 88 L184 86 L168 118 L38 118 Z" fill={`url(#hull-${uid})`} stroke="#291508" strokeWidth={1.4} />
            <path d="M32 97 L176 97" stroke={hull.trim} strokeWidth={2} />
            {renderCannonPorts(4, 68, 148, 106, false)}
            {/* Twin raked masts */}
            <path d="M86 88 L82 22" stroke="#573215" strokeWidth={4} />
            <path d="M138 88 L134 18" stroke="#573215" strokeWidth={4} />
            <path d="M83 26 L122 36 L118 78 L85 80 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={1} />
            <path d="M135 22 L172 34 L166 78 L137 80 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={1} />
            <path d="M136 22 L204 73 L158 78 Z" fill={`url(#sail-${uid})`} opacity={0.9} stroke="#64748b" strokeWidth={0.9} />
            <path d="M82 22 L66 25 L82 29 Z" fill={sail.flag} />
          </g>
        )}

        {/* LV.7: 2열 갑판 초계선 */}
        {lv === 7 && (
          <g>
            <line x1="176" y1="86" x2="212" y2="70" stroke="#451a03" strokeWidth={3.2} />
            <path d="M26 78 L66 78 L72 86 L180 86 L168 118 L36 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.4} />
            <path d="M30 94 L174 94" stroke="#eab308" strokeWidth={2} />
            {renderCannonPorts(6, 56, 154, 104, false)}
            {/* Masts + Crow's Nest */}
            <rect x="82" y="20" width="4.5" height="66" fill="#451a03" />
            <rect x="134" y="16" width="4.5" height="70" fill="#451a03" />
            <rect x="129" y="29" width="14" height="4.5" rx={1} fill="#78350f" stroke="#291508" strokeWidth={0.8} />
            {/* Square + triangular sails */}
            <path d="M62 34 Q84 42 104 34 L102 74 Q84 68 64 74 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={1} />
            <path d="M114 34 Q136 42 158 34 L154 74 Q136 68 116 74 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={1} />
            <path d="M138 20 L204 71 L160 76 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={0.9} />
            <path d="M134 16 L116 20 L134 25 Z" fill={sail.flag} />
          </g>
        )}

        {/* LV.8: 중무장 브리간틴 */}
        {lv === 8 && (
          <g>
            <line x1="178" y1="84" x2="214" y2="68" stroke="#451a03" strokeWidth={3.5} />
            <path d="M24 76 L68 76 L76 85 L182 85 L168 118 L36 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.5} />
            <path d="M28 92 L176 92" stroke={hull.trim} strokeWidth={2.2} />
            {renderCannonPorts(7, 48, 160, 102, false)}
            {renderCannonPorts(7, 52, 156, 111, false)}
            <rect x="78" y="18" width="5" height="67" fill="#451a03" />
            <rect x="134" y="14" width="5" height="71" fill="#451a03" />
            {/* Stacked square sails on main, gaff on aft */}
            <path d="M64 28 Q82 34 102 28 L100 50 L66 50 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={0.9} />
            <path d="M62 52 Q82 58 104 52 L102 78 L64 78 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={0.9} />
            <path d="M114 22 Q136 30 158 22 L156 46 L116 46 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={0.9} />
            <path d="M112 48 Q136 56 160 48 L156 78 L114 78 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={0.9} />
            <path d="M138 18 L206 69 L162 74 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={0.9} />
            {/* Jolly Roger flag */}
            <rect x="114" y="14" width="20" height="11" fill="#09090b" stroke="#52525b" strokeWidth={0.7} />
            <circle cx="124" cy="19.5" r={2.4} fill="#f8fafc" />
          </g>
        )}

        {/* LV.9: 동아시아 전투 판옥선 */}
        {lv === 9 && (
          <g>
            {/* Wide flat-bottomed Panokseon hull + protective bulwark */}
            <path d="M24 84 L196 84 L180 118 L36 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.6} />
            <rect x="34" y="70" width="150" height="14" fill="#7c2d12" stroke="#1c0d04" strokeWidth={1.3} />
            {/* Shield battlements */}
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x={38 + i * 12} y={72} width={8} height={8} fill="#9a3412" stroke="#fbbf24" strokeWidth={0.6} />
            ))}
            {/* Command Pavilion (Jangdae) */}
            <rect x="74" y="50" width="46" height="20" fill="#78350f" stroke="#291508" strokeWidth={1.2} />
            <path d="M68 52 Q97 40 126 52 Z" fill="#1e293b" stroke="#eab308" strokeWidth={1.2} />
            {renderCannonPorts(8, 46, 170, 102, false)}
            {/* Twin Korean battened sails + commander banners */}
            <rect x="108" y="14" width="4.5" height="56" fill="#451a03" />
            <rect x="150" y="20" width="4" height="50" fill="#451a03" />
            <path d="M112 18 L142 24 L138 62 L112 60 Z" fill={`url(#sail-${uid})`} stroke="#57534e" strokeWidth={1} />
            <path d="M154 24 L182 32 L178 66 L154 64 Z" fill={`url(#sail-${uid})`} stroke="#57534e" strokeWidth={1} />
            {[28, 40, 52].map((ry) => (
              <line key={ry} x1="112" y1={ry} x2="140" y2={ry + 2} stroke="#451a03" strokeWidth={1.3} />
            ))}
            {/* Red/Yellow battle banners */}
            <path d="M44 70 L44 42 L56 46 L44 52" fill="#dc2626" stroke="#fbbf24" strokeWidth={0.8} />
            <path d="M168 70 L168 44 L180 48 L168 54" fill="#eab308" stroke="#7c2d12" strokeWidth={0.8} />
          </g>
        )}

        {/* LV.10: 대양 횡단 카라벨 */}
        {lv === 10 && (
          <g>
            <line x1="180" y1="84" x2="216" y2="66" stroke="#451a03" strokeWidth={3.6} />
            <path d="M22 68 L62 68 L74 84 L184 84 L168 118 L36 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.5} />
            <path d="M26 92 L178 92" stroke="#f59e0b" strokeWidth={2.4} />
            {renderCannonPorts(7, 48, 162, 104, false)}
            {/* 3 masts with cross emblem sails */}
            <rect x="64" y="26" width="4" height="58" fill="#451a03" />
            <rect x="110" y="14" width="5" height="70" fill="#451a03" />
            <rect x="154" y="24" width="4.5" height="60" fill="#451a03" />
            {/* Aft lateen */}
            <path d="M44 34 L82 48 L66 72 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={1} />
            {/* Main cross sail */}
            <path d="M88 22 Q112 32 136 22 L134 74 Q112 66 90 74 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={1} />
            <path d="M112 34 L112 58 M100 46 L124 46" stroke={sail.trim} strokeWidth={3.2} />
            {/* Fore cross sail */}
            <path d="M138 28 Q156 36 174 28 L172 72 Q156 66 140 72 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={1} />
            <path d="M156 38 L156 58 M147 48 L165 48" stroke={sail.trim} strokeWidth={2.5} />
            <path d="M110 14 L92 18 L110 22 Z" fill={sail.flag} />
          </g>
        )}

        {/* LV.11: 황금 뱃머리 프리깃 */}
        {lv === 11 && (
          <g>
            <line x1="180" y1="84" x2="218" y2="66" stroke="#451a03" strokeWidth={3.8} />
            {/* Golden mermaid/lion figurehead */}
            <path d="M180 86 Q198 84 196 96 Q188 100 178 96 Z" fill="#facc15" stroke="#92400e" strokeWidth={1} />
            <path d="M20 72 L66 72 L76 84 L184 84 L168 118 L34 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.5} />
            <path d="M24 91 L178 91" stroke="#facc15" strokeWidth={2.4} />
            {renderCannonPorts(9, 42, 166, 99, false)}
            {renderCannonPorts(9, 46, 162, 109, false)}
            {[62, 108, 152].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 1 ? 12 : 20} width={idx === 1 ? 5 : 4.2} height={idx === 1 ? 72 : 64} fill="#451a03" />
                <path
                  d={`M${mx - 18} ${idx === 1 ? 20 : 28} Q${mx + 2} ${idx === 1 ? 28 : 34} ${mx + 22} ${idx === 1 ? 20 : 28} L${mx + 20} 48 L${mx - 16} 48 Z`}
                  fill={`url(#sail-${uid})`}
                  stroke="#64748b"
                  strokeWidth={0.9}
                />
                <path
                  d={`M${mx - 20} 50 Q${mx + 2} 58 ${mx + 24} 50 L${mx + 22} 76 L${mx - 18} 76 Z`}
                  fill={`url(#sail-${uid})`}
                  stroke="#64748b"
                  strokeWidth={0.9}
                />
              </g>
            ))}
            <path d="M156 22 L212 67 L174 74 Z" fill={`url(#sail-${uid})`} stroke="#64748b" strokeWidth={0.9} />
            <path d="M108 12 L88 16 L108 21 Z" fill={sail.flag} />
          </g>
        )}

        {/* LV.12: 명나라 무장 대정크 기함 */}
        {lv === 12 && (
          <g>
            <path d="M16 62 L58 62 L70 78 L194 78 L178 118 L30 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.6} />
            <rect x="24" y="50" width="44" height="16" fill="#991b1b" stroke="#fbbf24" strokeWidth={1.2} />
            <path d="M22 90 L186 90" stroke="#fbbf24" strokeWidth={2.5} />
            <circle cx="182" cy="89" r={5} fill="#fef3c7" stroke="#991b1b" strokeWidth={1.2} />
            <circle cx="183" cy="89" r={2.2} fill="#dc2626" />
            {renderCannonPorts(8, 42, 168, 102, false)}
            {/* 4 ribbed junk sails */}
            {[54, 90, 128, 162].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 2 ? 12 : 20} width={4.2} height={idx === 2 ? 66 : 58} fill="#451a03" />
                <path
                  d={`M${mx + 3} ${idx === 2 ? 14 : 22} L${mx + 28} ${idx === 2 ? 22 : 28} L${mx + 24} 70 L${mx + 3} 68 Z`}
                  fill={`url(#sail-${uid})`}
                  stroke="#dc2626"
                  strokeWidth={1}
                />
                {[30, 42, 54].map((ry) => (
                  <line key={ry} x1={mx + 3} y1={ry} x2={mx + 26} y2={ry + 2} stroke="#451a03" strokeWidth={1.2} />
                ))}
              </g>
            ))}
            <path d="M128 12 L110 16 L128 21 Z" fill="#dc2626" />
          </g>
        )}

        {/* LV.13: 철갑 거북선 */}
        {lv === 13 && (
          <g>
            {/* Armored Panokseon lower hull */}
            <path d="M22 86 L194 86 L180 118 L36 118 Z" fill={`url(#hull-${uid})`} stroke="#111827" strokeWidth={1.6} />
            {renderCannonPorts(8, 44, 170, 99, true)}
            {/* Iron hexagonal armored carapace */}
            <path d="M32 86 Q110 42 184 86 Z" fill="#374151" stroke="#111827" strokeWidth={1.8} />
            <path d="M46 84 Q110 52 172 84" fill="none" stroke="#6b7280" strokeWidth={1.2} strokeDasharray="6 4" />
            {/* Iron spikes along carapace */}
            {[58, 76, 94, 112, 130, 148, 162].map((sx, i) => (
              <polygon
                key={sx}
                points={`${sx - 3},${76 - Math.sin((i / 6) * Math.PI) * 16} ${sx},${66 - Math.sin((i / 6) * Math.PI) * 18} ${sx + 3},${76 - Math.sin((i / 6) * Math.PI) * 16}`}
                fill="#d1d5db"
                stroke="#1f2937"
                strokeWidth={0.7}
              />
            ))}
            {/* Dragon head bow spewing green/amber sulfur smoke */}
            <path d="M180 86 L204 74 L200 88 L184 94 Z" fill="#d97706" stroke="#451a03" strokeWidth={1.2} />
            <circle cx="195" cy="79" r={2} fill="#ef4444" />
            <circle cx="209" cy="76" r={4.5} fill="#86efac" opacity={0.65} />
            <circle cx="216" cy="72" r={6} fill="#4ade80" opacity={0.4} />
            {/* Retractable battened mast */}
            <rect x="108" y="24" width="4" height="38" fill="#451a03" />
            <path d="M112 26 L142 32 L138 56 L112 54 Z" fill={`url(#sail-${uid})`} stroke="#d97706" strokeWidth={1} />
          </g>
        )}

        {/* LV.14: 스페인 보물 갤리온 */}
        {lv === 14 && (
          <g>
            <line x1="184" y1="84" x2="218" y2="64" stroke="#451a03" strokeWidth={4} />
            {/* Towering 3-tier golden stern castle */}
            <path d="M14 54 L58 54 L76 82 L188 82 L170 118 L30 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.6} />
            <rect x="18" y="58" width="38" height="22" fill="#78350f" stroke="#facc15" strokeWidth={1.3} />
            <rect x="22" y="62" width="8" height="8" fill="#fde047" />
            <rect x="33" y="62" width="8" height="8" fill="#fde047" />
            <rect x="44" y="62" width="8" height="8" fill="#fde047" />
            <path d="M20 90 L182 90" stroke="#facc15" strokeWidth={2.6} />
            {renderCannonPorts(10, 38, 168, 99, false)}
            {renderCannonPorts(10, 42, 164, 109, false)}
            {[58, 108, 156].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 1 ? 10 : 20} width={idx === 1 ? 5.2 : 4.2} height={idx === 1 ? 72 : 62} fill="#451a03" />
                <path
                  d={`M${mx - 19} ${idx === 1 ? 18 : 26} Q${mx + 2} ${idx === 1 ? 26 : 32} ${mx + 23} ${idx === 1 ? 18 : 26} L${mx + 20} 46 L${mx - 17} 46 Z`}
                  fill={`url(#sail-${uid})`}
                  stroke="#f59e0b"
                  strokeWidth={0.9}
                />
                <path
                  d={`M${mx - 22} 48 Q${mx + 2} 56 ${mx + 26} 48 L${mx + 23} 76 L${mx - 19} 76 Z`}
                  fill={`url(#sail-${uid})`}
                  stroke="#f59e0b"
                  strokeWidth={0.9}
                />
              </g>
            ))}
            <path d="M108 10 L86 15 L108 20 Z" fill="#dc2626" />
          </g>
        )}

        {/* LV.15: 2층 포열 전열함 */}
        {lv === 15 && (
          <g>
            <line x1="184" y1="82" x2="220" y2="62" stroke="#451a03" strokeWidth={4.2} />
            <path d="M16 64 L64 64 L78 82 L188 82 L170 118 L30 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.6} />
            <path d="M20 89 L184 89" stroke="#facc15" strokeWidth={2.4} />
            <path d="M26 102 L176 102" stroke="#facc15" strokeWidth={1.8} />
            {/* 2 tiers of glowing gunports */}
            {renderCannonPorts(11, 36, 170, 95, true)}
            {renderCannonPorts(11, 40, 166, 108, true)}
            {[56, 106, 154].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 1 ? 8 : 16} width={idx === 1 ? 5.2 : 4.4} height={idx === 1 ? 74 : 66} fill="#451a03" />
                <path d={`M${mx - 16} ${idx === 1 ? 14 : 22} L${mx + 20} ${idx === 1 ? 14 : 22} L${mx + 18} 34 L${mx - 14} 34 Z`} fill={`url(#sail-${uid})`} stroke="#475569" strokeWidth={0.8} />
                <path d={`M${mx - 19} 36 L${mx + 23} 36 L${mx + 21} 54 L${mx - 17} 54 Z`} fill={`url(#sail-${uid})`} stroke="#475569" strokeWidth={0.8} />
                <path d={`M${mx - 21} 56 L${mx + 25} 56 L${mx + 23} 76 L${mx - 19} 76 Z`} fill={`url(#sail-${uid})`} stroke="#475569" strokeWidth={0.8} />
              </g>
            ))}
            <path d="M158 18 L214 63 L176 72 Z" fill={`url(#sail-${uid})`} stroke="#475569" strokeWidth={0.8} />
            <path d="M106 8 L84 13 L106 18 Z" fill={sail.flag} />
          </g>
        )}

        {/* LV.16: 동인도회사 대형 상전함 */}
        {lv === 16 && (
          <g>
            <line x1="184" y1="82" x2="220" y2="62" stroke="#451a03" strokeWidth={4.2} />
            <path d="M14 62 L62 62 L78 80 L190 80 L170 118 L28 118 Z" fill={`url(#hull-${uid})`} stroke="#1c0d04" strokeWidth={1.7} />
            {/* Yellow-black East Indiaman stripes */}
            <rect x="26" y="88" width="154" height="8" fill="#facc15" opacity={0.88} />
            <rect x="30" y="100" width="144" height="8" fill="#facc15" opacity={0.85} />
            {renderCannonPorts(11, 34, 170, 92, false)}
            {renderCannonPorts(11, 38, 166, 104, false)}
            {/* Brass lion figurehead */}
            <circle cx="192" cy="86" r={6} fill="#eab308" stroke="#78350f" strokeWidth={1.2} />
            {[54, 106, 156].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 1 ? 8 : 16} width={5} height={74} fill="#451a03" />
                <path d={`M${mx - 20} ${idx === 1 ? 14 : 22} Q${mx + 2} 24 ${mx + 24} ${idx === 1 ? 14 : 22} L${mx + 22} 44 L${mx - 18} 44 Z`} fill={`url(#sail-${uid})`} stroke="#94a3b8" strokeWidth={0.9} />
                <path d={`M${mx - 22} 46 Q${mx + 2} 54 ${mx + 26} 46 L${mx + 24} 74 L${mx - 20} 74 Z`} fill={`url(#sail-${uid})`} stroke="#94a3b8" strokeWidth={0.9} />
              </g>
            ))}
            <path d="M106 8 L82 13 L106 18 Z" fill="#dc2626" />
          </g>
        )}

        {/* LV.17: 74문급 황금 기함 */}
        {lv === 17 && (
          <g>
            <line x1="186" y1="80" x2="222" y2="60" stroke="#78350f" strokeWidth={4.4} />
            <path d="M12 58 L62 58 L80 78 L192 78 L172 118 L26 118 Z" fill={`url(#hull-${uid})`} stroke="#451a03" strokeWidth={1.7} />
            {/* Gold reliefs */}
            <path d="M18 68 Q38 62 58 68" stroke="#fde047" strokeWidth={3} fill="none" />
            <path d="M22 86 L186 86" stroke="#fde047" strokeWidth={2.8} />
            {renderCannonPorts(12, 32, 174, 93, true)}
            {renderCannonPorts(12, 36, 170, 104, true)}
            {renderCannonPorts(8, 52, 152, 113, false)}
            {[52, 104, 156].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 1 ? 6 : 14} width={5.4} height={74} fill="#78350f" />
                <path d={`M${mx - 20} ${idx === 1 ? 12 : 20} L${mx + 24} ${idx === 1 ? 12 : 20} L${mx + 22} 42 L${mx - 18} 42 Z`} fill="#fef2f2" stroke="#dc2626" strokeWidth={1.1} />
                <path d={`M${mx - 23} 44 L${mx + 27} 44 L${mx + 25} 74 L${mx - 21} 74 Z`} fill="#fee2e2" stroke="#eab308" strokeWidth={1.2} />
                <circle cx={mx + 2} cy={59} r={5} fill="#dc2626" opacity={0.85} />
              </g>
            ))}
            <path d="M104 6 L80 12 L104 17 Z" fill="#facc15" />
          </g>
        )}

        {/* LV.18: 전설의 함대 기함 */}
        {lv === 18 && (
          <g>
            <line x1="186" y1="80" x2="222" y2="58" stroke="#451a03" strokeWidth={4.5} />
            <path d="M10 54 L64 54 L82 78 L194 78 L174 118 L24 118 Z" fill={`url(#hull-${uid})`} stroke="#09090b" strokeWidth={1.8} />
            <path d="M14 86 L188 86" stroke="#facc15" strokeWidth={3} />
            {renderCannonPorts(12, 30, 176, 93, true)}
            {renderCannonPorts(12, 34, 172, 104, true)}
            {[50, 96, 138, 170].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 1 || idx === 2 ? 6 : 16} width={idx === 1 ? 5.2 : 4.2} height={74} fill="#451a03" />
                <path d={`M${mx - 16} ${idx === 1 || idx === 2 ? 12 : 22} L${mx + 20} ${idx === 1 || idx === 2 ? 12 : 22} L${mx + 18} 42 L${mx - 14} 42 Z`} fill={`url(#sail-${uid})`} stroke="#facc15" strokeWidth={1} />
                <path d={`M${mx - 18} 44 L${mx + 22} 44 L${mx + 20} 74 L${mx - 16} 74 Z`} fill={`url(#sail-${uid})`} stroke="#facc15" strokeWidth={1} />
              </g>
            ))}
            <path d="M96 6 L72 11 L96 16 Z" fill="#eab308" />
            <path d="M138 6 L116 11 L138 16 Z" fill="#dc2626" />
          </g>
        )}

        {/* LV.19: 100문급 해왕의 지배자 */}
        {lv === 19 && (
          <g>
            <line x1="186" y1="78" x2="224" y2="54" stroke="#f59e0b" strokeWidth={4.5} />
            {/* Obsidian hull + gold armored ram */}
            <path d="M8 52 L64 52 L84 76 L196 76 L206 94 L174 118 L22 118 Z" fill={`url(#hull-${uid})`} stroke="#f59e0b" strokeWidth={1.6} />
            <path d="M192 86 L210 92 L182 104 Z" fill="#f59e0b" stroke="#78350f" strokeWidth={1} />
            {renderCannonPorts(13, 28, 178, 86, true)}
            {renderCannonPorts(13, 30, 174, 97, true)}
            {renderCannonPorts(11, 36, 166, 108, true)}
            {[46, 94, 140, 172].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 1 || idx === 2 ? 4 : 14} width={5} height={74} fill="#18181b" stroke="#f59e0b" strokeWidth={0.6} />
                <path d={`M${mx - 17} ${idx === 1 || idx === 2 ? 10 : 20} L${mx + 21} ${idx === 1 || idx === 2 ? 10 : 20} L${mx + 19} 40 L${mx - 15} 40 Z`} fill="#18181b" stroke="#f59e0b" strokeWidth={1.1} />
                <path d={`M${mx - 20} 42 L${mx + 24} 42 L${mx + 22} 72 L${mx - 18} 72 Z`} fill="#27272a" stroke="#ef4444" strokeWidth={1.1} />
                <circle cx={mx + 2} cy={57} r={4} fill="#f59e0b" />
              </g>
            ))}
            <path d="M94 4 L66 10 L94 16 Z" fill="#ef4444" />
          </g>
        )}

        {/* LV.20: 신화 속 유령 전열함 */}
        {lv === 20 && (
          <g>
            <line x1="184" y1="78" x2="222" y2="54" stroke="#38bdf8" strokeWidth={4} />
            {/* Ghostly skull prow */}
            <circle cx="192" cy="84" r={7.5} fill="#e0f2fe" stroke="#38bdf8" strokeWidth={1.2} />
            <circle cx="195" cy="83" r={1.8} fill="#7c3aed" />
            <path d="M10 54 L62 54 L80 76 L192 76 L172 118 L24 118 Z" fill={`url(#hull-${uid})`} stroke="#38bdf8" strokeWidth={1.6} opacity={0.94} />
            <path d="M18 86 L186 86" stroke="#c084fc" strokeWidth={2.2} />
            {renderCannonPorts(12, 32, 174, 94, true)}
            {renderCannonPorts(12, 36, 170, 106, true)}
            {/* Tattered glowing cyan/violet ghost sails */}
            {[50, 98, 144].map((mx, idx) => (
              <g key={mx}>
                <rect x={mx} y={idx === 1 ? 6 : 16} width={4.8} height={72} fill="#1e1b4b" stroke="#38bdf8" strokeWidth={0.7} />
                <path
                  d={`M${mx - 19} ${idx === 1 ? 12 : 22} Q${mx + 2} 24 ${mx + 23} ${idx === 1 ? 12 : 22} L${mx + 20} 42 L${mx + 10} 37 L${mx} 43 L${mx - 9} 36 L${mx - 18} 43 Z`}
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth={1.2}
                  opacity={0.9}
                />
                <path
                  d={`M${mx - 22} 45 Q${mx + 2} 54 ${mx + 26} 45 L${mx + 22} 74 L${mx + 11} 67 L${mx} 75 L${mx - 11} 68 L${mx - 20} 75 Z`}
                  fill="#1e1b4b"
                  stroke="#c084fc"
                  strokeWidth={1.2}
                  opacity={0.88}
                />
              </g>
            ))}
            {/* Floating spirit wisps */}
            <circle cx="34" cy="40" r={3} fill="#38bdf8" opacity={0.8} className="animate-pulse" />
            <circle cx="178" cy="34" r={3.5} fill="#c084fc" opacity={0.8} className="animate-pulse" />
            <circle cx="122" cy="14" r={2.5} fill="#7dd3fc" opacity={0.9} className="animate-pulse" />
            <path d="M98 6 L72 11 L98 16 Z" fill="#38bdf8" />
          </g>
        )}
      </g>
    </svg>
  );
}
