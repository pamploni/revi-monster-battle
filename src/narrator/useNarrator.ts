/**
 * Hook que gera narração estilo locutor esportivo brasileiro para uma
 * batalha já calculada. Faz UMA chamada à IA (window.claude.complete)
 * por batalha e expõe a linha de cada round.
 *
 * Cai em fallback templated se:
 *  - `window.claude` não existir (rodando localmente sem o host),
 *  - a chamada falhar / der timeout,
 *  - o JSON retornado vier malformado.
 *
 * Em qualquer caso a UI nunca fica em branco.
 */

import { useEffect, useMemo, useState } from "react";
import type { BattleResult } from "../domain/types";
import { ELEMENTS } from "../domain/data";

/* ---------- tipos do helper IA opcional ---------- */
type ClaudeArg = string | { messages: Array<{ role: string; content: string }> };
declare global {
  interface Window {
    claude?: { complete: (arg: ClaudeArg) => Promise<string> };
  }
}

/* ---------- fallback templates ---------- */

type IntroFn = (a: string, b: string) => string;
type RoundFn = (atk: string, def: string, dmg: number) => string;
type OutroFn = (winner: string, loser: string) => string;

const INTRO_TEMPLATES: IntroFn[] = [
  (a, b) => `Senhoras e senhores, ${a} contra ${b} — começa o combate!`,
  (a, b) => `O coliseu está em chamas! ${a} e ${b} entram no centro da arena!`,
  (a, b) => `${a} encara ${b}. A multidão prende a respiração... e começa!`,
];

const ROUND_TEMPLATES: RoundFn[] = [
  (atk, def, dmg) => `${atk} parte pra cima! ${dmg} de dano em ${def}!`,
  (atk, def, dmg) => `Ataque cirúrgico de ${atk}! ${def} sente o golpe — ${dmg} de dano!`,
  (atk, _def, dmg) => `OLHA ESSA! ${atk} acerta em cheio! ${dmg} pontos!`,
  (atk, def, dmg) => `${atk} avança! ${def} tenta defender, mas leva ${dmg}!`,
  (atk, _def, dmg) => `${dmg} de dano! ${atk} dominando o ritmo!`,
];

const HEAVY_TEMPLATES: RoundFn[] = [
  (atk, def, dmg) => `GOLPE DEVASTADOR! ${dmg} de ${atk}! ${def} cambaleia!`,
  (atk, _def, dmg) => `INACREDITÁVEL! ${atk} solta tudo — ${dmg} de dano!`,
];

const LOW_TEMPLATES: RoundFn[] = [
  (_atk, def, dmg) => `${def} consegue absorver — só ${dmg} de dano dessa vez.`,
  (atk, _def, dmg) => `Defesa firme! ${atk} arranha apenas ${dmg}.`,
];

const OUTRO_TEMPLATES: OutroFn[] = [
  (w, l) => `${w} VENCEU! ${l} está no chão! Que combate!`,
  (w, _l) => `Acabou! ${w} é o último de pé! A vitória é dele!`,
  (w, l) => `${w} levanta o troféu! ${l} lutou bravamente, mas hoje não foi seu dia!`,
];

function pick<T>(list: T[], seed: number): T {
  return list[Math.abs(seed) % list.length];
}

interface NarrationLines {
  intro: string;
  rounds: string[];
  outro: string;
}

function templatedLines(battle: BattleResult): NarrationLines {
  const nameById: Record<string, string> = {
    [battle.left.id]: battle.left.name,
    [battle.right.id]: battle.right.name,
  };
  const winner = battle.winner_id === battle.left.id ? battle.left : battle.right;
  const loser = battle.winner_id === battle.left.id ? battle.right : battle.left;

  const intro = pick(INTRO_TEMPLATES, battle.rounds.length)(battle.left.name, battle.right.name);
  const outro = pick(OUTRO_TEMPLATES, battle.total_rounds)(winner.name, loser.name);

  const rounds = battle.rounds.map((r, i) => {
    const atk = nameById[r.attacker_id];
    const def = nameById[r.defender_id];
    let template: RoundFn;
    if (r.damage >= 60) template = pick(HEAVY_TEMPLATES, i + r.damage);
    else if (r.damage <= 10) template = pick(LOW_TEMPLATES, i + r.damage);
    else template = pick(ROUND_TEMPLATES, i + r.damage);
    return template(atk, def, r.damage);
  });
  return { intro, rounds, outro };
}

function buildPrompt(battle: BattleResult): string {
  const m = (id: string) => (id === battle.left.id ? battle.left : battle.right);
  const winner = m(battle.winner_id);

  const roundsTxt = battle.rounds
    .map((r, i) => {
      const atk = m(r.attacker_id);
      const def = m(r.defender_id);
      return `Round ${i + 1}: ${atk.name} ataca ${def.name}, dano ${r.damage}, HP de ${def.name} fica ${r.defender_hp_after}.`;
    })
    .join("\n");

  const elLabel = (k: BattleResult["left"]["element"]) =>
    (k && ELEMENTS[k]?.label) || "?";

  return `Você é um locutor esportivo brasileiro extremamente empolgado narrando uma batalha de monstros do folclore. Seu estilo é como Galvão Bueno + Cleber Machado: frases curtas, exclamações, energia alta, mas inteligível. NUNCA use emojis.

Combatentes:
- ${battle.left.name} (${elLabel(battle.left.element)}) — ATQ ${battle.left.attack}, DEF ${battle.left.defense}, VEL ${battle.left.speed}, HP ${battle.left.hp}
- ${battle.right.name} (${elLabel(battle.right.element)}) — ATQ ${battle.right.attack}, DEF ${battle.right.defense}, VEL ${battle.right.speed}, HP ${battle.right.hp}

Rounds (${battle.total_rounds} no total):
${roundsTxt}

Vencedor: ${winner.name}

Gere um JSON com exatamente este formato (sem markdown, sem comentários, só o objeto):
{
  "intro": "frase de abertura, dramática, mencionando os dois nomes",
  "rounds": ["frase do round 1", "frase do round 2", ... uma por round, na ordem],
  "outro": "frase final celebrando o vencedor com nome"
}

Regras:
- Cada frase TEM que ter no máximo 110 caracteres.
- Varie o vocabulário entre os rounds — não repita "que golpe" toda hora.
- Mencione os nomes dos monstros com frequência.
- Quando o dano for alto (>50), use mais drama. Quando for 1, ironize a defesa.
- Não use markdown, não use aspas duplas dentro das frases, não use emojis.
- "rounds" deve ter exatamente ${battle.total_rounds} elementos.`;
}

function tryParse(json: string, expectedRounds: number): NarrationLines | null {
  try {
    const clean = json
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();
    const obj: unknown = JSON.parse(clean);
    if (!obj || typeof obj !== "object") return null;
    const o = obj as { intro?: unknown; rounds?: unknown; outro?: unknown };
    if (!Array.isArray(o.rounds)) return null;

    const arr: string[] = o.rounds.map(s => (typeof s === "string" ? s : ""));
    while (arr.length < expectedRounds) arr.push("");
    arr.length = expectedRounds;

    return {
      intro: typeof o.intro === "string" ? o.intro : "",
      rounds: arr,
      outro: typeof o.outro === "string" ? o.outro : "",
    };
  } catch {
    return null;
  }
}

export type NarratorStatus = "idle" | "loading" | "ready" | "error" | "disabled";

export interface UseNarratorResult {
  status: NarratorStatus;
  intro: string;
  outro: string;
  lineFor: (roundIndex: number) => string;
}

export function useNarrator(
  battle: BattleResult | null,
  opts: { enabled?: boolean } = {},
): UseNarratorResult {
  const enabled = opts.enabled !== false;

  const fallback = useMemo(
    () => (battle ? templatedLines(battle) : null),
    [battle],
  );

  const [state, setState] = useState<{
    status: NarratorStatus;
    intro: string;
    rounds: string[];
    outro: string;
  }>(() => ({
    status: enabled ? "loading" : "disabled",
    intro: fallback?.intro ?? "",
    rounds: fallback?.rounds ?? [],
    outro: fallback?.outro ?? "",
  }));

  useEffect(() => {
    if (!battle || !fallback) {
      setState({ status: "idle", intro: "", rounds: [], outro: "" });
      return;
    }
    // Inicia com fallback enquanto IA carrega.
    setState({ status: enabled ? "loading" : "disabled", ...fallback });

    if (!enabled || !window.claude || typeof window.claude.complete !== "function") {
      setState({ status: enabled ? "error" : "disabled", ...fallback });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const raw = await window.claude!.complete(buildPrompt(battle));
        if (cancelled) return;
        const parsed = tryParse(raw, battle.total_rounds);
        if (parsed && parsed.rounds.some(s => s.length > 0)) {
          setState({
            status: "ready",
            intro: parsed.intro || fallback.intro,
            rounds: parsed.rounds.map((s, i) => s || fallback.rounds[i]),
            outro: parsed.outro || fallback.outro,
          });
        } else {
          setState({ status: "error", ...fallback });
        }
      } catch {
        if (!cancelled) setState({ status: "error", ...fallback });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [battle, enabled, fallback]);

  return {
    status: state.status,
    intro: state.intro,
    outro: state.outro,
    lineFor: (idx: number) => {
      if (idx < 0) return state.intro;
      if (idx < state.rounds.length) return state.rounds[idx];
      return "";
    },
  };
}
