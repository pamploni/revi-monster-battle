import type { Monster, ElementKey } from "./types";

/**
 * Roster inicial — criaturas do folclore brasileiro.
 * Stats balanceados para batalhas de 5–25 rounds.
 */
export const SEED_MONSTERS: Monster[] = [
  {
    id: "saci",
    name: "Saci-Pererê",
    element: "trick",
    attack: 78,
    defense: 42,
    speed: 118,
    hp: 140,
    image_url: "portrait:saci",
    lore: "Garoto travesso de uma perna só. Aparece num redemoinho, leva seu fumo e some.",
  },
  {
    id: "curupira",
    name: "Curupira",
    element: "forest",
    attack: 84,
    defense: 96,
    speed: 88,
    hp: 175,
    image_url: "portrait:curupira",
    lore: "Guardião da mata. Cabelo de fogo, pés virados pra trás — quem o caça, se perde.",
  },
  {
    id: "boitata",
    name: "Boitatá",
    element: "fire",
    attack: 118,
    defense: 58,
    speed: 72,
    hp: 165,
    image_url: "portrait:boitata",
    lore: "Serpente de fogo que defende o cerrado. Seus olhos cegam quem incendeia a mata.",
  },
  {
    id: "iara",
    name: "Iara",
    element: "water",
    attack: 70,
    defense: 80,
    speed: 96,
    hp: 180,
    image_url: "portrait:iara",
    lore: "Sereia das águas amazônicas. Seu canto atrai pescadores ao fundo do rio.",
  },
  {
    id: "mapinguari",
    name: "Mapinguari",
    element: "earth",
    attack: 112,
    defense: 110,
    speed: 38,
    hp: 230,
    image_url: "portrait:mapinguari",
    lore: "Gigante de uma só pata, boca no umbigo, pele de pedra. Lento, mas devastador.",
  },
  {
    id: "cuca",
    name: "Cuca",
    element: "shadow",
    attack: 104,
    defense: 64,
    speed: 82,
    hp: 158,
    image_url: "portrait:cuca",
    lore: "Bruxa-jacaré que rouba crianças travessas. Dorme uma vez a cada sete anos.",
  },
  {
    id: "mula",
    name: "Mula-sem-Cabeça",
    element: "fire",
    attack: 92,
    defense: 70,
    speed: 104,
    hp: 168,
    image_url: "portrait:mula",
    lore: "Galopa pelas estradas no escuro. Onde a cabeça deveria estar, há só labareda.",
  },
  {
    id: "lobisomem",
    name: "Lobisomem",
    element: "shadow",
    attack: 108,
    defense: 72,
    speed: 100,
    hp: 172,
    image_url: "portrait:lobisomem",
    lore: "Sétimo filho homem. Toda lua cheia, o pelo cresce, os dentes alongam.",
  },
];

/** Ranges sugeridos para o formulário de criação. */
export const STAT_RANGES = {
  attack: { min: 20, max: 140, default: 70 },
  defense: { min: 20, max: 140, default: 65 },
  speed: { min: 20, max: 140, default: 75 },
  hp: { min: 60, max: 280, default: 160 },
} as const;

export interface ElementMeta {
  label: string;
  accent: string;
  glyph: string;
}

export const ELEMENTS: Record<ElementKey, ElementMeta> = {
  fire: { label: "Fogo", accent: "#ff6a3d", glyph: "🜂" },
  water: { label: "Água", accent: "#4aa8ff", glyph: "🜄" },
  forest: { label: "Mata", accent: "#2fb37a", glyph: "✦" },
  trick: { label: "Trapaça", accent: "#b06bff", glyph: "✺" },
  shadow: { label: "Sombra", accent: "#8b5cf6", glyph: "☾" },
  earth: { label: "Terra", accent: "#c89357", glyph: "◈" },
};
