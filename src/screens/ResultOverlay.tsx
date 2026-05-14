import { useState } from "react";
import type { BattleResult, Monster } from "../domain/types";
import { hpAtRound } from "../domain/engine";
import { ELEMENTS } from "../domain/data";
import { HolographicCard } from "../components/HolographicCard";
import { useMediaQuery } from "../hooks/useMediaQuery";

function StatPill({ label, value, accent }: { label: string; value: string | number; accent: string }) {
  return (
    <div
      style={{
        padding: "8px 14px",
        borderRadius: 99,
        border: `1px solid ${accent}55`,
        background: `${accent}11`,
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontFamily: "var(--mono)",
        fontSize: 11,
        letterSpacing: "0.1em",
        color: "var(--ink-1)",
      }}
    >
      <span style={{ color: "var(--ink-3)", textTransform: "uppercase" }}>{label}</span>
      <span style={{ color: accent, fontWeight: 700 }}>{value}</span>
    </div>
  );
}

function ReplayTimeline({
  battle,
  value,
  onChange,
}: {
  battle: BattleResult;
  value: number;
  onChange: (n: number) => void;
}) {
  const total = battle.rounds.length;
  const round = battle.rounds[value] ?? battle.rounds[total - 1];
  const m = (id: string) => (id === battle.left.id ? battle.left : battle.right);
  const atk = m(round.attacker_id);
  const def = m(round.defender_id);
  const meta = atk.element ? ELEMENTS[atk.element] : { accent: "#888", label: "?", glyph: "" };

  return (
    <div>
      <input
        type="range"
        min={0}
        max={total - 1}
        value={value}
        onChange={e => onChange(parseInt(e.target.value, 10))}
        style={{ width: "100%", accentColor: "var(--gold)", height: 6, borderRadius: 99, WebkitAppearance: "none" }}
      />
      <div style={{ position: "relative", height: 8, marginTop: 4 }}>
        {battle.rounds.map((r, i) => {
          const pct = total === 1 ? 50 : (i / (total - 1)) * 100;
          const dmgPct = Math.min(1, r.damage / 80);
          return (
            <div
              key={i}
              onClick={() => onChange(i)}
              title={`Round ${i + 1} — ${r.damage} dano`}
              style={{
                position: "absolute",
                left: `${pct}%`,
                top: 0,
                transform: "translateX(-50%)",
                width: 6,
                height: 8 + dmgPct * 12,
                background: i === value ? "var(--gold)" : "rgba(255,255,255,0.25)",
                borderRadius: 2,
                cursor: "pointer",
                transition: "background .15s",
              }}
            />
          );
        })}
      </div>

      <div
        style={{
          marginTop: 14,
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          gap: 12,
          alignItems: "center",
          fontFamily: "var(--body)",
          fontSize: 13,
        }}
      >
        <div style={{ textAlign: "right" }}>
          <span className="label" style={{ color: meta.accent }}>
            {atk.name}
          </span>
          <div style={{ fontSize: 11, color: "var(--ink-3)" }}>ataca</div>
        </div>
        <div
          style={{
            fontFamily: "var(--display)",
            fontWeight: 900,
            fontSize: 24,
            color: round.damage >= 50 ? "var(--ember)" : "var(--gold)",
            textShadow: `0 0 14px ${round.damage >= 50 ? "rgba(255,106,61,0.6)" : "rgba(233,196,106,0.6)"}`,
            textAlign: "center",
            minWidth: 80,
          }}
        >
          –{round.damage}
        </div>
        <div>
          <span className="label">{def.name}</span>
          <div style={{ fontSize: 11, color: "var(--ink-3)" }}>
            HP: {round.defender_hp_after} / {def.hp}
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 10,
          fontSize: 10,
          fontFamily: "var(--mono)",
          letterSpacing: "0.15em",
          color: "var(--ink-3)",
          textAlign: "center",
        }}
      >
        ROUND {value + 1} DE {total}
      </div>
    </div>
  );
}

export function ResultOverlay({
  battle,
  winner,
  loser,
  onClose,
  onRematch,
  onReplay,
}: {
  battle: BattleResult;
  winner: Monster;
  loser: Monster;
  onClose: () => void;
  onRematch: () => void;
  onReplay: (idx: number) => void;
}) {
  const isMobile = useMediaQuery("(max-width: 820px)");
  const isTiny = useMediaQuery("(max-width: 420px)");
  const [scrub, setScrub] = useState(battle.rounds.length - 1);

  const dmgWinner = battle.total_damage_dealt[winner.id];
  const dmgLoser = battle.total_damage_dealt[loser.id];
  const winnerSide: "left" | "right" = battle.winner_id === battle.left.id ? "left" : "right";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 30,
        background: "radial-gradient(70% 60% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0.92))",
        backdropFilter: "blur(4px)",
        animation: "pop-in .5s cubic-bezier(.2,.8,.2,1)",
        display: "flex",
        alignItems: isMobile ? "flex-start" : "center",
        justifyContent: "center",
        padding: isMobile ? 14 : 28,
        overflow: "auto",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1100,
          display: "grid",
          gridTemplateColumns: isMobile ? "minmax(0, 1fr)" : "320px 1fr",
          gap: isMobile ? 22 : 36,
          alignItems: "center",
          padding: isMobile ? "12px 0 24px" : 0,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <div
            style={{
              fontFamily: "var(--display)",
              fontWeight: 900,
              fontSize: 14,
              letterSpacing: "0.4em",
              color: "var(--gold)",
              textShadow: "0 0 16px rgba(233,196,106,0.55)",
            }}
          >
            VITÓRIA
          </div>
          <div style={{ animation: "pop-in .55s cubic-bezier(.2,1.6,.3,1) .1s both" }}>
            <HolographicCard monster={winner} size={isMobile ? "sm" : "md"} selected interactive={!isMobile} tag="Campeão" />
          </div>
          <svg width={isMobile ? "170" : "220"} height="34" viewBox="0 0 220 34" style={{ marginTop: -8 }}>
            <g fill="none" stroke="var(--gold)" strokeWidth="1.4" strokeLinecap="round">
              <path d="M10 17 Q 50 28 100 22" />
              <path d="M210 17 Q 170 28 120 22" />
              <circle cx="110" cy="20" r="2" fill="var(--gold)" />
              <path d="M30 17 L 25 10 M50 17 L 47 8 M70 18 L 70 9" />
              <path d="M190 17 L 195 10 M170 17 L 173 8 M150 18 L 150 9" />
            </g>
          </svg>
        </div>

        <div>
          <div className="label" style={{ color: "var(--ink-2)" }}>
            Resultado
          </div>
          <h1
            style={{
              fontFamily: "var(--display)",
              fontSize: isMobile ? 30 : 44,
              fontWeight: 900,
              lineHeight: 1,
              marginTop: 6,
            }}
          >
            <span className="gold-text">{winner.name}</span>
            <span style={{ color: "var(--ink-3)", fontSize: isMobile ? 16 : 22, marginLeft: isTiny ? 0 : 10 }}>
              derrota
            </span>
            <span style={{ color: "var(--ink-1)", marginLeft: isTiny ? 0 : 10 }}>{loser.name}</span>
          </h1>

          <div style={{ marginTop: 18, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <StatPill label="Rounds" value={battle.total_rounds} accent="#e9c46a" />
            <StatPill label={`Dano ${winner.name}`} value={dmgWinner} accent="#5fd49a" />
            <StatPill label={`Dano ${loser.name}`} value={dmgLoser} accent="#ff8b6e" />
            <StatPill
              label="HP Restante"
              value={`${hpAtRound(battle, winner.id, battle.rounds.length - 1)} / ${winner.hp}`}
              accent="#7bd0ff"
            />
            <StatPill
              label="Primeiro a atacar"
              value={battle.first === winnerSide ? winner.name : loser.name}
              accent="#cea3ff"
            />
          </div>

          <div
            style={{
              marginTop: 26,
              padding: isMobile ? 14 : 18,
              borderRadius: 14,
              border: "1px solid var(--line)",
              background: "rgba(0,0,0,0.4)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: isMobile ? "flex-start" : "center",
                flexDirection: isMobile ? "column" : "row",
                gap: isMobile ? 10 : 0,
                marginBottom: 10,
              }}
            >
              <div className="label" style={{ color: "var(--gold)" }}>
                Replay Round-a-Round
              </div>
              <button
                className="btn ghost"
                onClick={() => onReplay(-1)}
                style={{ fontSize: 10, padding: "6px 12px" }}
              >
                ▸ Reproduzir do Início
              </button>
            </div>
            <ReplayTimeline battle={battle} value={scrub} onChange={setScrub} />
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 22, flexDirection: isMobile ? "column" : "row" }}>
            <button className="btn ghost" onClick={onClose}>
              ← Voltar ao Roster
            </button>
            <button className="btn" onClick={onRematch} style={{ flex: 1 }}>
              ↻ Revanche
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
