/**
 * Engine de batalha — função pura, sem efeitos colaterais.
 *
 * O algoritmo é determinístico: dados os mesmos dois monstros, sempre
 * produz o mesmo resultado. Toda a batalha é calculada de uma só vez,
 * em conformidade com o briefing:
 *
 *   "Os monstros batalharão em rounds até que um vença; todos os rounds
 *    devem ser calculados de uma vez só"
 *
 * A UI consome o `BattleResult` e o reproduz como animação.
 */

import type { Monster, BattleResult, BattleRound, Rarity } from "./types";

/**
 * Decide quem começa.
 *  1. Maior velocidade.
 *  2. Em empate de velocidade, maior ataque.
 *  3. Em empate total, `a` (o primeiro argumento) começa — escolha
 *     arbitrária mas estável (briefing não especifica esse caso).
 */
function whoGoesFirst(a: Monster, b: Monster): Monster {
  if (a.speed !== b.speed) return a.speed > b.speed ? a : b;
  if (a.attack !== b.attack) return a.attack > b.attack ? a : b;
  return a;
}

/**
 * Dano = ataque - defesa, com piso em 1.
 * Garante terminação (HP eventualmente chega a zero).
 */
function computeDamage(attacker: Monster, defender: Monster): number {
  const raw = attacker.attack - defender.defense;
  return raw <= 0 ? 1 : raw;
}

export function runBattle(left: Monster, right: Monster): BattleResult {
  // Estados mutáveis locais; nunca tocamos nos monstros originais.
  const hp: Record<string, number> = {
    [left.id]: left.hp,
    [right.id]: right.hp,
  };

  const firstMover = whoGoesFirst(left, right);
  const order: [string, string] =
    firstMover.id === left.id ? [left.id, right.id] : [right.id, left.id];
  const monsterById: Record<string, Monster> = {
    [left.id]: left,
    [right.id]: right,
  };

  const rounds: BattleRound[] = [];
  const total_damage_dealt: Record<string, number> = {
    [left.id]: 0,
    [right.id]: 0,
  };

  let i = 0;
  // Proteção: com dano mínimo de 1 e HP máximo plausível, nunca passamos
  // de algumas centenas de rounds; 5000 é uma trava paranoica.
  const MAX_ROUNDS = 5000;
  while (hp[left.id] > 0 && hp[right.id] > 0 && i < MAX_ROUNDS) {
    const attackerId = order[i % 2];
    const defenderId = order[(i + 1) % 2];

    const damage = computeDamage(monsterById[attackerId], monsterById[defenderId]);
    const before = hp[defenderId];
    hp[defenderId] = Math.max(0, before - damage);
    total_damage_dealt[attackerId] += damage;

    rounds.push({
      index: i,
      attacker_id: attackerId,
      defender_id: defenderId,
      damage,
      defender_hp_before: before,
      defender_hp_after: hp[defenderId],
      attacker_hp_after: hp[attackerId],
    });
    i++;
  }

  const last = rounds[rounds.length - 1];
  return {
    left,
    right,
    first: firstMover.id === left.id ? "left" : "right",
    rounds,
    winner_id: last.attacker_id,
    loser_id: last.defender_id,
    total_rounds: rounds.length,
    total_damage_dealt,
  };
}

/**
 * Classifica raridade pela soma dos quatro atributos.
 * Limiares foram escolhidos pra produzir uma distribuição confortável
 * dado o range padrão de stats (20–280 cada).
 */
export function rarityOf(m: Monster): Rarity {
  const total = m.attack + m.defense + m.speed + m.hp;
  if (total >= 500) return { key: "mitica", label: "Mítica", tier: 4 };
  if (total >= 280) return { key: "lendaria", label: "Lendária", tier: 3 };
  if (total >= 210) return { key: "rara", label: "Rara", tier: 2 };
  if (total >= 150) return { key: "incomum", label: "Incomum", tier: 1 };
  return { key: "comum", label: "Comum", tier: 0 };
}

/**
 * Helper de replay: dado o índice de um round na batalha, retorna
 * quanto HP esse monstro tinha *depois* daquele round. Passe `-1`
 * pra obter o HP inicial. Usado pelo scrubber de replay.
 */
export function hpAtRound(
  battle: BattleResult,
  monsterId: string,
  roundIndex: number,
): number {
  if (roundIndex < 0) {
    const base = battle.left.id === monsterId ? battle.left : battle.right;
    return base.hp;
  }
  const last = Math.min(roundIndex, battle.rounds.length - 1);
  for (let r = last; r >= 0; r--) {
    const round = battle.rounds[r];
    if (round.defender_id === monsterId) return round.defender_hp_after;
  }
  // Nunca foi atacado até esse round.
  const base = battle.left.id === monsterId ? battle.left : battle.right;
  return base.hp;
}
