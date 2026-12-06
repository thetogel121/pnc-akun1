// shots.js — satu tugas: keadaan staged dari parameter URL untuk screenshot.
import { activateHotspot, setDialogue } from "./puzzles.js";
import { finaleLine } from "./dialogue.js";

export function shotParams() {
  const q = new URLSearchParams(location.search);
  return {
    variant: q.get("variant") || "a",
    depth: q.get("depth") || "parallax",
    shot: q.get("shot") || "cover",
  };
}

export function applyShot(state, shot) {
  if (shot === "dialogue") {
    if (state.variant === "a") {
      state.flags.readLog = true;
      state.clues = 1;
      activateHotspot(state, "radio");
      // radio tanpa logbook? sudah readLog, jadi dialog Tomas lengkap
      state.dialogue = {
        speaker: "Tomas (radio)",
        text: "Tomas: “Jam pasang 19.40. Nyalakan urut sumbu seperti logbook. Aku ingat kau sudah membacanya.”",
        choices: [
          { label: "“Terima kasih, Tomas.”", next: "thanks" },
          { label: "“Badai makin parah!” (bohong)", next: "lie" },
        ],
      };
    } else {
      state.flags.readPortrait = true;
      state.clues = 1;
      state.flags.hasPiece = true;
      state.inventory.push("Potongan Peta", "Vial Kaca");
      state.dialogue = {
        speaker: "Nenek (potret)",
        text: "“Di balik potretku ada potongan peta — dan vial kosong. Tanggal di buku harianku: 14 Maret.”",
        choices: [],
      };
    }
  } else if (shot === "puzzle") {
    if (state.variant === "a") {
      state.flags.readLog = true;
      state.flags.hasKey = true;
      state.flags.drawerOpen = true;
      state.flags.hasFuse = true;
      state.flags.hasOil = true;
      state.inventory.push("Kunci Kuningan", "Sekring", "Kaleng Minyak");
      setDialogue(state, "Maren", "Laci terbuka: sekring cadangan dan kaleng minyak. Sekarang radio — Tomas tahu jam pasang.", []);
    } else {
      state.flags.readPortrait = true;
      state.flags.hasPiece = true;
      state.flags.hasSoot = true;
      state.flags.hasPiece2 = true;
      state.clues = 2;
      state.inventory.push("Potongan Peta", "Vial Kaca", "Potongan Peta II", "Jelaga");
      setDialogue(state, "Ines", "Orrery sejajar di 14 Maret — laci kecil terbuka: potongan peta kedua dan jelaga halus.", []);
    }
  } else if (shot === "finale") {
    if (state.variant === "a") {
      state.flags.readLog = true;
      state.flags.radioAsked = true;
      state.flags.hasFuse = true;
      state.flags.hasOil = true;
      state.steps = 6;
      state.won = true;
      state.inventory.push("Kunci Kuningan", "Sekring", "Kaleng Minyak");
      setDialogue(state, "Maren", finaleLine(state), []);
    } else {
      state.flags.readPortrait = true;
      state.flags.hasPiece2 = true;
      state.flags.inkMixed = true;
      state.clues = 3;
      state.steps = 6;
      state.won = true;
      state.inventory.push("Potongan Peta", "Tinta Hitam", "Stempel Segel");
      setDialogue(state, "Ines", finaleLine(state), []);
    }
  }
  // cover: biarkan dialog intro dari main.js
}
