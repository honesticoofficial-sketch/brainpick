'use client';

import React, { useId } from 'react';

interface WeaponIllustrationProps {
  level: number;
  className?: string;
}

function clampWeaponLevel(level: number): number {
  return Math.max(1, Math.min(10, Math.round(level)));
}

export default function WeaponIllustration({ level, className = '' }: WeaponIllustrationProps) {
  const uid = useId().replace(/:/g, '');
  const lv = clampWeaponLevel(level);

  return (
    <svg
      viewBox="0 0 120 120"
      className={`select-none overflow-visible ${className}`}
      role="img"
      aria-label={`Lv.${lv} 무기 일러스트`}
    >
      <defs>
        <linearGradient id={`steel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="50%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`rust-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8a29e" />
          <stop offset="60%" stopColor="#78350f" />
          <stop offset="100%" stopColor="#44403c" />
        </linearGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id={`aura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={lv === 10 ? '#38bdf8' : '#fbbf24'} stopOpacity="0.45" />
          <stop offset="100%" stopColor={lv === 10 ? '#6366f1' : '#f59e0b'} stopOpacity="0" />
        </radialGradient>
      </defs>

      {lv >= 9 && <circle cx={60} cy={60} r={54} fill={`url(#aura-${uid})`} />}

      {/* LV.1: 녹슨 단검 */}
      {lv === 1 && (
        <g transform="rotate(-35 60 60)">
          {/* Chipped rusty blade */}
          <path
            d="M54 20 L62 10 L66 56 L62 59 L56 62 L58 68 L54 70 Z"
            fill={`url(#rust-${uid})`}
            stroke="#292524"
            strokeWidth={1.6}
          />
          <rect x="46" y="70" width="28" height="6" rx={2} fill="#57534e" stroke="#1c1917" strokeWidth={1.2} />
          <rect x="55" y="76" width="10" height="26" rx={2} fill="#78350f" stroke="#291508" strokeWidth={1.2} />
          <path d="M55 82 L65 86 M55 90 L65 94" stroke="#451a03" strokeWidth={1.5} />
        </g>
      )}

      {/* LV.2: 커틀라스 해적도 */}
      {lv === 2 && (
        <g transform="rotate(-32 60 60)">
          {/* Curved broad cutlass blade */}
          <path d="M58 14 Q76 34 65 74 L54 74 Q62 40 58 14 Z" fill={`url(#steel-${uid})`} stroke="#334155" strokeWidth={1.5} />
          {/* Brass D-guard knuckle bow */}
          <path d="M46 74 L74 74" stroke={`url(#gold-${uid})`} strokeWidth={4} strokeLinecap="round" />
          <path d="M72 74 Q84 88 64 102" fill="none" stroke={`url(#gold-${uid})`} strokeWidth={4} strokeLinecap="round" />
          <rect x="55" y="76" width="10" height="24" rx={2} fill="#7c2d12" stroke="#291508" strokeWidth={1.2} />
          <circle cx="60" cy="102" r={5} fill={`url(#gold-${uid})`} />
        </g>
      )}

      {/* LV.3: 낡은 화승총 */}
      {lv === 3 && (
        <g transform="rotate(-24 60 60)">
          {/* Long wooden stock + iron barrel */}
          <path d="M12 68 L36 62 L106 54 L106 62 L44 70 L20 82 Z" fill="#78350f" stroke="#291508" strokeWidth={1.4} />
          <rect x="34" y="54" width="76" height="6" rx={1.5} fill="#52525b" stroke="#18181b" strokeWidth={1.2} />
          {/* Matchlock serpentine arm with glowing red ember */}
          <path d="M46 60 Q48 48 56 50" fill="none" stroke="#a1a1aa" strokeWidth={2.6} />
          <circle cx="57" cy="50" r={3} fill="#ef4444" className="animate-pulse" />
          <circle cx="57" cy="50" r={5.5} fill="#f97316" opacity={0.4} />
        </g>
      )}

      {/* LV.4: 쌍권총 플린트락 */}
      {lv === 4 && (
        <g>
          {[-26, 26].map((deg, idx) => (
            <g key={idx} transform={`rotate(${deg} 60 64) translate(${idx === 0 ? -4 : 4}, 0)`}>
              <path d="M36 68 Q30 82 26 92 L36 94 L46 72 Z" fill="#78350f" stroke="#291508" strokeWidth={1.3} />
              <rect x="36" y="54" width="52" height="7" rx={2} fill={`url(#steel-${uid})`} stroke="#1e293b" strokeWidth={1.2} />
              <rect x="34" y="60" width="22" height="8" rx={2} fill="#92400e" />
              <path d="M44 54 L48 46 L52 54" fill="#d97706" stroke="#78350f" strokeWidth={1} />
              <circle cx="28" cy="92" r={4} fill={`url(#gold-${uid})`} />
            </g>
          ))}
        </g>
      )}

      {/* LV.5: 정교한 레이피어 & 4연발 권총 */}
      {lv === 5 && (
        <g>
          {/* Slender rapier */}
          <g transform="rotate(-38 60 60)">
            <polygon points="58,10 62,10 61,72 59,72" fill={`url(#steel-${uid})`} stroke="#475569" strokeWidth={1} />
            <path d="M48 72 Q60 62 72 72 Q60 80 48 72 Z" fill="none" stroke={`url(#gold-${uid})`} strokeWidth={2.5} />
            <path d="M44 72 L76 72" stroke={`url(#gold-${uid})`} strokeWidth={3} strokeLinecap="round" />
            <rect x="57" y="74" width="6" height="22" fill="#1e293b" />
            <circle cx="60" cy="98" r={4.5} fill={`url(#gold-${uid})`} />
          </g>
          {/* 4-barrel pepperbox */}
          <g transform="translate(20, 26) rotate(14 40 40)">
            <path d="M24 44 L16 62 L25 64 L32 48 Z" fill="#78350f" stroke="#291508" strokeWidth={1.2} />
            <rect x="26" y="34" width="38" height="5" fill={`url(#steel-${uid})`} stroke="#334155" strokeWidth={0.9} />
            <rect x="26" y="40" width="38" height="5" fill={`url(#steel-${uid})`} stroke="#334155" strokeWidth={0.9} />
            <circle cx="30" cy="40" r={5} fill={`url(#gold-${uid})`} />
          </g>
        </g>
      )}

      {/* LV.6: 화약 폭탄과 도끼창 */}
      {lv === 6 && (
        <g>
          {/* Halberd axe-spear */}
          <g transform="rotate(-30 60 60)">
            <rect x="57" y="16" width="6" height="92" rx={2} fill="#573215" stroke="#291508" strokeWidth={1.2} />
            <polygon points="60,6 54,24 66,24" fill={`url(#steel-${uid})`} stroke="#334155" strokeWidth={1.2} />
            <path d="M62 24 Q88 22 86 50 Q74 44 62 46 Z" fill={`url(#steel-${uid})`} stroke="#1e293b" strokeWidth={1.4} />
          </g>
          {/* Sparking iron grenade bomb */}
          <g transform="translate(24, 24)">
            <circle cx="62" cy="64" r={16} fill="#18181b" stroke="#52525b" strokeWidth={1.6} />
            <circle cx="56" cy="58" r={4} fill="#52525b" opacity={0.5} />
            <rect x="58" y="44" width="8" height="6" fill="#52525b" />
            <path d="M62 44 Q68 32 76 36" fill="none" stroke="#d97706" strokeWidth={2.5} />
            <circle cx="77" cy="36" r={4} fill="#facc15" className="animate-pulse" />
            <circle cx="77" cy="36" r={6.5} fill="#ef4444" opacity={0.45} />
          </g>
        </g>
      )}

      {/* LV.7: 명장의 보검과 쌍권총 */}
      {lv === 7 && (
        <g>
          {/* Dragon-hilt master sabre */}
          <g transform="rotate(-36 58 60)">
            <path d="M58 10 Q74 36 64 74 L55 74 Q62 40 58 10 Z" fill={`url(#steel-${uid})`} stroke="#0f172a" strokeWidth={1.4} />
            <path d="M44 74 L76 72" stroke={`url(#gold-${uid})`} strokeWidth={4.2} strokeLinecap="round" />
            <circle cx="44" cy="74" r={3} fill="#ef4444" />
            <rect x="55" y="75" width="9" height="22" fill="#991b1b" />
            <circle cx="60" cy="100" r={5} fill={`url(#gold-${uid})`} />
          </g>
          {/* Ivory-gripped twin pistols */}
          <g transform="translate(22, 22) rotate(18 40 46)">
            <path d="M22 48 L15 66 L24 68 L31 50 Z" fill="#fef3c7" stroke="#b45309" strokeWidth={1.2} />
            <rect x="24" y="38" width="44" height="7" rx={2} fill={`url(#steel-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth={1} />
          </g>
        </g>
      )}

      {/* LV.8: 개량형 연발 화승총 & 강철 갑옷 */}
      {lv === 8 && (
        <g>
          {/* Polished steel cuirass chestplate */}
          <path d="M36 30 L50 24 L60 30 L70 24 L84 30 L88 54 L78 86 L60 94 L42 86 L32 54 Z" fill={`url(#steel-${uid})`} stroke="#334155" strokeWidth={1.8} />
          <path d="M60 30 L60 92" stroke="#475569" strokeWidth={1.5} />
          <path d="M40 54 Q60 62 80 54" fill="none" stroke={`url(#gold-${uid})`} strokeWidth={2.4} />
          {/* Repeating rifle angled across front */}
          <g transform="rotate(-22 60 64)">
            <rect x="16" y="60" width="88" height="6" rx={2} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.1} />
            <rect x="20" y="65" width="40" height="7" rx={2} fill="#78350f" />
            <circle cx="52" cy="60" r={4} fill={`url(#gold-${uid})`} />
          </g>
        </g>
      )}

      {/* LV.9: 황금 해적왕의 무구 세트 */}
      {lv === 9 && (
        <g>
          {/* Admiral emblem wreath */}
          <circle cx="60" cy="60" r={42} fill="none" stroke={`url(#gold-${uid})`} strokeWidth={2} strokeDasharray="5 3" />
          {/* Jeweled golden sabre */}
          <g transform="rotate(-38 60 60)">
            <path d="M58 10 Q74 36 64 74 L55 74 Q62 40 58 10 Z" fill={`url(#gold-${uid})`} stroke="#92400e" strokeWidth={1.5} />
            <path d="M44 74 L76 74" stroke={`url(#gold-${uid})`} strokeWidth={4.5} strokeLinecap="round" />
            <circle cx="60" cy="74" r={4} fill="#dc2626" />
            <rect x="55" y="76" width="9" height="22" fill="#451a03" />
            <circle cx="60" cy="100" r={5.5} fill={`url(#gold-${uid})`} />
          </g>
          {/* Jeweled golden pistol */}
          <g transform="rotate(34 60 60)">
            <path d="M36 68 L28 92 L38 94 L46 72 Z" fill={`url(#gold-${uid})`} stroke="#78350f" strokeWidth={1.4} />
            <rect x="36" y="54" width="54" height="8" rx={2} fill={`url(#gold-${uid})`} stroke="#78350f" strokeWidth={1.3} />
            <circle cx="52" cy="58" r={3} fill="#06b6d4" />
          </g>
        </g>
      )}

      {/* LV.10: 전설의 심해 제독 신기 세트 */}
      {lv === 10 && (
        <g>
          {/* Lightning-infused halo */}
          <path d="M22 34 L34 22 L28 40 M96 34 L86 22 L92 40" stroke="#38bdf8" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          {/* Twin golden hand-cannons at bottom flanks */}
          <rect x="16" y="72" width="28" height="10" rx={3} fill={`url(#gold-${uid})`} stroke="#38bdf8" strokeWidth={1.2} transform="rotate(-18 30 77)" />
          <rect x="76" y="72" width="28" height="10" rx={3} fill={`url(#gold-${uid})`} stroke="#38bdf8" strokeWidth={1.2} transform="rotate(18 90 77)" />
          {/* Mythic Abyssal Admiral Greatsword */}
          <polygon points="60,6 68,26 65,78 55,78 52,26" fill={`url(#steel-${uid})`} stroke="#38bdf8" strokeWidth={1.8} />
          <path d="M60 16 L60 74" stroke="#38bdf8" strokeWidth={2.4} />
          <path d="M36 78 Q60 68 84 78 L78 86 L42 86 Z" fill={`url(#gold-${uid})`} stroke="#78350f" strokeWidth={1.4} />
          <circle cx="60" cy="80" r={5.5} fill="#38bdf8" stroke="#f8fafc" strokeWidth={1.2} />
          <rect x="55" y="86" width="10" height="20" fill="#1e1b4b" stroke={`url(#gold-${uid})`} strokeWidth={1.2} />
          <circle cx="60" cy="109" r={5.5} fill={`url(#gold-${uid})`} />
        </g>
      )}
    </svg>
  );
}
