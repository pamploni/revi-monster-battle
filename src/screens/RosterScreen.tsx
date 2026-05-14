import { useShallow } from "zustand/react/shallow";
import { useStore } from "../state/store";
import type { Monster } from "../domain/types";
import { HolographicCard } from "../components/HolographicCard";
import { SEED_MONSTERS } from "../domain/data";
import { useMediaQuery } from "../hooks/useMediaQuery";

function VSSlot({
  monster,
  label,
  onClear,
  compact,
}: {
  monster: Monster | null;
  label: string;
  onClear: () => void;
  compact: boolean;
}) {
  const slotWidth = compact ? 140 : 240;
  const slotHeight = compact ? 196 : 336;

  return (
    <div
      style={{
        position: "relative",
        width: slotWidth,
        minHeight: slotHeight,
        borderRadius: compact ? 12 : 18,
        border: monster ? `1px solid var(--gold)` : "1px dashed rgba(255,255,255,0.18)",
        background: monster
          ? "transparent"
          : "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0))",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: monster ? 0 : compact ? 12 : 24,
      }}
    >
      {monster ? (
        <>
          <HolographicCard monster={monster} size={compact ? "xs" : "md"} interactive={!compact} selected tag={label} />
          <button
            onClick={onClear}
            style={{
              position: "absolute",
              top: compact ? -8 : -10,
              right: compact ? -8 : -10,
              width: compact ? 26 : 28,
              height: compact ? 26 : 28,
              borderRadius: "50%",
              border: 0,
              cursor: "pointer",
              background: "var(--surface-2)",
              color: "var(--ink-0)",
              fontFamily: "var(--mono)",
              fontSize: compact ? 13 : 14,
              lineHeight: 1,
              boxShadow: "0 4px 14px rgba(0,0,0,0.5)",
            }}
            title="Remover"
          >
            ×
          </button>
        </>
      ) : (
        <div style={{ textAlign: "center" }}>
          <div className="label" style={{ color: "var(--gold)" }}>
            {label}
          </div>
          <div
            style={{
              fontFamily: "var(--display)",
              fontSize: compact ? 20 : 28,
              color: "var(--ink-3)",
              marginTop: 8,
              lineHeight: 1.1,
            }}
          >
            Vazio
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: compact ? 11 : 12,
              color: "var(--ink-2)",
              fontFamily: "var(--body)",
              maxWidth: 160,
              margin: "12px auto 0",
              textWrap: "pretty",
            }}
          >
            Toque numa carta do roster abaixo para convocar este combatente.
          </div>
        </div>
      )}
    </div>
  );
}

function VSGlyph({ ready, compact }: { ready: boolean; compact: boolean }) {
  return (
    <div
      style={{
        width: compact ? 40 : 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      }}
    >
      <div
        style={{
          fontFamily: "var(--display)",
          fontSize: compact ? 30 : 60,
          fontWeight: 900,
          color: ready ? "var(--gold)" : "var(--ink-3)",
          textShadow: ready ? "0 0 30px rgba(233,196,106,0.55)" : "none",
          transition: "color .3s, text-shadow .3s",
          lineHeight: 1,
        }}
      >
        VS
      </div>
      <svg width={compact ? "32" : "50"} height="14" viewBox="0 0 50 14" fill="none">
        <path
          d="M 1 7 L 49 7 M 5 4 L 1 7 L 5 10 M 45 4 L 49 7 L 45 10"
          stroke={ready ? "var(--gold)" : "var(--ink-3)"}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function NewMonsterTile({ onClick, compact }: { onClick: () => void; compact: boolean }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: compact ? 140 : 240,
        height: compact ? 196 : 336,
        background: "transparent",
        border: "1px dashed rgba(255,255,255,0.18)",
        borderRadius: "var(--r-lg)",
        cursor: "pointer",
        color: "var(--ink-1)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: compact ? 8 : 14,
        transition: "all .2s ease",
        flexShrink: 0,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = "var(--gold)";
        e.currentTarget.style.background = "rgba(233,196,106,0.05)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)";
        e.currentTarget.style.background = "transparent";
      }}
    >
      <div
        style={{
          width: compact ? 44 : 64,
          height: compact ? 44 : 64,
          borderRadius: "50%",
          border: "1px solid var(--gold-deep)",
          display: "grid",
          placeItems: "center",
          color: "var(--gold)",
          fontSize: compact ? 24 : 32,
          fontFamily: "var(--heading)",
        }}
      >
        +
      </div>
      <div
        style={{
          fontFamily: "var(--heading)",
          textTransform: "uppercase",
          letterSpacing: "0.18em",
          fontSize: compact ? 10 : 13,
          color: "var(--gold)",
        }}
      >
        Forjar Monstro
      </div>
      <div style={{ fontSize: compact ? 10 : 11, color: "var(--ink-3)", textAlign: "center", maxWidth: compact ? 118 : 160 }}>
        Crie seu próprio combatente e adicione-o ao coliseu.
      </div>
    </button>
  );
}

const SEED_IDS = new Set(SEED_MONSTERS.map(m => m.id));

export function RosterScreen() {
  const isMobile = useMediaQuery("(max-width: 720px)");
  const isTiny = useMediaQuery("(max-width: 420px)");
  const { monsters, slots, toggleSlot, deleteMonster, goToScreen, startBattle } = useStore(
    useShallow(s => ({
      monsters: s.monsters,
      slots: s.slots,
      toggleSlot: s.toggleSlot,
      deleteMonster: s.deleteMonster,
      goToScreen: s.goToScreen,
      startBattle: s.startBattle,
    })),
  );

  const byId = new Map(monsters.map(m => [m.id, m]));
  const left = slots.left ? byId.get(slots.left) ?? null : null;
  const right = slots.right ? byId.get(slots.right) ?? null : null;
  const ready = !!(left && right);

  return (
    <div style={{ width: "100%", height: "100%", overflow: "auto", padding: isMobile ? "20px 16px 56px" : "32px 48px 80px" }}>
      <header
        style={{
          display: "flex",
          alignItems: isMobile ? "flex-start" : "center",
          justifyContent: "space-between",
          flexDirection: isMobile ? "column" : "row",
          marginBottom: isMobile ? 18 : 24,
          gap: isMobile ? 14 : 24,
        }}
      >
        <div>
          <div className="label" style={{ color: "var(--gold)" }}>
            Revi · Desafio Técnico
          </div>
          <h1 style={{ fontFamily: "var(--display)", fontSize: isMobile ? 28 : 36, fontWeight: 900, lineHeight: 1.05, marginTop: 6 }}>
            <span className="gold-text">Coliseu Folclórico</span>
          </h1>
          <p style={{ color: "var(--ink-2)", marginTop: 6, fontSize: isMobile ? 13 : 14, maxWidth: 540, textWrap: "pretty" }}>
            Convoque dois combatentes do folclore brasileiro, observe o embate calculado round-a-round
            e ouça a narração ao vivo da batalha.
          </p>
        </div>
        <div style={{ display: "flex", gap: 12, width: isMobile ? "100%" : "auto" }}>
          <button className="btn ghost" onClick={() => goToScreen("create")}>
            + Novo Monstro
          </button>
        </div>
      </header>

      <section
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: isTiny ? "column" : "row",
          gap: isMobile ? 8 : 16,
          padding: isMobile ? "12px 0 20px" : "20px 0 28px",
          position: "relative",
        }}
      >
        <VSSlot monster={left} label="Desafiante" onClear={() => left && toggleSlot(left.id)} compact={isMobile} />
        <VSGlyph ready={ready} compact={isMobile} />
        <VSSlot monster={right} label="Oponente" onClear={() => right && toggleSlot(right.id)} compact={isMobile} />
      </section>

      <div style={{ display: "flex", justifyContent: "center", marginBottom: isMobile ? 26 : 36 }}>
        <button
          className="btn"
          disabled={!ready}
          onClick={startBattle}
          style={{
            fontSize: isMobile ? 12 : 15,
            padding: isMobile ? "12px 22px" : "16px 36px",
            animation: ready ? "glow-pulse 2.2s ease-in-out infinite" : "none",
          }}
        >
          {ready ? "▸ Iniciar Batalha" : "Selecione 2 combatentes"}
        </button>
      </div>

      <section>
        <div
          style={{
            display: "flex",
            alignItems: isMobile ? "flex-start" : "baseline",
            justifyContent: "space-between",
            flexDirection: isMobile ? "column" : "row",
            gap: isMobile ? 8 : 0,
            marginBottom: 16,
            borderTop: "1px solid var(--line)",
            paddingTop: 24,
          }}
        >
          <h2 style={{ fontFamily: "var(--heading)", fontSize: 18, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Roster <span style={{ color: "var(--ink-3)", fontWeight: 400, marginLeft: 8 }}>{monsters.length}</span>
          </h2>
          <span className="label">Toque para convocar / clique novamente para remover</span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? 140 : 240}px, 1fr))`,
            gap: isMobile ? 14 : 22,
            justifyItems: "center",
          }}
        >
          <NewMonsterTile onClick={() => goToScreen("create")} compact={isMobile} />
          {monsters.map(m => {
            const inLeft = slots.left === m.id;
            const inRight = slots.right === m.id;
            const inUse = inLeft || inRight;
            const isSeed = SEED_IDS.has(m.id);
            return (
              <div key={m.id} style={{ position: "relative" }}>
                <HolographicCard
                  monster={m}
                  size={isMobile ? "xs" : "md"}
                  selected={inUse}
                  onClick={() => toggleSlot(m.id)}
                  interactive={!isMobile}
                  tag={inLeft ? "Desafiante" : inRight ? "Oponente" : undefined}
                />
                {!inUse && !isSeed && (
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      deleteMonster(m.id);
                    }}
                    style={{
                      position: "absolute",
                      top: -8,
                      right: -8,
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      border: 0,
                      cursor: "pointer",
                      background: "var(--surface-2)",
                      color: "var(--ink-2)",
                      fontFamily: "var(--mono)",
                      fontSize: 12,
                      lineHeight: 1,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                      opacity: 0.7,
                    }}
                    title="Excluir do roster"
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
