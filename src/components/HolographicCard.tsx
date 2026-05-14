/**
 * HolographicCard — carta TCG com foil holográfico + tilt 3D no hover.
 * Pura visual; toda lógica vem por props.
 */

import { useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { Monster, RarityKey } from "../domain/types";
import { rarityOf } from "../domain/engine";
import { ELEMENTS } from "../domain/data";
import { Portrait } from "./Portrait";

const RARITY_COLORS: Record<RarityKey, { name: string; fg: string; bg: string }> = {
  comum: { name: "Comum", fg: "#d9d1bf", bg: "rgba(217,209,191,0.12)" },
  incomum: { name: "Incomum", fg: "#2fb37a", bg: "rgba(47,179,122,0.16)" },
  rara: { name: "Rara", fg: "#4aa8ff", bg: "rgba(74,168,255,0.18)" },
  lendaria: { name: "Lendária", fg: "#e9c46a", bg: "rgba(233,196,106,0.22)" },
  mitica: { name: "Mítica", fg: "#ff6a3d", bg: "rgba(255,106,61,0.22)" },
};

export type CardSize = "xs" | "sm" | "md" | "lg";
const CARD_SIZES: Record<CardSize, { w: number; h: number }> = {
  xs: { w: 140, h: 196 },
  sm: { w: 180, h: 252 },
  md: { w: 240, h: 336 },
  lg: { w: 300, h: 420 },
};

type StatKind = "attack" | "defense" | "speed" | "hp";

function IconStat({ kind, size = 14 }: { kind: StatKind; size?: number }) {
  const s = size;
  const stroke = "currentColor";
  switch (kind) {
    case "attack":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
          <path d="M13 19l6-6" />
          <path d="M16 16l4 4" />
          <path d="M19 21l2-2" />
        </svg>
      );
    case "defense":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case "speed":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case "hp":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
  }
}

function StatRow({ kind, value, max, accent }: { kind: StatKind; value: number; max: number; accent: string }) {
  const labels: Record<StatKind, string> = { attack: "ATQ", defense: "DEF", speed: "VEL", hp: "HP" };
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "auto 32px 1fr auto",
        alignItems: "center",
        gap: 8,
        color: "var(--ink-0)",
        fontFamily: "var(--mono)",
        fontSize: 11,
        letterSpacing: "0.06em",
      }}
    >
      <span style={{ color: accent, display: "flex" }}>
        <IconStat kind={kind} size={13} />
      </span>
      <span style={{ color: "var(--ink-2)", fontSize: 10 }}>{labels[kind]}</span>
      <span
        style={{
          height: 4,
          borderRadius: 99,
          background: "rgba(255,255,255,0.08)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <span
          style={{
            position: "absolute",
            inset: 0,
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent}aa)`,
            boxShadow: `0 0 8px ${accent}66`,
            borderRadius: 99,
          }}
        />
      </span>
      <span style={{ minWidth: 28, textAlign: "right", fontWeight: 700 }}>{value}</span>
    </div>
  );
}

export interface HolographicCardProps {
  monster: Monster;
  size?: CardSize;
  selected?: boolean;
  dim?: boolean;
  onClick?: () => void;
  interactive?: boolean;
  showLore?: boolean;
  hpOverride?: number;
  tag?: string;
}

export function HolographicCard({
  monster,
  size = "md",
  selected,
  dim,
  onClick,
  interactive = true,
  showLore = true,
  hpOverride,
  tag,
}: HolographicCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, lifted: false });

  const { w, h } = CARD_SIZES[size];
  const el = monster.element ?? "shadow";
  const meta = ELEMENTS[el];
  const rarity = useMemo(() => rarityOf(monster), [monster]);
  const rar = RARITY_COLORS[rarity.key];
  const currentHp = hpOverride ?? monster.hp;
  const hpPct = Math.max(0, Math.min(100, (currentHp / monster.hp) * 100));

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!interactive || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({ rx: -(py - 0.5) * 18, ry: (px - 0.5) * 18, mx: px * 100, my: py * 100, lifted: true });
  };
  const onLeave = () => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, lifted: false });

  const tier = rarity.tier;
  const foilOpacity = 0.18 + tier * 0.1;
  const foilSatBoost = 1 + tier * 0.2;

  const containerStyle: CSSProperties = {
    width: w,
    height: h,
    perspective: 1100,
    cursor: onClick ? "pointer" : "default",
    flexShrink: 0,
    opacity: dim ? 0.4 : 1,
    filter: dim ? "saturate(0.5)" : "none",
    transition: "opacity .25s, filter .25s",
  };

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} onClick={onClick} style={containerStyle}>
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.lifted ? 8 : 0}px)`,
          transition: tilt.lifted ? "transform .08s" : "transform .35s cubic-bezier(.2,.8,.2,1)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "var(--r-lg)",
            background: `linear-gradient(160deg, ${meta.accent}55, transparent 40%), linear-gradient(180deg, #1c1736, #0e0a1f)`,
            padding: 2,
            boxShadow: selected
              ? `0 0 0 2px var(--gold), 0 0 40px -4px ${meta.accent}99, var(--shadow-card)`
              : `0 0 0 1px ${meta.accent}33, var(--shadow-card)`,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "calc(var(--r-lg) - 2px)",
              background: `radial-gradient(120% 80% at 50% 0%, ${meta.accent}22, transparent 55%), linear-gradient(180deg, #1a1632 0%, #0f0c22 70%, #0a0816 100%)`,
              position: "relative",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {tag && (
              <div
                style={{
                  position: "absolute",
                  top: 8,
                  left: 8,
                  zIndex: 5,
                  fontFamily: "var(--mono)",
                  fontSize: 9,
                  letterSpacing: "0.2em",
                  color: "var(--gold)",
                  background: "rgba(0,0,0,0.55)",
                  border: "1px solid var(--gold-deep)",
                  borderRadius: 3,
                  padding: "3px 6px",
                  textTransform: "uppercase",
                }}
              >
                {tag}
              </div>
            )}

            <div
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                zIndex: 5,
                fontFamily: "var(--mono)",
                fontSize: 9,
                letterSpacing: "0.18em",
                color: meta.accent,
                background: "rgba(0,0,0,0.55)",
                border: `1px solid ${meta.accent}66`,
                borderRadius: 3,
                padding: "3px 7px",
                textTransform: "uppercase",
              }}
            >
              <span style={{ marginRight: 4, fontSize: 12, verticalAlign: "-1px" }}>{meta.glyph}</span>
              {meta.label}
            </div>

            <div
              style={{
                position: "relative",
                height: "58%",
                borderBottom: `1px solid ${meta.accent}33`,
                overflow: "hidden",
                background: "#0a0612",
              }}
            >
              <Portrait monster={monster} />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "radial-gradient(120% 90% at 50% 30%, transparent 50%, rgba(0,0,0,0.55) 100%)",
                  pointerEvents: "none",
                }}
              />
              {hpOverride != null && (
                <div
                  style={{
                    position: "absolute",
                    left: 10,
                    right: 10,
                    bottom: 8,
                    height: 6,
                    borderRadius: 99,
                    background: "rgba(0,0,0,0.6)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${hpPct}%`,
                      background:
                        hpPct > 50
                          ? "linear-gradient(90deg, #5fd49a, #2fb37a)"
                          : hpPct > 20
                            ? "linear-gradient(90deg, #ffd97a, #e9c46a)"
                            : "linear-gradient(90deg, #ff8b6e, #c43d4b)",
                      transition: "width .4s cubic-bezier(.2,.8,.2,1)",
                      boxShadow: "0 0 8px currentColor",
                    }}
                  />
                </div>
              )}
            </div>

            <div style={{ padding: "10px 14px 6px", borderBottom: `1px dashed ${meta.accent}33` }}>
              <div
                style={{
                  fontFamily: "var(--display)",
                  fontWeight: 900,
                  fontSize: size === "lg" ? 22 : size === "md" ? 17 : size === "sm" ? 14 : 12,
                  lineHeight: 1.05,
                  color: "var(--ink-0)",
                  textShadow: `0 0 18px ${meta.accent}55`,
                  letterSpacing: "0.01em",
                }}
              >
                {monster.name || "Sem Nome"}
              </div>
            </div>

            <div
              style={{
                padding: size === "md" || size === "lg" ? "12px 14px 8px" : "8px 12px 6px",
                display: "flex",
                flexDirection: "column",
                gap: 6,
                flex: 1,
              }}
            >
              <StatRow kind="hp" value={monster.hp} max={280} accent="#5fd49a" />
              <StatRow kind="attack" value={monster.attack} max={140} accent="#ff8b6e" />
              <StatRow kind="defense" value={monster.defense} max={140} accent="#7bd0ff" />
              <StatRow kind="speed" value={monster.speed} max={140} accent="#cea3ff" />
            </div>

            <div style={{ padding: "0 14px 12px", display: "flex", flexDirection: "column", gap: 6 }}>
              {showLore && monster.lore && size !== "sm" && size !== "xs" && (
                <div
                  style={{
                    fontFamily: "var(--body)",
                    fontStyle: "italic",
                    fontSize: 10,
                    lineHeight: 1.3,
                    color: "var(--ink-2)",
                    borderLeft: `2px solid ${meta.accent}66`,
                    paddingLeft: 8,
                    textWrap: "pretty",
                    maxHeight: 36,
                    overflow: "hidden",
                  }}
                >
                  {monster.lore}
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: 9,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: rar.fg,
                    background: rar.bg,
                    padding: "3px 8px",
                    borderRadius: 99,
                    border: `1px solid ${rar.fg}44`,
                  }}
                >
                  ◆ {rar.name}
                </span>
                <span style={{ fontFamily: "var(--mono)", fontSize: 9, color: "var(--ink-3)", letterSpacing: "0.15em" }}>
                  {monster.attack + monster.defense + monster.speed + monster.hp} POW
                </span>
              </div>
            </div>

            {/* holographic foil overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                borderRadius: "calc(var(--r-lg) - 2px)",
                background: `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,${foilOpacity}) 0%, transparent 30%), conic-gradient(from ${tilt.mx * 3.6}deg at ${tilt.mx}% ${tilt.my}%, hsla(0,100%,70%,${foilOpacity}), hsla(45,100%,70%,${foilOpacity}), hsla(120,100%,70%,${foilOpacity}), hsla(200,100%,70%,${foilOpacity}), hsla(280,100%,70%,${foilOpacity}), hsla(330,100%,70%,${foilOpacity}), hsla(0,100%,70%,${foilOpacity}))`,
                mixBlendMode: "color-dodge",
                opacity: tilt.lifted ? 1 : 0.55,
                transition: "opacity .25s",
                filter: `saturate(${foilSatBoost})`,
              }}
            />

            {tier >= 2 && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  borderRadius: "calc(var(--r-lg) - 2px)",
                  backgroundImage:
                    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
                  opacity: tilt.lifted ? 0.18 : 0.08,
                  mixBlendMode: "screen",
                  transition: "opacity .25s",
                }}
              />
            )}

            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${tilt.mx - 20}%`,
                width: "30%",
                pointerEvents: "none",
                background: "linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 70%)",
                opacity: tilt.lifted ? 0.7 : 0,
                transition: "opacity .25s, left .12s",
                mixBlendMode: "soft-light",
              }}
            />
          </div>
        </div>

        {tier >= 3 &&
          (
            [
              { top: 0, left: 0, t: "" },
              { top: 0, right: 0, t: "rotate(90deg)" },
              { bottom: 0, right: 0, t: "rotate(180deg)" },
              { bottom: 0, left: 0, t: "rotate(270deg)" },
            ] as Array<CSSProperties & { t: string }>
          ).map((p, i) => {
            const { t, ...pos } = p;
            return (
              <svg
                key={i}
                width="22"
                height="22"
                viewBox="0 0 22 22"
                style={{ position: "absolute", ...pos, transform: t, pointerEvents: "none" }}
              >
                <path
                  d="M 2 2 L 12 2 M 2 2 L 2 12 M 2 2 L 7 7"
                  stroke="var(--gold)"
                  strokeWidth="1"
                  fill="none"
                  opacity="0.85"
                />
              </svg>
            );
          })}
      </div>
    </div>
  );
}
