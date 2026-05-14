/**
 * Tipos de domínio — toda a aplicação compartilha estes contratos.
 */

export type ElementKey =
  | "fire"
  | "water"
  | "forest"
  | "trick"
  | "shadow"
  | "earth";

export interface Monster {
  /** ID estável; usado como chave React e no store. */
  id: string;
  name: string;
  attack: number;
  defense: number;
  speed: number;
  hp: number;
  /**
   * Fonte da imagem do retrato.
   *  - `portrait:<key>`       → usa um SVG built-in do projeto
   *  - `data:image/...base64` → imagem enviada pelo usuário e persistida no localStorage
   *  - `https://...`          → legado/fallback para carregar como <img>
   *  - vazio                  → fallback genérico (sigilo com iniciais)
   */
  image_url: string;
  element?: ElementKey;
  lore?: string;
}

export type RarityKey = "comum" | "incomum" | "rara" | "lendaria" | "mitica";

export interface Rarity {
  key: RarityKey;
  label: string;
  /** 0 (comum) .. 4 (mítica) — usado pra modular efeitos visuais. */
  tier: number;
}

/** Um único turno calculado pela engine. */
export interface BattleRound {
  /** 0-based. */
  index: number;
  attacker_id: string;
  defender_id: string;
  damage: number;
  defender_hp_before: number;
  defender_hp_after: number;
  attacker_hp_after: number;
}

export interface BattleResult {
  /** Snapshots imutáveis dos combatentes no estado inicial. */
  left: Monster;
  right: Monster;
  /** Qual lado moveu primeiro. */
  first: "left" | "right";
  rounds: BattleRound[];
  winner_id: string;
  loser_id: string;
  total_rounds: number;
  total_damage_dealt: Record<string, number>;
}
