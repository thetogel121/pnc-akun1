// dialogue.js — satu tugas: semua baris dialog, termasuk ingatan NPC.
export function introLine(state) {
  if (state.variant === "a") {
    return {
      speaker: "Maren",
      text: "Senja turun, lampu mercusuar mati, dan feri Tomas sebentar lagi masuk karang. Aku harus menyalakannya — dari logbook dulu.",
      choices: [],
    };
  }
  return {
    speaker: "Ines",
    text: "Fajar naik lewat skylight. Peta pulau hilang itu harus lengkap sebelum inspektur guild mengetuk pintu.",
    choices: [],
  };
}

export function memoryLineA(state) {
  const f = state.flags;
  if (f.lied) return "Tomas (radio): “Kau bilang badai makin parah, Maren. Aku ingat itu. Untung lampumu bicara lebih jujur.”";
  if (f.readLog && f.radioAsked) return "Tomas (radio): “Kau baca logbook, kau dengar jam pasangku. Itu penjaga yang bisa kupercaya.”";
  if (f.readLog) return "Tomas (radio): “Kau sudah baca logbook. Bagus. Sekarang dengarkan aku.”";
  return "Tomas (radio): “Maren? Kau belum baca logbook, kan? Jangan tebak-tebak soal laut.”";
}

export function memoryLineB(state) {
  const f = state.flags;
  if (f.clues >= 3) return "Nenek (potret): “Kau membaca semuanya, Ines. Peta yang sabar tidak pernah salah pulau.”";
  if (f.clues >= 1) return "Nenek (potret): “Kau menemukan sebagian ceritaku. Sisanya masih menunggu dibaca.”";
  return "Nenek (potret): “Terburu-buru, ya? Peta tidak suka diburu, Nak.”";
}

export function finaleLine(state) {
  if (state.variant === "a") {
    return "The light holds. Horn feri menjawab dari kabut — " + state.steps + " langkah, " + state.mistakes + " kesalahan. " + memoryLineA(state);
  }
  return "Peta lengkap. Cahaya fajar jatuh tepat di pulau yang hilang — " + state.steps + " langkah, " + state.mistakes + " kesalahan. " + memoryLineB(state);
}
