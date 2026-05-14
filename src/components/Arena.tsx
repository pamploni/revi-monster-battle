import { useMemo, type CSSProperties } from "react";

function ArenaSVG() {
  return (
    <svg
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMax slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id="arena-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0820" />
          <stop offset="55%" stopColor="#13102e" />
          <stop offset="85%" stopColor="#1c1538" />
          <stop offset="100%" stopColor="#0a0816" />
        </linearGradient>
        <radialGradient id="arena-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffeec6" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#cea3ff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#cea3ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="arena-moon" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fff6dc" />
          <stop offset="80%" stopColor="#e7d3a8" />
          <stop offset="100%" stopColor="#8a7350" />
        </radialGradient>
        <linearGradient id="arena-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a895d8" stopOpacity="0" />
          <stop offset="60%" stopColor="#a895d8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#a895d8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="arena-floor" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#4a4258" />
          <stop offset="55%" stopColor="#2a2438" />
          <stop offset="100%" stopColor="#0e0a1c" />
        </radialGradient>
        <radialGradient id="arena-spot" cx="50%" cy="30%" r="55%">
          <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#ffd97a" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffd97a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="arena-rune-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e9c46a" stopOpacity="0.45" />
          <stop offset="80%" stopColor="#e9c46a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="1920" height="1080" fill="url(#arena-sky)" />

      <g fill="#fff">
        {Array.from({ length: 60 }).map((_, i) => {
          const x = (i * 173) % 1920;
          const y = ((i * 91) % 540) + 20;
          const r = 0.4 + ((i * 7) % 10) / 10;
          const o = 0.25 + ((i * 13) % 75) / 100;
          return <circle key={i} cx={x} cy={y} r={r} opacity={o} />;
        })}
      </g>

      <circle cx="1380" cy="220" r="320" fill="url(#arena-moonglow)" />
      <circle cx="1380" cy="220" r="92" fill="url(#arena-moon)" />
      <g fill="#9b8460" opacity="0.55">
        <ellipse cx="1355" cy="200" rx="11" ry="7" />
        <ellipse cx="1400" cy="245" rx="7" ry="5" />
        <ellipse cx="1370" cy="260" rx="5" ry="4" />
        <ellipse cx="1410" cy="200" rx="4" ry="3" />
      </g>

      <g fill="#0c0a1a" opacity="0.95">
        <rect x="0" y="600" width="1920" height="40" />
        {Array.from({ length: 14 }).map((_, i) => {
          const x = i * 145;
          return (
            <g key={"arch-far-" + i}>
              <rect x={x} y="500" width="100" height="100" />
              <path d={`M${x} 500 Q ${x + 50} 460 ${x + 100} 500 Z`} />
            </g>
          );
        })}
      </g>
      <g fill="#15102a">
        <rect x="0" y="700" width="1920" height="50" />
        {Array.from({ length: 9 }).map((_, i) => {
          const x = i * 220 + 20;
          return (
            <g key={"arch-mid-" + i}>
              <rect x={x} y="560" width="160" height="140" />
              <path d={`M${x} 560 Q ${x + 80} 500 ${x + 160} 560 Z`} />
              <ellipse cx={x + 80} cy={620} rx="55" ry="46" fill="#06050d" />
            </g>
          );
        })}
      </g>

      <g fill="#06050d">
        {Array.from({ length: 9 }).map((_, i) => {
          const base = i * 220 + 100;
          return (
            <g key={"crowd-" + i}>
              {Array.from({ length: 6 }).map((_, j) => {
                const cx = base + (j - 2.5) * 14 + ((j * 7) % 5);
                const cy = 640 + ((i + j) % 3) * 3;
                return <circle key={j} cx={cx} cy={cy} r="6" />;
              })}
            </g>
          );
        })}
      </g>
      <g fill="#e9c46a" opacity="0.35">
        {Array.from({ length: 18 }).map((_, i) => {
          const cx = ((i * 211) % 1900) + 10;
          const cy = 638 + ((i * 5) % 6);
          return <circle key={i} cx={cx} cy={cy} r="0.9" />;
        })}
      </g>

      <rect x="0" y="620" width="1920" height="160" fill="url(#arena-mist)" />

      <g fill="#040208" opacity="0.96">
        <path d="M -20 1080 L -20 620 Q 60 540 120 580 Q 90 480 160 460 Q 110 380 200 360 L 200 1080 Z" />
        <path d="M 140 540 Q 200 510 230 470 Q 250 510 230 540 Q 200 545 170 555 Z" />
        <path d="M 180 420 Q 240 410 270 380 Q 285 410 270 435 Q 230 450 200 450 Z" />
        <path d="M 1940 1080 L 1940 620 Q 1860 540 1800 580 Q 1830 480 1760 460 Q 1810 380 1720 360 L 1720 1080 Z" />
        <path d="M 1780 540 Q 1720 510 1690 470 Q 1670 510 1690 540 Q 1720 545 1750 555 Z" />
        <path d="M 1740 420 Q 1680 410 1650 380 Q 1635 410 1650 435 Q 1690 450 1720 450 Z" />
      </g>
      <g stroke="#1f2a18" strokeWidth="2" fill="none" opacity="0.9">
        <path d="M 100 360 Q 130 430 110 520 Q 140 600 115 700" />
        <path d="M 180 380 Q 220 460 200 560 Q 240 660 215 760" />
        <path d="M 1820 360 Q 1790 430 1810 520 Q 1780 600 1805 700" />
        <path d="M 1740 380 Q 1700 460 1720 560 Q 1680 660 1705 760" />
      </g>
      <g fill="#1f3818" opacity="0.85">
        {Array.from({ length: 14 }).map((_, i) => {
          const x = 80 + (i % 7) * 20;
          const y = 360 + Math.floor(i / 7) * 80;
          return <path key={"lf-l-" + i} d={`M${x} ${y} l 6 -10 l 6 10 z`} />;
        })}
        {Array.from({ length: 14 }).map((_, i) => {
          const x = 1820 - (i % 7) * 20;
          const y = 360 + Math.floor(i / 7) * 80;
          return <path key={"lf-r-" + i} d={`M${x} ${y} l 6 -10 l 6 10 z`} />;
        })}
      </g>

      <rect x="0" y="0" width="1920" height="1080" fill="url(#arena-spot)" />

      <g>
        <ellipse cx="960" cy="930" rx="720" ry="120" fill="#06050d" opacity="0.85" />
        <ellipse cx="960" cy="900" rx="680" ry="110" fill="url(#arena-floor)" />
        <ellipse cx="960" cy="900" rx="680" ry="110" fill="none" stroke="#b8893a" strokeWidth="3" opacity="0.55" />
        <ellipse cx="960" cy="900" rx="650" ry="100" fill="none" stroke="#3a2a14" strokeWidth="1" opacity="0.7" />
        <ellipse cx="960" cy="900" rx="380" ry="62" fill="url(#arena-rune-glow)" />
        <ellipse cx="960" cy="900" rx="380" ry="62" fill="none" stroke="#e9c46a" strokeWidth="1.5" opacity="0.6" />
        <ellipse cx="960" cy="900" rx="320" ry="52" fill="none" stroke="#e9c46a" strokeWidth="0.8" opacity="0.4" strokeDasharray="6 10" />
        <g fill="#e9c46a" opacity="0.7" fontFamily="serif" fontSize="20" fontWeight="900" textAnchor="middle">
          {["✺", "☾", "✦", "🜂", "◈", "🜄", "✺", "☾"].map((glyph, i) => {
            const a = (i / 8) * Math.PI * 2;
            const x = 960 + Math.cos(a) * 380;
            const y = 905 + Math.sin(a) * 62;
            return (
              <text key={i} x={x} y={y}>
                {glyph}
              </text>
            );
          })}
        </g>
        <g stroke="#0b0814" strokeWidth="1.2" fill="none" opacity="0.7">
          <path d="M 600 900 Q 700 905 820 902" />
          <path d="M 1100 902 Q 1220 908 1320 903" />
          <path d="M 760 920 L 820 925 L 880 918" />
          <path d="M 1040 918 L 1100 924 L 1180 919" />
        </g>
      </g>

      <g opacity="0.4">
        <ellipse cx="960" cy="960" rx="900" ry="60" fill="#a895d8" />
        <ellipse cx="600" cy="970" rx="280" ry="22" fill="#7b6cae" />
        <ellipse cx="1320" cy="970" rx="280" ry="22" fill="#7b6cae" />
      </g>

      <ellipse cx="380" cy="900" rx="220" ry="44" fill="#ff8b3d" opacity="0.18" />
      <ellipse cx="1540" cy="900" rx="220" ry="44" fill="#ff8b3d" opacity="0.18" />
    </svg>
  );
}

function Torch({ side }: { side: "left" | "right" }) {
  const positionStyle: CSSProperties = side === "left" ? { left: "8%" } : { right: "8%" };

  return (
    <div
      style={{
        position: "absolute",
        ...positionStyle,
        bottom: "14%",
        width: 18,
        height: 220,
        zIndex: 2,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 0,
          transform: "translateX(-50%)",
          width: 8,
          height: 170,
          background: "linear-gradient(180deg, #3a2614 0%, #1b0e07 100%)",
          borderRadius: 2,
          boxShadow: "0 6px 12px rgba(0,0,0,0.6)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 32,
          transform: "translateX(-50%)",
          width: 36,
          height: 22,
          background: "linear-gradient(180deg, #6a4a22, #2a1808)",
          borderRadius: "6px 6px 50% 50%",
          boxShadow: "0 4px 10px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.15)",
          border: "1px solid #1a0e04",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: -42,
          transform: "translateX(-50%)",
          width: 46,
          height: 76,
          background: "radial-gradient(50% 70% at 50% 80%, #ff8b3d 0%, #ff6a3d 40%, transparent 80%)",
          filter: "blur(2px)",
          animation: "flame-flicker 1.6s ease-in-out infinite",
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: -22,
          transform: "translateX(-50%)",
          width: 22,
          height: 48,
          background: "radial-gradient(50% 65% at 50% 80%, #fff6dc 0%, #ffd97a 35%, rgba(255,217,122,0) 75%)",
          filter: "blur(1px)",
          animation: "flame-flicker 1.2s ease-in-out infinite reverse",
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -80,
          transform: "translate(-50%, 50%)",
          width: 320,
          height: 80,
          background: "radial-gradient(50% 50% at 50% 50%, rgba(255,138,61,0.32) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}

function Fireflies({ count = 14 }: { count?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        left: ((i * 67) % 90) + 5 + "%",
        bottom: ((i * 53) % 60) + 18 + "%",
        delay: -((i * 0.7) % 4) + "s",
        dur: 3.6 + ((i * 11) % 30) / 10 + "s",
        size: 2 + ((i * 3) % 3),
        hue: i % 3 === 0 ? "#ffd97a" : i % 3 === 1 ? "#e9c46a" : "#ffeec6",
      })),
    [count],
  );

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>
      {items.map((it, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: it.left,
            bottom: it.bottom,
            width: it.size,
            height: it.size,
            borderRadius: "50%",
            background: it.hue,
            boxShadow: `0 0 ${it.size * 4}px ${it.size * 1.5}px ${it.hue}99`,
            animation: `firefly-drift ${it.dur} ease-in-out ${it.delay} infinite`,
            opacity: 0.85,
          }}
        />
      ))}
    </div>
  );
}

export function Arena() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0 }}>
      <ArenaSVG />
      <Torch side="left" />
      <Torch side="right" />
      <Fireflies />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(80% 70% at 50% 55%, transparent 50%, rgba(0,0,0,0.65) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
