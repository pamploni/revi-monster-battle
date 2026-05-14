import { describe, it, expect } from "vitest";
import { runBattle, hpAtRound, rarityOf } from "./engine";
import type { Monster } from "./types";

function mk(p: Partial<Monster> & { id: string }): Monster {
  return {
    name: p.id,
    attack: 50,
    defense: 50,
    speed: 50,
    hp: 100,
    image_url: "",
    ...p,
  };
}

describe("engine.runBattle", () => {
  it("monstro mais rápido ataca primeiro", () => {
    const fast = mk({ id: "a", speed: 80, attack: 30 });
    const slow = mk({ id: "b", speed: 40, attack: 30 });
    const r = runBattle(fast, slow);
    expect(r.rounds[0].attacker_id).toBe("a");
    expect(r.first).toBe("left");
  });

  it("em empate de velocidade, maior ataque vai primeiro", () => {
    const strong = mk({ id: "a", speed: 50, attack: 80 });
    const weak = mk({ id: "b", speed: 50, attack: 40 });
    const r = runBattle(weak, strong);
    expect(r.rounds[0].attacker_id).toBe("a");
    expect(r.first).toBe("right");
  });

  it("dano mínimo é 1 quando ataque ≤ defesa", () => {
    const a = mk({ id: "a", attack: 10, defense: 10, speed: 60 });
    const b = mk({ id: "b", attack: 10, defense: 100, speed: 50 });
    const r = runBattle(a, b);
    // Todos os rounds onde A ataca B devem ter dano = 1.
    const aHits = r.rounds.filter(rd => rd.attacker_id === "a");
    expect(aHits.length).toBeGreaterThan(0);
    expect(aHits.every(rd => rd.damage === 1)).toBe(true);
  });

  it("dano = ataque - defesa quando ataque > defesa", () => {
    const a = mk({ id: "a", attack: 70, defense: 10, speed: 60, hp: 9999 });
    const b = mk({ id: "b", attack: 10, defense: 20, speed: 50, hp: 9999 });
    const r = runBattle(a, b);
    const firstHit = r.rounds[0];
    expect(firstHit.attacker_id).toBe("a");
    expect(firstHit.damage).toBe(70 - 20);
  });

  it("HP do defensor é decrementado em cada round", () => {
    const a = mk({ id: "a", attack: 30, defense: 10, hp: 200, speed: 70 });
    const b = mk({ id: "b", attack: 20, defense: 10, hp: 100, speed: 30 });
    const r = runBattle(a, b);

    // Verifica continuidade: o HP_after de um round deve casar com
    // o estado do mesmo defensor no próximo round em que aparece.
    for (let i = 0; i < r.rounds.length - 1; i++) {
      const round = r.rounds[i];
      // próximo round em que este defensor é atacado de novo
      const next = r.rounds
        .slice(i + 1)
        .find(rd => rd.defender_id === round.defender_id);
      if (next) expect(next.defender_hp_before).toBe(round.defender_hp_after);
    }
  });

  it("vencedor é quem zerou o HP do oponente", () => {
    const tough = mk({ id: "a", attack: 60, defense: 40, hp: 300, speed: 50 });
    const frail = mk({ id: "b", attack: 30, defense: 10, hp: 80, speed: 80 });
    const r = runBattle(tough, frail);
    expect(r.winner_id).toBe("a");
    expect(r.loser_id).toBe("b");
    const last = r.rounds[r.rounds.length - 1];
    expect(last.defender_hp_after).toBe(0);
    expect(last.attacker_id).toBe(r.winner_id);
  });

  it("é determinístico — mesma entrada, mesma saída", () => {
    const a = mk({ id: "a", attack: 55, defense: 32, speed: 71, hp: 140 });
    const b = mk({ id: "b", attack: 48, defense: 40, speed: 65, hp: 160 });
    const r1 = runBattle(a, b);
    const r2 = runBattle(a, b);
    expect(r1).toEqual(r2);
  });

  it("não muta os monstros de entrada", () => {
    const a = mk({ id: "a", hp: 100, speed: 60 });
    const b = mk({ id: "b", hp: 100, speed: 40 });
    const snapA = { ...a };
    const snapB = { ...b };
    runBattle(a, b);
    expect(a).toEqual(snapA);
    expect(b).toEqual(snapB);
  });

  it("total_damage_dealt confere com a soma dos rounds", () => {
    const a = mk({ id: "a", attack: 60, defense: 20, speed: 70, hp: 200 });
    const b = mk({ id: "b", attack: 40, defense: 25, speed: 50, hp: 200 });
    const r = runBattle(a, b);
    const dmgA = r.rounds
      .filter(rd => rd.attacker_id === "a")
      .reduce((s, rd) => s + rd.damage, 0);
    const dmgB = r.rounds
      .filter(rd => rd.attacker_id === "b")
      .reduce((s, rd) => s + rd.damage, 0);
    expect(r.total_damage_dealt["a"]).toBe(dmgA);
    expect(r.total_damage_dealt["b"]).toBe(dmgB);
  });
});

describe("hpAtRound", () => {
  it("retorna HP inicial para roundIndex = -1", () => {
    const a = mk({ id: "a", hp: 120, speed: 70 });
    const b = mk({ id: "b", hp: 80, speed: 40 });
    const r = runBattle(a, b);
    expect(hpAtRound(r, "a", -1)).toBe(120);
    expect(hpAtRound(r, "b", -1)).toBe(80);
  });

  it("retorna 0 para o perdedor no último round", () => {
    const a = mk({ id: "a", attack: 90, defense: 10, hp: 100, speed: 80 });
    const b = mk({ id: "b", attack: 10, defense: 10, hp: 50, speed: 30 });
    const r = runBattle(a, b);
    expect(hpAtRound(r, r.loser_id, r.rounds.length - 1)).toBe(0);
  });
});

describe("rarityOf", () => {
  it("classifica nos cinco tiers", () => {
    expect(rarityOf(mk({ id: "x", attack: 20, defense: 20, speed: 20, hp: 60 })).key).toBe("comum");
    expect(rarityOf(mk({ id: "x", attack: 40, defense: 40, speed: 40, hp: 80 })).key).toBe("incomum");
    expect(rarityOf(mk({ id: "x", attack: 60, defense: 60, speed: 50, hp: 100 })).key).toBe("rara");
    expect(rarityOf(mk({ id: "x", attack: 80, defense: 80, speed: 70, hp: 160 })).key).toBe("lendaria");
    expect(rarityOf(mk({ id: "x", attack: 120, defense: 100, speed: 90, hp: 200 })).key).toBe("mitica");
  });
});
