import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Monster, BattleResult } from "../domain/types";
import { SEED_MONSTERS } from "../domain/data";
import { runBattle } from "../domain/engine";

export type Screen = "roster" | "create" | "battle";

interface Slots {
  left: string | null;
  right: string | null;
}

interface Store {
  monsters: Monster[];
  slots: Slots;
  screen: Screen;
  battle: BattleResult | null;
  /** Incrementado a cada nova batalha — usado como React key. */
  battleKey: number;

  addMonster: (m: Omit<Monster, "id"> & { id?: string }) => void;
  deleteMonster: (id: string) => void;
  toggleSlot: (id: string) => void;
  clearSlots: () => void;

  startBattle: () => void;
  rematch: () => void;
  exitBattle: () => void;

  goToScreen: (s: Screen) => void;
}

function genId(): string {
  return "m_" + Math.random().toString(36).slice(2, 10);
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      monsters: SEED_MONSTERS,
      slots: { left: null, right: null },
      screen: "roster",
      battle: null,
      battleKey: 0,

      addMonster: m => {
        const monster: Monster = { ...m, id: m.id ?? genId() };
        set(s => ({ monsters: [...s.monsters, monster], screen: "roster" }));
      },

      deleteMonster: id => {
        set(s => ({
          monsters: s.monsters.filter(m => m.id !== id),
          slots: {
            left: s.slots.left === id ? null : s.slots.left,
            right: s.slots.right === id ? null : s.slots.right,
          },
        }));
      },

      toggleSlot: id => {
        const s = get().slots;
        if (s.left === id) return set({ slots: { ...s, left: null } });
        if (s.right === id) return set({ slots: { ...s, right: null } });
        if (!s.left) return set({ slots: { ...s, left: id } });
        if (!s.right) return set({ slots: { ...s, right: id } });
        // ambos cheios — substitui o oponente
        set({ slots: { ...s, right: id } });
      },

      clearSlots: () => set({ slots: { left: null, right: null } }),

      startBattle: () => {
        const { monsters, slots } = get();
        const left = monsters.find(m => m.id === slots.left);
        const right = monsters.find(m => m.id === slots.right);
        if (!left || !right) return;
        const battle = runBattle(left, right);
        set(s => ({ battle, screen: "battle", battleKey: s.battleKey + 1 }));
      },

      rematch: () => {
        const { battle } = get();
        if (!battle) return;
        const next = runBattle(battle.left, battle.right);
        set(s => ({ battle: next, battleKey: s.battleKey + 1 }));
      },

      exitBattle: () => set({ battle: null, screen: "roster" }),

      goToScreen: s => set({ screen: s }),
    }),
    {
      name: "coliseu.monsters.v1",
      storage: createJSONStorage(() => localStorage),
      partialize: state => ({ monsters: state.monsters }),
    },
  ),
);
