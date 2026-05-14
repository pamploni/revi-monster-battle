/**
 * Portraits estilizados de folclore. Cada um é uma composição abstrata
 * em SVG — não uma ilustração literal — com fundo de elemento + figura.
 *
 * Para monstros com `image_url = "portrait:<key>"`, usamos o SVG do
 * registry. Imagens em base64/data URL ou URLs externas viram <img>.
 * Sem imagem, cai num sigilo de iniciais (PortraitGeneric).
 */

import { useMemo, type CSSProperties } from "react";
import type { Monster, ElementKey } from "../domain/types";

const ELEMENT_GRADIENTS: Record<ElementKey, [string, string, string]> = {
  fire: ["#ff8b3d", "#c43d4b", "#5b0e1e"],
  water: ["#7bd0ff", "#3a7fd1", "#0e2a55"],
  forest: ["#5fd49a", "#1f8a5b", "#0a3826"],
  trick: ["#cea3ff", "#7c44d0", "#2a1454"],
  shadow: ["#a784ff", "#6b3fd1", "#1e0e3d"],
  earth: ["#e8b97a", "#a87a44", "#3a2410"],
};

function Backdrop({ element, idPrefix }: { element: ElementKey; idPrefix: string }) {
  const [c1, c2, c3] = ELEMENT_GRADIENTS[element];
  return (
    <>
      <defs>
        <radialGradient id={`${idPrefix}-bg`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.45" />
          <stop offset="55%" stopColor={c2} stopOpacity="0.25" />
          <stop offset="100%" stopColor={c3} stopOpacity="0.0" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-floor`} cx="50%" cy="90%" r="55%">
          <stop offset="0%" stopColor={c2} stopOpacity="0.55" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-fig`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0612" />
          <stop offset="55%" stopColor="#0a0612" />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <filter id={`${idPrefix}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <rect x="0" y="0" width="200" height="260" fill={`url(#${idPrefix}-bg)`} />
      <ellipse cx="100" cy="240" rx="80" ry="14" fill={`url(#${idPrefix}-floor)`} />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle
          key={i}
          cx={20 + ((i * 37) % 160) + (i % 3) * 2}
          cy={20 + ((i * 53) % 220)}
          r={0.6 + ((i * 7) % 3) * 0.4}
          fill="#fff"
          opacity={0.18 + ((i * 13) % 30) / 100}
        />
      ))}
    </>
  );
}

const SVG_STYLE: CSSProperties = { width: "100%", height: "100%" };

function PortraitSaci({ id }: { id: string }) {
  const accent = ELEMENT_GRADIENTS.trick[0];
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element="trick" idPrefix={id} />
      <g opacity="0.55" filter={`url(#${id}-glow)`} fill={accent}>
        <path d="M40 220 C 30 170, 80 160, 70 130 C 60 100, 110 95, 100 70" stroke={accent} strokeWidth="3" fill="none" opacity="0.6" />
        <circle cx="135" cy="80" r="6" />
        <circle cx="155" cy="105" r="4" />
        <circle cx="60" cy="140" r="5" />
      </g>
      <g fill={`url(#${id}-fig)`} stroke={accent} strokeWidth="0.8" strokeOpacity="0.6">
        <path d="M 100 35 L 75 90 L 125 90 Z" />
        <ellipse cx="100" cy="90" rx="32" ry="5" />
        <circle cx="100" cy="105" r="18" />
        <path d="M 80 125 Q 100 122 120 125 L 116 175 Q 100 178 84 175 Z" />
        <path d="M 95 175 L 92 215 L 108 215 L 105 175 Z" />
        <path d="M 82 130 Q 60 145 65 175 L 72 173 Q 72 152 88 142 Z" />
        <path d="M 118 130 Q 138 140 142 168 L 134 170 Q 134 148 116 142 Z" />
      </g>
      <g>
        <rect x="115" y="108" width="22" height="3" rx="1" fill="#5a3a22" transform="rotate(-15 126 109)" />
        <circle cx="139" cy="103" r="3.5" fill="#ff8b3d">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="1.4s" repeatCount="indefinite" />
        </circle>
      </g>
      <path d="M 100 35 L 80 80 L 120 80 Z" fill="#c43d4b" opacity="0.75" />
      <circle cx="93" cy="105" r="1.6" fill={accent} />
      <circle cx="107" cy="105" r="1.6" fill={accent} />
    </svg>
  );
}

function PortraitCurupira({ id }: { id: string }) {
  const accent = ELEMENT_GRADIENTS.forest[0];
  const fire = "#ff8b3d";
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element="forest" idPrefix={id} />
      <g opacity="0.35" fill="#0a3826">
        <polygon points="20,260 35,150 50,260" />
        <polygon points="150,260 170,140 185,260" />
        <polygon points="0,260 10,180 22,260" />
      </g>
      <g fill={`url(#${id}-fig)`} stroke={accent} strokeWidth="0.8" strokeOpacity="0.6">
        <circle cx="100" cy="105" r="22" />
        <path d="M 78 128 Q 100 124 122 128 L 118 195 Q 100 200 82 195 Z" />
        <path d="M 78 135 Q 60 155 60 195 L 70 196 Q 70 162 85 148 Z" />
        <path d="M 122 135 Q 142 145 145 180 L 137 185 Q 134 158 118 148 Z" />
        <path d="M 88 198 Q 86 230 80 240 L 60 240 Q 65 232 76 215 Z" />
        <path d="M 112 198 Q 114 230 120 240 L 140 240 Q 135 232 124 215 Z" />
      </g>
      <g filter={`url(#${id}-glow)`}>
        <path d="M 80 95 Q 75 60 95 50 Q 100 70 100 80 Q 105 55 115 50 Q 125 70 120 95 Q 130 70 125 95 Z" fill={fire} />
        <path d="M 85 90 Q 90 65 100 60 Q 110 65 115 90 Z" fill="#ffd66a" />
      </g>
      <circle cx="92" cy="108" r="2.2" fill="#ffd66a" />
      <circle cx="108" cy="108" r="2.2" fill="#ffd66a" />
      <line x1="148" y1="100" x2="148" y2="220" stroke="#5a3a22" strokeWidth="3" />
      <polygon points="148,98 144,108 152,108" fill="#d9d1bf" />
    </svg>
  );
}

function PortraitBoitata({ id }: { id: string }) {
  const accent = ELEMENT_GRADIENTS.fire[0];
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element="fire" idPrefix={id} />
      <g fill="none" stroke="#0a0612" strokeWidth="22" strokeLinecap="round" opacity="0.95">
        <path d="M 60 220 Q 30 170 80 140 Q 140 110 120 70 Q 100 35 140 30" />
      </g>
      <g fill="none" stroke={accent} strokeWidth="22" strokeLinecap="round" opacity="0.35">
        <path d="M 60 220 Q 30 170 80 140 Q 140 110 120 70 Q 100 35 140 30" />
      </g>
      <g fill="#ffd97a" opacity="0.75">
        {[0.05, 0.18, 0.32, 0.46, 0.6, 0.74, 0.88].map((t, i) => (
          <circle key={i} cx={60 + Math.sin(t * Math.PI * 1.6) * 40 + t * 45} cy={220 - t * 190} r="2.2" />
        ))}
      </g>
      <g>
        <ellipse cx="140" cy="30" rx="22" ry="14" fill="#0a0612" />
        <ellipse cx="140" cy="30" rx="22" ry="14" fill={accent} opacity="0.18" />
        <circle cx="148" cy="26" r="3" fill="#ffd97a">
          <animate attributeName="r" values="3;4;3" dur="1.2s" repeatCount="indefinite" />
        </circle>
        <circle cx="148" cy="26" r="1.5" fill="#fff" />
        <path d="M 158 32 L 168 30 L 158 34 Z" fill="#c43d4b" />
      </g>
      <g filter={`url(#${id}-glow)`} opacity="0.7">
        <circle cx="100" cy="100" r="6" fill={accent} />
        <circle cx="160" cy="120" r="4" fill="#ffd97a" />
        <circle cx="50" cy="180" r="5" fill={accent} />
      </g>
    </svg>
  );
}

function PortraitIara({ id }: { id: string }) {
  const accent = ELEMENT_GRADIENTS.water[0];
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element="water" idPrefix={id} />
      <g opacity="0.55">
        <path d="M 0 200 Q 50 188 100 200 T 200 200 L 200 260 L 0 260 Z" fill="#0e2a55" />
        <path d="M 0 215 Q 50 205 100 215 T 200 215 L 200 260 L 0 260 Z" fill="#1a3f7a" opacity="0.7" />
        <path d="M 0 232 Q 50 224 100 232 T 200 232 L 200 260 L 0 260 Z" fill={accent} opacity="0.35" />
      </g>
      <g fill={`url(#${id}-fig)`} stroke={accent} strokeWidth="0.8" strokeOpacity="0.7">
        <circle cx="100" cy="80" r="20" />
        <path d="M 80 100 Q 100 98 120 100 L 115 165 Q 100 168 85 165 Z" />
        <path d="M 78 110 Q 60 145 78 175 L 88 168 Q 78 145 88 122 Z" />
        <path d="M 122 110 Q 140 145 122 175 L 112 168 Q 122 145 112 122 Z" />
        <path d="M 85 165 Q 75 200 95 220 Q 105 230 120 220 Q 138 200 115 165 Z" />
      </g>
      <g fill="#0a0612">
        <path d="M 80 80 Q 60 110 65 160 Q 70 130 80 110 Z" />
        <path d="M 120 80 Q 140 110 135 160 Q 130 130 120 110 Z" />
        <path d="M 100 60 Q 75 60 78 88 Q 90 72 100 72 Q 110 72 122 88 Q 125 60 100 60 Z" />
      </g>
      <circle cx="93" cy="82" r="1.8" fill="#7bd0ff" />
      <circle cx="107" cy="82" r="1.8" fill="#7bd0ff" />
      <g fill="#7bd0ff" opacity="0.8">
        <circle cx="30" cy="210" r="1.5" />
        <circle cx="170" cy="220" r="1.2" />
        <circle cx="80" cy="240" r="1.5" />
      </g>
    </svg>
  );
}

function PortraitMapinguari({ id }: { id: string }) {
  const accent = ELEMENT_GRADIENTS.earth[0];
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element="earth" idPrefix={id} />
      <g fill={`url(#${id}-fig)`} stroke={accent} strokeWidth="0.8" strokeOpacity="0.5">
        <path d="M 50 230 Q 35 160 60 110 Q 80 60 100 55 Q 125 60 145 115 Q 165 165 150 230 Z" />
      </g>
      <g stroke="#3a2410" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9">
        {Array.from({ length: 28 }).map((_, i) => {
          const a = (i / 28) * Math.PI * 2;
          const cx = 100, cy = 145, rIn = 50, rOut = 64;
          const x1 = cx + Math.cos(a) * rIn;
          const y1 = cy + Math.sin(a) * rIn * 1.2;
          const x2 = cx + Math.cos(a) * rOut;
          const y2 = cy + Math.sin(a) * rOut * 1.2;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <g>
        <ellipse cx="100" cy="170" rx="28" ry="10" fill="#1a0a05" />
        <g fill="#e8b97a">
          {Array.from({ length: 7 }).map((_, i) => (
            <polygon key={i} points={`${78 + i * 7.3},162 ${80 + i * 7.3},175 ${82 + i * 7.3},162`} />
          ))}
        </g>
        <ellipse cx="100" cy="173" rx="14" ry="3" fill="#c43d4b" opacity="0.7" />
      </g>
      <g>
        <circle cx="100" cy="100" r="11" fill="#ffd97a" />
        <circle cx="100" cy="100" r="6" fill="#1a0a05" />
        <circle cx="102" cy="98" r="2" fill="#fff" />
      </g>
      <path d="M 92 220 L 88 250 L 116 250 L 112 220 Z" fill="#0a0612" />
    </svg>
  );
}

function PortraitCuca({ id }: { id: string }) {
  const accent = ELEMENT_GRADIENTS.shadow[0];
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element="shadow" idPrefix={id} />
      <circle cx="155" cy="55" r="22" fill="#cea3ff" opacity="0.4" />
      <circle cx="155" cy="55" r="22" fill="none" stroke="#cea3ff" strokeWidth="1" opacity="0.6" />
      <g fill={`url(#${id}-fig)`} stroke={accent} strokeWidth="0.8" strokeOpacity="0.6">
        <path d="M 60 240 Q 50 175 75 145 L 125 145 Q 150 175 140 240 Z" />
        <path d="M 65 110 Q 70 80 100 75 Q 165 78 170 105 L 170 120 Q 160 130 100 130 Q 75 130 70 120 Z" />
        <path d="M 75 122 Q 100 138 165 124 L 165 130 Q 140 138 100 138 Q 80 138 75 130 Z" />
      </g>
      <g fill="#e8c485">
        {Array.from({ length: 9 }).map((_, i) => (
          <polygon key={i} points={`${80 + i * 10},122 ${83 + i * 10},132 ${86 + i * 10},122`} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <polygon key={i} points={`${85 + i * 10},132 ${88 + i * 10},124 ${91 + i * 10},132`} />
        ))}
      </g>
      <g>
        <ellipse cx="90" cy="98" rx="6" ry="4" fill="#ffd97a" />
        <ellipse cx="115" cy="98" rx="6" ry="4" fill="#ffd97a" />
        <path d="M 87 98 Q 90 96 93 98" stroke="#1a0a05" strokeWidth="1.5" fill="none" />
        <path d="M 112 98 Q 115 96 118 98" stroke="#1a0a05" strokeWidth="1.5" fill="none" />
      </g>
      <g fill="#0a0612" stroke={accent} strokeWidth="0.5">
        <path d="M 70 200 L 55 215 L 60 218 L 75 210 Z" />
        <path d="M 130 200 L 145 215 L 140 218 L 125 210 Z" />
      </g>
    </svg>
  );
}

function PortraitMula({ id }: { id: string }) {
  const accent = ELEMENT_GRADIENTS.fire[0];
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element="fire" idPrefix={id} />
      <g fill={`url(#${id}-fig)`} stroke={accent} strokeWidth="0.8" strokeOpacity="0.6">
        <ellipse cx="105" cy="155" rx="55" ry="28" />
        <path d="M 145 140 Q 165 115 165 100 L 150 100 Q 145 125 130 138 Z" />
        <path d="M 75 175 L 70 215 L 80 215 L 85 178 Z" />
        <path d="M 95 178 L 90 220 L 100 220 L 105 180 Z" />
        <path d="M 120 178 L 122 220 L 132 220 L 130 180 Z" />
        <path d="M 140 175 L 148 215 L 158 215 L 152 178 Z" />
        <path d="M 50 150 Q 30 145 25 165 Q 45 162 60 158 Z" />
      </g>
      <g filter={`url(#${id}-glow)`}>
        <path d="M 150 100 Q 140 70 160 50 Q 165 75 175 70 Q 178 90 165 105 Q 175 95 168 110 Z" fill={accent} />
        <path d="M 158 95 Q 155 75 165 65 Q 168 80 172 80 Q 172 95 165 102 Z" fill="#ffd66a" />
        <circle cx="166" cy="78" r="2" fill="#fff" />
      </g>
      <g fill={accent} opacity="0.75">
        <circle cx="75" cy="215" r="4" />
        <circle cx="95" cy="220" r="4" />
        <circle cx="127" cy="220" r="4" />
        <circle cx="153" cy="215" r="4" />
      </g>
    </svg>
  );
}

function PortraitLobisomem({ id }: { id: string }) {
  const accent = ELEMENT_GRADIENTS.shadow[0];
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element="shadow" idPrefix={id} />
      <circle cx="100" cy="55" r="30" fill="#f6efe0" opacity="0.8" />
      <circle cx="92" cy="48" r="4" fill="#918aa3" opacity="0.5" />
      <circle cx="110" cy="62" r="3" fill="#918aa3" opacity="0.5" />
      <circle cx="100" cy="55" r="32" fill="none" stroke="#cea3ff" strokeWidth="1.5" opacity="0.6" />
      <g fill="#0a0612" stroke={accent} strokeWidth="1" strokeOpacity="0.7">
        <path d="M 70 250 Q 55 200 75 160 Q 85 145 100 140 Q 120 145 130 165 Q 145 200 135 250 Z" />
        <path d="M 100 140 Q 105 120 130 115 L 165 90 L 158 115 Q 155 125 140 132 Q 125 138 110 140 Z" />
        <path d="M 130 115 L 132 100 L 140 112 Z" />
        <path d="M 120 116 L 118 102 L 128 110 Z" />
        <path d="M 78 165 Q 60 195 70 230 L 80 228 Q 75 200 88 178 Z" />
      </g>
      <circle cx="148" cy="115" r="2.2" fill="#ffd97a" />
      <g fill="#f6efe0">
        <polygon points="160,110 162,118 164,110" />
        <polygon points="156,112 158,120 160,112" />
      </g>
      <g stroke={accent} strokeWidth="1" fill="none" opacity="0.5">
        <path d="M 168 92 Q 175 88 180 95" />
        <path d="M 170 100 Q 180 100 185 108" />
      </g>
    </svg>
  );
}

function PortraitGeneric({ monster, id }: { monster: Monster; id: string }) {
  const el: ElementKey = monster.element || "shadow";
  const accent = ELEMENT_GRADIENTS[el][0];
  const initials = (monster.name || "??")
    .split(/\s+/)
    .slice(0, 2)
    .map(s => s[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" style={SVG_STYLE}>
      <Backdrop element={el} idPrefix={id} />
      <g transform="translate(100 130)">
        <circle r="60" fill="none" stroke={accent} strokeWidth="1" opacity="0.4" />
        <circle r="48" fill="none" stroke={accent} strokeWidth="0.6" opacity="0.3" />
        <polygon points="0,-50 47,-15 29,40 -29,40 -47,-15" fill="none" stroke={accent} strokeWidth="1.2" opacity="0.55" />
        <circle r="38" fill="#0a0612" />
        <circle r="38" fill={accent} opacity="0.12" />
        <text
          x="0"
          y="0"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="Cinzel Decorative, serif"
          fontWeight="900"
          fontSize="34"
          fill={accent}
          style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.3))" }}
        >
          {initials || "?"}
        </text>
      </g>
    </svg>
  );
}

export const PORTRAIT_REGISTRY: Record<string, (p: { id: string }) => JSX.Element> = {
  saci: PortraitSaci,
  curupira: PortraitCurupira,
  boitata: PortraitBoitata,
  iara: PortraitIara,
  mapinguari: PortraitMapinguari,
  cuca: PortraitCuca,
  mula: PortraitMula,
  lobisomem: PortraitLobisomem,
};

interface PortraitProps {
  monster: Monster;
  size?: number | string;
}

export function Portrait({ monster, size }: PortraitProps) {
  const uid = useMemo(
    () => "p" + (monster.id || Math.random().toString(36).slice(2)),
    [monster.id],
  );
  const url = monster.image_url || "";
  const wrapStyle: CSSProperties = {
    width: size ?? "100%",
    height: size ?? "100%",
    position: "relative",
    overflow: "hidden",
    borderRadius: "inherit",
  };

  if (url.startsWith("portrait:")) {
    const key = url.slice("portrait:".length);
    const Comp = PORTRAIT_REGISTRY[key];
    if (Comp) {
      return (
        <div style={wrapStyle}>
          <Comp id={uid} />
        </div>
      );
    }
  }
  if (url && /^(https?:|data:|\/|\.\.?\/)/.test(url)) {
    return (
      <div style={wrapStyle}>
        <img
          src={url}
          alt={monster.name}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          onError={e => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
      </div>
    );
  }
  return (
    <div style={wrapStyle}>
      <PortraitGeneric monster={monster} id={uid} />
    </div>
  );
}
