// audio.js — satu tugas: bunyi WebAudio tanpa aset, mulai dari interaksi pertama.
let ctx = null;
let started = false;

export function ensureAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    if (!started) {
      started = true;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 55;
      osc.type = "sine";
      gain.gain.value = 0.015;
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start();
    }
  } catch (err) { /* audio opsional, game tetap jalan */ }
}

export function blip(freq) {
  try {
    ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq || 660;
    osc.type = "triangle";
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.13);
  } catch (err) { /* abaikan */ }
}
