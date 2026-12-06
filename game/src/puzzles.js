// puzzles.js — satu tugas: rantai puzzle dari cerita + ingatan NPC.
import { introLine, memoryLineA, memoryLineB, finaleLine } from "./dialogue.js";

export function setDialogue(state, speaker, text, choices) {
  state.dialogue = { speaker, text, choices: choices || [] };
}

function addItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function activateHotspot(state, id) {
  if (state.won) {
    setDialogue(state, state.variant === "a" ? "Maren" : "Ines", finaleLine(state), []);
    return;
  }
  state.steps += 1;
  if (state.variant === "a") activateSaltSignal(state, id);
  else activateAttic(state, id);
}

function activateSaltSignal(state, id) {
  const f = state.flags;
  if (id === "logbook") {
    f.readLog = true;
    state.clues += 1;
    setDialogue(state, "Maren", "Logbook: “Sekring cadangan di laci. Kunci laci di balik peta pasang. Lampu butuh sekring + minyak, dinyalakan urut sumbu.”", []);
  } else if (id === "drawer") {
    if (!f.readLog) {
      state.mistakes += 1;
      setDialogue(state, "Maren", "Laci terkunci. Aku belum tahu kuncinya di mana — logbook mungkin mencatatnya.", []);
    } else if (!f.hasKey) {
      f.hasKey = true;
      addItem(state, "Kunci Kuningan");
      setDialogue(state, "Maren", "Di balik peta pasang: kunci kuningan. Dingin, berat, dan pas di genggaman.", []);
    } else if (!f.drawerOpen) {
      f.drawerOpen = true;
      f.hasFuse = true;
      f.hasOil = true;
      addItem(state, "Sekring");
      addItem(state, "Kaleng Minyak");
      setDialogue(state, "Maren", "Laci terbuka: sekring cadangan dan kaleng minyak. Sekarang radio — Tomas tahu jam pasang.", []);
    } else {
      setDialogue(state, "Maren", "Laci sudah kosong. Yang kubutuhkan sudah di tangan.", []);
    }
  } else if (id === "radio") {
    if (!f.readLog) {
      setDialogue(state, "Tomas (radio)", "Tomas: “Maren, baca logbook dulu. Aku tidak mau menebak jam pasang dari ingatanmu.”", [
        { label: "“Aku baca dulu.”", next: "readFirst" },
        { label: "“Badai makin parah!” (bohong)", next: "lie" },
      ]);
    } else {
      f.radioAsked = true;
      setDialogue(state, "Tomas (radio)", "Tomas: “Jam pasang 19.40. Nyalakan urut sumbu seperti logbook. Aku ingat kau sudah membacanya.”", [
        { label: "“Terima kasih, Tomas.”", next: "thanks" },
        { label: "“Badai makin parah!” (bohong)", next: "lie" },
      ]);
    }
  } else if (id === "lamp") {
    if (!f.hasFuse || !f.hasOil) {
      state.mistakes += 1;
      setDialogue(state, "Maren", "Lampu diam. Tanpa sekring dan minyak, sumbu ini cuma janji kosong.", []);
    } else if (!f.radioAsked) {
      state.mistakes += 1;
      setDialogue(state, "Maren", "Aku punya sekring dan minyak, tapi belum jam pasang Tomas. Radio dulu.", []);
    } else {
      state.won = true;
      setDialogue(state, "Maren", finaleLine(state), []);
    }
  }
}

function activateAttic(state, id) {
  const f = state.flags;
  if (id === "portrait") {
    f.readPortrait = true;
    state.clues += 1;
    if (!f.hasPiece) {
      f.hasPiece = true;
      addItem(state, "Potongan Peta");
      addItem(state, "Vial Kaca");
      setDialogue(state, "Nenek (potret)", "“Di balik potretku ada potongan peta — dan vial kosong. Tanggal di buku harianku: 14 Maret.”", []);
    } else {
      setDialogue(state, "Nenek (potret)", memoryLineB(state), []);
    }
  } else if (id === "orrery") {
    if (!f.readPortrait) {
      state.mistakes += 1;
      setDialogue(state, "Ines", "Orrery diam. Tanpa tanggal buku harian, planet-planet ini cuma hiasan kuningan.", []);
    } else if (!f.hasSoot) {
      f.hasSoot = true;
      f.hasPiece2 = true;
      addItem(state, "Potongan Peta II");
      addItem(state, "Jelaga");
      setDialogue(state, "Ines", "Orrery sejajar di 14 Maret — laci kecil terbuka: potongan peta kedua dan jelaga halus.", []);
    } else {
      setDialogue(state, "Ines", "Orrery sudah sejajar. Planet-planet itu mengingat tanggalnya.", []);
    }
  } else if (id === "desk") {
    if (!f.hasSoot) {
      state.mistakes += 1;
      setDialogue(state, "Ines", "Meja tinta menunggu: vial dan jelaga. Resepnya ada di surat — tapi bahannya belum ada.", []);
    } else if (!f.inkMixed) {
      f.inkMixed = true;
      addItem(state, "Tinta Hitam");
      setDialogue(state, "Ines", "Vial + jelaga, diaduk pelan: tinta hitam pekat, seperti malam sebelum fajar.", []);
    } else {
      setDialogue(state, "Ines", "Tinta sudah siap. Sekarang segel petanya di lemari globe.", []);
    }
  } else if (id === "cabinet") {
    if (!f.inkMixed || !f.hasPiece2) {
      state.mistakes += 1;
      setDialogue(state, "Ines", "Lemari globe terkunci rapat. Peta belum lengkap, segel belum dicap — inspektur tidak akan percaya.", []);
    } else {
      state.won = true;
      addItem(state, "Stempel Segel");
      setDialogue(state, "Ines", finaleLine(state), []);
    }
  }
}

export function chooseOption(state, next) {
  const f = state.flags;
  state.steps += 1;
  if (next === "lie") {
    f.lied = true;
    setDialogue(state, "Tomas (radio)", "Tomas: “Hm. Aku ingat kau bilang begitu. Laut tidak suka dibohongi, Maren.”", []);
  } else if (next === "readFirst") {
    setDialogue(state, "Maren", "Baik. Logbook dulu — Tomas benar, laut tidak menunggu tebakan.", []);
  } else if (next === "thanks") {
    setDialogue(state, "Tomas (radio)", "Tomas: “Sama-sama. Nyalakan lampumu, Maren. Aku mengandalkan cahayamu.”", []);
  }
}

export function idleDialogue(state) {
  return state.dialogue || introLine(state);
}
