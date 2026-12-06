// world.js — satu tugas: data dunia tiap varian (hotspot, posisi, inventaris awal).
import { TITLE_A, TITLE_B } from "./config.js";

export const VARIANTS = {
  a: {
    id: "a",
    title: TITLE_A,
    hero: "Maren",
    heroRole: "Penjaga mercusuar",
    startInventory: ["Korek Api", "Catatan Tomas"],
    hotspots: [
      { id: "logbook", label: "Buku Log", key: "1", x: 150, y: 300, w: 190, h: 120 },
      { id: "radio", label: "Radio", key: "2", x: 560, y: 270, w: 180, h: 130 },
      { id: "drawer", label: "Laci Kunci", key: "3", x: 900, y: 330, w: 180, h: 150 },
      { id: "lamp", label: "Pintu Ruang Lampu", key: "4", x: 1080, y: 120, w: 150, h: 260 },
    ],
  },
  b: {
    id: "b",
    title: TITLE_B,
    hero: "Ines",
    heroRole: "Kartografer muda",
    startInventory: ["Kompas Kuningan", "Surat Guild"],
    hotspots: [
      { id: "portrait", label: "Potret Nenek", key: "1", x: 140, y: 150, w: 170, h: 210 },
      { id: "orrery", label: "Orrery", key: "2", x: 520, y: 260, w: 240, h: 170 },
      { id: "desk", label: "Meja Tinta", key: "3", x: 830, y: 320, w: 200, h: 150 },
      { id: "cabinet", label: "Lemari Globe", key: "4", x: 1060, y: 180, w: 160, h: 260 },
    ],
  },
};

export function variantFor(id) {
  return VARIANTS[id] || VARIANTS.a;
}

export function freshState(variantId, depth) {
  const v = variantFor(variantId);
  return {
    variant: v.id,
    depth: depth || "flat",
    flags: {},
    inventory: [...v.startInventory],
    dialogue: null,
    hover: null,
    hoverChoice: -1,
    won: false,
    steps: 0,
    mistakes: 0,
    clues: 0,
    mouse: { x: 640, y: 360 },
    startedAt: 0,
  };
}
