import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useStore } from "../state/store";
import { hpAtRound } from "../domain/engine";
import { ELEMENTS } from "../domain/data";
import { Portrait } from "../components/Portrait";
import { Arena } from "../components/Arena";
import { useNarrator } from "../narrator/useNarrator";
import { ResultOverlay } from "./ResultOverlay";
import type { BattleResult, Monster } from "../domain/types";
import { useMediaQuery } from "../hooks/useMediaQuery";

const VS_SPLASH_MS = 1600;
const ROUND_MS = 1300;
const POST_BATTLE_MS = 800;

type Phase = "vs" | "combat" | "finished";

function Stage({
  monster,
  side,
  hpCurrent,
  animating,
  isAttacker,
  isDefender,
  lastDamage,
  compact,
}: {
  monster: Monster;
  side: "left" | "right";
  hpCurrent: number;
  animating: boolean;
  isAttacker: boolean;
  isDefender: boolean;
  lastDamage: number | null;
  compact: boolean;
}) {
  const flip = side === "right";
  const meta = monster.element ? ELEMENTS[monster.element] : { accent: "#888", label: "?", glyph: "" };
  const hpPct = Math.max(0, (hpCurrent / monster.hp) * 100);
  const defeated = hpCurrent <= 0;

  let transform = "translateY(0)";
  let filter = "none";
  if (animating && isAttacker) {
    transform = `translateX(${flip ? -40 : 40}px) scale(1.06)`;
  } else if (defeated) {
    transform = `${flip ? "scaleX(-1) " : ""}translateY(20px) rotate(${flip ? 12 : -12}deg)`;
    filter = "saturate(0) brightness(0.55)";
  }

  return (
    <div
      style={{
        position: "relative",
        width: compact ? 142 : 280,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        animation: defeated ? "none" : "float-y 3.6s ease-in-out infinite",
      }}
    >
      <div style={{ marginBottom: compact ? 8 : 12, textAlign: "center", maxWidth: "100%" }}>
        <div className="label" style={{ color: meta.accent }}>
          {meta.label}
        </div>
        <div
          style={{
            fontFamily: "var(--display)",
            fontSize: compact ? 14 : 22,
            fontWeight: 900,
            color: "var(--ink-0)",
            textShadow: `0 0 24px ${meta.accent}99`,
            letterSpacing: "0.02em",
          }}
        >
          {monster.name}
        </div>
      </div>

      <div style={{ width: compact ? 126 : 240, marginBottom: compact ? 10 : 18 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "var(--mono)",
            fontSize: compact ? 9 : 10,
            letterSpacing: "0.1em",
            color: "var(--ink-2)",
            marginBottom: 4,
          }}
        >
          <span>HP</span>
          <span style={{ color: hpPct > 30 ? "var(--ink-0)" : "var(--ember)" }}>
            {Math.round(hpCurrent)} / {monster.hp}
          </span>
        </div>
        <div
          style={{
            height: compact ? 8 : 10,
            background: "rgba(0,0,0,0.55)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 99,
            overflow: "hidden",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.5)",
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
              transition: "width .55s cubic-bezier(.2,.8,.2,1), background .3s",
              boxShadow: "0 0 12px currentColor",
            }}
          />
        </div>
      </div>

      <div style={{ position: "relative", width: compact ? 118 : 220, height: compact ? 154 : 280 }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -4,
            transform: "translateX(-50%)",
            width: compact ? 118 : 220,
            height: compact ? 34 : 60,
            borderRadius: "50%",
            background: `radial-gradient(50% 50% at 50% 50%, ${meta.accent}66 0%, transparent 70%)`,
            filter: "blur(8px)",
            opacity: defeated ? 0.2 : 0.85,
            transition: "opacity .3s",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 4,
            transform: "translateX(-50%)",
            width: compact ? 104 : 180,
            height: compact ? 8 : 12,
            borderRadius: "50%",
            background: "radial-gradient(50% 60% at 50% 50%, rgba(0,0,0,0.7) 0%, transparent 80%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `${flip ? "scaleX(-1) " : ""}${transform}`,
            transformOrigin: "50% 80%",
            transition: "transform .28s cubic-bezier(.4,1.6,.5,1), filter .35s",
            filter,
            willChange: "transform",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: compact ? 12 : 18,
              overflow: "hidden",
              boxShadow: `0 0 36px -6px ${meta.accent}88, 0 18px 40px -10px rgba(0,0,0,0.6)`,
              background: "#0a0612",
              border: `1px solid ${meta.accent}55`,
            }}
          >
            <Portrait monster={monster} />
            {animating && isDefender && (
              <div
                key={"flash-" + lastDamage + "-" + side}
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(255,255,255,0.85)",
                  mixBlendMode: "screen",
                  animation: "hit-flash .4s ease-out forwards",
                }}
              />
            )}
          </div>
        </div>

        {animating && isDefender && lastDamage != null && (
          <div
            key={"dmg-" + side + "-" + lastDamage}
            style={{
              position: "absolute",
              left: "50%",
              top: "30%",
              transform: "translate(-50%, 0)",
              fontFamily: "var(--display)",
              fontWeight: 900,
              fontSize: compact ? (lastDamage >= 60 ? 38 : lastDamage >= 30 ? 30 : 24) : lastDamage >= 60 ? 64 : lastDamage >= 30 ? 48 : 36,
              color: lastDamage >= 60 ? "#ff8b6e" : lastDamage <= 5 ? "#7bd0ff" : "#ffd97a",
              textShadow: "0 4px 16px rgba(0,0,0,0.85), 0 0 24px currentColor",
              pointerEvents: "none",
              animation: "damage-rise 1s cubic-bezier(.2,.8,.2,1) forwards",
              zIndex: 4,
            }}
          >
            -{lastDamage}
          </div>
        )}

        {defeated && (
          <div
            style={{
              position: "absolute",
              top: "-12px",
              left: "50%",
              transform: "translateX(-50%) rotate(-8deg)",
              fontFamily: "var(--display)",
              fontWeight: 900,
              fontSize: compact ? 12 : 18,
              color: "var(--ember)",
              letterSpacing: "0.2em",
              textShadow: "0 0 12px rgba(255,106,61,0.7)",
              background: "rgba(0,0,0,0.55)",
              padding: "3px 12px",
              borderRadius: 4,
              border: "1px solid var(--ember)",
            }}
          >
            K.O.
          </div>
        )}
      </div>
    </div>
  );
}

function VSSplash({ left, right, compact }: { left: Monster; right: Monster; compact: boolean }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: compact ? "column" : "row",
        gap: compact ? 18 : 60,
        zIndex: 20,
        background: "radial-gradient(80% 70% at 50% 50%, rgba(0,0,0,0.4), rgba(0,0,0,0.92))",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "repeating-linear-gradient(115deg, transparent 0 60px, rgba(233,196,106,0.04) 60px 62px)",
          pointerEvents: "none",
        }}
      />
      <div style={{ textAlign: compact ? "center" : "right", animation: "slide-in-l .6s cubic-bezier(.2,.8,.2,1)" }}>
        <div className="label" style={{ color: "var(--gold)" }}>
          Desafiante
        </div>
        <div
          style={{
            fontFamily: "var(--display)",
            fontSize: compact ? 30 : 56,
            fontWeight: 900,
            lineHeight: 1,
            color: "var(--ink-0)",
            textShadow: "0 0 30px rgba(233,196,106,0.5)",
          }}
        >
          {left.name}
        </div>
      </div>
      <div
        style={{
          fontFamily: "var(--display)",
          fontSize: compact ? 68 : 120,
          fontWeight: 900,
          lineHeight: 1,
          color: "var(--gold)",
          textShadow: "0 0 50px rgba(233,196,106,0.7)",
          animation: "pop-in .5s cubic-bezier(.2,1.6,.3,1) .3s both",
        }}
      >
        VS
      </div>
      <div style={{ textAlign: compact ? "center" : "left", animation: "slide-in-r .6s cubic-bezier(.2,.8,.2,1)" }}>
        <div className="label" style={{ color: "var(--gold)" }}>
          Oponente
        </div>
        <div
          style={{
            fontFamily: "var(--display)",
            fontSize: compact ? 30 : 56,
            fontWeight: 900,
            lineHeight: 1,
            color: "var(--ink-0)",
            textShadow: "0 0 30px rgba(233,196,106,0.5)",
          }}
        >
          {right.name}
        </div>
      </div>
    </div>
  );
}

export function BattleScreen({ battle }: { battle: BattleResult }) {
  const isMobile = useMediaQuery("(max-width: 760px)");
  const isShort = useMediaQuery("(max-height: 680px)");
  const exitBattle = useStore(s => s.exitBattle);
  const rematch = useStore(s => s.rematch);

  const [phase, setPhase] = useState<Phase>("vs");
  const [roundIndex, setRoundIndex] = useState(-1);
  const [animating, setAnimating] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);

  const narrator = useNarrator(battle, { enabled: true });

  // VS splash → combat
  useEffect(() => {
    const t = setTimeout(() => setPhase("combat"), VS_SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  // Playback loop
  const timersRef = useRef<number[]>([]);
  useEffect(() => {
    const clearAll = () => {
      timersRef.current.forEach(id => clearTimeout(id));
      timersRef.current = [];
    };
    if (phase !== "combat" || paused) return clearAll;

    if (roundIndex >= battle.rounds.length - 1) {
      const t = window.setTimeout(() => setPhase("finished"), POST_BATTLE_MS / speed);
      timersRef.current.push(t);
      return clearAll;
    }

    const baseDelay = (roundIndex === -1 ? 600 : ROUND_MS) / speed;
    const t = window.setTimeout(() => {
      setRoundIndex(i => i + 1);
      setAnimating(true);
      const t2 = window.setTimeout(() => setAnimating(false), 800 / speed);
      timersRef.current.push(t2);
    }, baseDelay);
    timersRef.current.push(t);
    return clearAll;
  }, [phase, roundIndex, paused, speed, battle]);

  const leftHp = hpAtRound(battle, battle.left.id, roundIndex);
  const rightHp = hpAtRound(battle, battle.right.id, roundIndex);

  const currentRound = roundIndex >= 0 ? battle.rounds[roundIndex] : null;
  const screenShake = animating && currentRound != null && currentRound.damage >= 50;

  let narratorLine = "";
  if (phase !== "vs") {
    if (roundIndex === -1) narratorLine = narrator.lineFor(-1);
    else if (phase === "finished") narratorLine = narrator.outro || narrator.lineFor(battle.rounds.length - 1);
    else narratorLine = narrator.lineFor(roundIndex);
  }

  const winner = battle.winner_id === battle.left.id ? battle.left : battle.right;
  const loser = battle.winner_id === battle.left.id ? battle.right : battle.left;

  const atkSide: "left" | "right" | null = currentRound
    ? currentRound.attacker_id === battle.left.id
      ? "left"
      : "right"
    : null;
  const defSide: "left" | "right" | null = currentRound
    ? currentRound.defender_id === battle.left.id
      ? "left"
      : "right"
    : null;

  const stageWrapStyle: CSSProperties = {
    width: "100%",
    height: "100%",
    position: "relative",
    overflow: "hidden",
    animation: screenShake ? "shake .35s linear" : "none",
  };

  return (
    <div style={stageWrapStyle}>
      <Arena />

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: isMobile ? "10px 12px" : "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: isMobile ? 8 : 16,
          zIndex: 10,
        }}
      >
        <button onClick={exitBattle} className="btn ghost" style={{ fontSize: isMobile ? 10 : 11, padding: isMobile ? "7px 10px" : "8px 14px" }}>
          ← Sair
        </button>
        <div style={{ textAlign: "center", minWidth: 0 }}>
          <div className="label" style={{ color: "var(--gold)" }}>
            {phase === "finished" ? "Combate Encerrado" : `Round ${Math.max(0, roundIndex + 1)} / ${battle.total_rounds}`}
          </div>
          <div
            style={{
              fontFamily: "var(--display)",
              fontWeight: 700,
              fontSize: isMobile ? 10 : 14,
              color: "var(--ink-2)",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              marginTop: 2,
            }}
          >
            Coliseu Folclórico
          </div>
        </div>
        <div style={{ display: "flex", gap: isMobile ? 6 : 8 }}>
          {phase === "combat" && (
            <>
              <button
                className="btn ghost"
                onClick={() => setPaused(p => !p)}
                style={{ fontSize: isMobile ? 10 : 11, padding: isMobile ? "7px 9px" : "8px 14px" }}
              >
                {paused ? "▸ Continuar" : "‖ Pausar"}
              </button>
              <button
                className="btn ghost"
                onClick={() => setSpeed(s => (s === 1 ? 2 : s === 2 ? 4 : 1))}
                style={{ fontSize: isMobile ? 10 : 11, padding: isMobile ? "7px 9px" : "8px 14px", minWidth: isMobile ? 42 : 56 }}
              >
                {speed}×
              </button>
            </>
          )}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: isMobile ? 10 : 100,
          padding: isMobile ? (isShort ? "48px 8px 132px" : "62px 8px 170px") : "60px 40px",
        }}
      >
        <Stage
          monster={battle.left}
          side="left"
          hpCurrent={leftHp}
          animating={animating}
          isAttacker={atkSide === "left"}
          isDefender={defSide === "left"}
          lastDamage={defSide === "left" && currentRound ? currentRound.damage : null}
          compact={isMobile}
        />
        <Stage
          monster={battle.right}
          side="right"
          hpCurrent={rightHp}
          animating={animating}
          isAttacker={atkSide === "right"}
          isDefender={defSide === "right"}
          lastDamage={defSide === "right" && currentRound ? currentRound.damage : null}
          compact={isMobile}
        />
      </div>

      {animating && atkSide && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: `translate(-50%, -50%) scaleX(${atkSide === "left" ? 1 : -1})`,
            width: isMobile ? 120 : 200,
            height: isMobile ? 4 : 6,
            background: "linear-gradient(90deg, transparent, rgba(255,217,122,0.9), transparent)",
            filter: "blur(2px)",
            opacity: 0.85,
            pointerEvents: "none",
            animation: "pop-in .25s ease-out",
            zIndex: 5,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: isMobile ? "14px 12px 18px" : "20px 36px 28px",
          background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.75) 40%)",
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: 880,
            margin: "0 auto",
            minHeight: isMobile ? 64 : 76,
            padding: isMobile ? "10px 12px" : "14px 22px",
            border: "1px solid rgba(233,196,106,0.35)",
            borderRadius: isMobile ? 10 : 14,
            background: "rgba(10,8,20,0.7)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            gap: isMobile ? 10 : 16,
          }}
        >
          <div
            style={{
              width: isMobile ? 32 : 40,
              height: isMobile ? 32 : 40,
              borderRadius: "50%",
              background: "linear-gradient(180deg, var(--gold-glow), var(--gold) 55%, var(--gold-deep))",
              display: "grid",
              placeItems: "center",
              color: "var(--bg-0)",
              flexShrink: 0,
              boxShadow: "0 0 20px rgba(233,196,106,0.45)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 14v-4a4 4 0 0 1 4-4l5-4v20l-5-4H7a4 4 0 0 1-4-4z" />
              <path d="M16 8a4 4 0 0 1 0 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              className="label"
              style={{ color: "var(--gold)", display: "flex", alignItems: "center", gap: 8 }}
            >
              Narrador
              {narrator.status === "loading" && (
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "var(--gold)",
                    animation: "pulse 1s ease-in-out infinite",
                  }}
                />
              )}
              {narrator.status === "ready" && (
                <span style={{ fontSize: 9, color: "var(--ink-3)", letterSpacing: "0.1em" }}>· IA</span>
              )}
            </div>
            <div
              key={"narr-" + roundIndex + "-" + phase}
              style={{
                fontFamily: "var(--body)",
                fontSize: isMobile ? 13 : 16,
                lineHeight: 1.4,
                color: "var(--ink-0)",
                marginTop: 4,
                textWrap: "pretty",
                animation: "pop-in .35s ease-out",
              }}
            >
              {narratorLine || (phase === "vs" ? " " : "...")}
            </div>
          </div>
        </div>
      </div>

      {phase === "vs" && <VSSplash left={battle.left} right={battle.right} compact={isMobile} />}

      {phase === "finished" && (
        <ResultOverlay
          battle={battle}
          winner={winner}
          loser={loser}
          onClose={exitBattle}
          onRematch={rematch}
          onReplay={(idx: number) => {
            setPhase("combat");
            setRoundIndex(idx);
            setPaused(false);
          }}
        />
      )}
    </div>
  );
}
