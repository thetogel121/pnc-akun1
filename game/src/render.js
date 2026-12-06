// render.js — satu tugas: melukis scene, karakter, hotspot, dialog, inventaris.
import { VIEW_W, VIEW_H, DIALOGUE_RECT, INVENTORY_RECT } from "./config.js";
import { variantFor } from "./world.js";
import { idleDialogue } from "./puzzles.js";

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261207);
const PARTICLES = Array.from({ length: 90 }, () => ({ x: rand() * VIEW_W, y: rand() * VIEW_H, s: 1 + rand() * 2.2, v: 0.4 + rand() * 1.1 }));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawHero(ctx, x, y, coat, scarf, lantern, time, variant) {
  const bob = Math.sin(time / 500) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // bayangan
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 118, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  // jas / apron — siluet tegas
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-34, 118); ctx.lineTo(-26, 30); ctx.lineTo(-14, 8); ctx.lineTo(14, 8); ctx.lineTo(26, 30); ctx.lineTo(34, 118); ctx.closePath(); ctx.fill();
  ctx.fillStyle = scarf;
  ctx.fillRect(-14, 8, 28, 14);
  // kepala + rambut
  ctx.fillStyle = "#e8b98f";
  ctx.beginPath(); ctx.arc(0, -12, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = variant === "a" ? "#3a2a1e" : "#5a3a22";
  ctx.beginPath(); ctx.arc(0, -18, 17, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-17, -20, 34, 8);
  // lentera / kompas di tangan
  const glow = lantern;
  ctx.fillStyle = "rgba(255,205,110,0.25)";
  ctx.beginPath(); ctx.arc(44, 62, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2b2b"; ctx.fillRect(38, 50, 12, 22);
  ctx.fillStyle = glow; ctx.fillRect(41, 54, 6, 14);
  ctx.restore();
}

function drawHotspot(ctx, h, hovered, pulse, lit) {
  const cx = h.x + h.w / 2, cy = h.y + h.h / 2;
  const r = 16 + pulse * 3;
  ctx.save();
  ctx.strokeStyle = hovered ? "#ffd76a" : "rgba(255,215,106,0.85)";
  ctx.lineWidth = hovered ? 4 : 2.5;
  ctx.fillStyle = lit ? "rgba(255,215,106,0.30)" : "rgba(255,215,106,0.14)";
  ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#ffd76a"; ctx.fillRect(-7, -7, 14, 14);
  ctx.fillStyle = "#7a5410"; ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();
  // label
  ctx.font = "600 15px Georgia, serif";
  const tw = ctx.measureText(h.label).width + 22;
  const lx = Math.max(8, Math.min(VIEW_W - tw - 8, cx - tw / 2));
  const ly = h.y + h.h + 6;
  ctx.fillStyle = "rgba(10,12,18,0.82)";
  rr(ctx, lx, ly, tw, 26, 13); ctx.fill();
  ctx.strokeStyle = "rgba(255,215,106,0.7)"; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.fillText(h.label, lx + 11, ly + 18);
  ctx.fillStyle = "#8a8f9c";
  ctx.font = "12px Georgia, serif";
  ctx.fillText("[" + h.key + "]", lx + tw - 26, ly + 18);
  ctx.restore();
}

function sceneA(ctx, state, time, par) {
  const won = state.won;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (won) { g.addColorStop(0, "#f7c873"); g.addColorStop(0.55, "#c97e4a"); g.addColorStop(1, "#5a3a33"); }
  else { g.addColorStop(0, "#2c2440"); g.addColorStop(0.55, "#7a4a52"); g.addColorStop(1, "#2a1e2e"); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // jendela besar + menara (focal point)
  const wx = 880 + par * 6, wy = 60;
  ctx.fillStyle = won ? "#ffe9b0" : "#1c1626";
  rr(ctx, wx, wy, 330, 300, 10); ctx.fill();
  ctx.strokeStyle = "#120d18"; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = "#0f0b14";
  ctx.beginPath(); ctx.moveTo(wx + 150, wy + 300); ctx.lineTo(wx + 162, wy + 90); ctx.lineTo(wx + 178, wy + 90); ctx.lineTo(wx + 190, wy + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = won ? "#fff3c4" : "#ffd76a";
  ctx.beginPath(); ctx.arc(wx + 170, wy + 74, 16, 0, Math.PI * 2); ctx.fill();
  // sorot lampu menyapu
  const ang = Math.sin(time / 1400) * 0.5;
  ctx.save();
  ctx.translate(wx + 170, wy + 74); ctx.rotate(ang);
  ctx.fillStyle = won ? "rgba(255,240,180,0.55)" : "rgba(255,215,106,0.20)";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, -46); ctx.lineTo(300, 46); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(wx + 165, wy); ctx.lineTo(wx + 165, wy + 300); ctx.moveTo(wx, wy + 150); ctx.lineTo(wx + 330, wy + 150); ctx.stroke();
  // dinding kayu + lantai
  ctx.fillStyle = won ? "rgba(90,50,30,0.55)" : "rgba(20,14,24,0.55)";
  ctx.fillRect(0, 380, VIEW_W, 148);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  for (let x = 0; x < VIEW_W; x += 90) { ctx.beginPath(); ctx.moveTo(x + par * 3, 380); ctx.lineTo(x + par * 3, 528); ctx.stroke(); }
  ctx.fillStyle = "#6e3b2e"; ctx.fillRect(180, 430, 420, 14);
  // peta pasang di dinding
  ctx.fillStyle = "#e8d9a8"; ctx.fillRect(700, 120, 130, 96);
  ctx.strokeStyle = "#7a5a22"; ctx.lineWidth = 3; ctx.strokeRect(700, 120, 130, 96);
  ctx.strokeStyle = "#3a6a8a"; ctx.beginPath(); ctx.moveTo(712, 190); ctx.bezierCurveTo(740, 150, 770, 200, 818, 160); ctx.stroke();
  // meja logbook
  ctx.fillStyle = "#4a2f22"; ctx.fillRect(140, 380, 210, 90);
  ctx.fillStyle = "#efe3b8"; ctx.fillRect(165, 300, 150, 88);
  ctx.strokeStyle = "#8a6a30"; ctx.strokeRect(165, 300, 150, 88);
  ctx.strokeStyle = "#555"; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(175, 300 + i * 20); ctx.lineTo(305, 300 + i * 20); ctx.stroke(); }
  // radio di rak
  ctx.fillStyle = "#3a2a1c"; rr(ctx, 550, 300, 200, 100, 10); ctx.fill();
  ctx.fillStyle = won ? "#ffe9a8" : "#ffb84d";
  ctx.beginPath(); ctx.arc(600, 345, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#222"; ctx.fillRect(650, 320, 80, 14); ctx.fillRect(650, 345, 80, 14);
  ctx.fillStyle = "#ffd76a"; ctx.fillRect(560, 312, 30, 10);
  // laci
  ctx.fillStyle = "#5a3a22"; ctx.fillRect(890, 380, 200, 120);
  ctx.fillStyle = "#7a4f2e"; ctx.fillRect(905, 395, 170, 44); ctx.fillRect(905, 448, 170, 44);
  ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(990, 417, 6, 0, Math.PI * 2); ctx.fill();
  // pintu ruang lampu
  ctx.fillStyle = "#2e2018"; ctx.fillRect(1080, 120, 150, 260);
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2; ctx.strokeRect(1088, 128, 134, 244);
  ctx.fillStyle = won ? "#fff3c4" : "rgba(255,215,106,0.25)";
  ctx.beginPath(); ctx.arc(1155, 200, 26, 0, Math.PI * 2); ctx.fill();
  // karpet
  ctx.fillStyle = "#7a2e35"; ctx.fillRect(420, 480, 440, 48);
  ctx.strokeStyle = "#d9a85a"; ctx.strokeRect(428, 486, 424, 36);
}

function sceneB(ctx, state, time, par) {
  const won = state.won;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (won) { g.addColorStop(0, "#ffe9a8"); g.addColorStop(0.5, "#e8b877"); g.addColorStop(1, "#6a4a30"); }
  else { g.addColorStop(0, "#3a3f52"); g.addColorStop(0.5, "#8a7a68"); g.addColorStop(1, "#3a2c22"); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // atap miring + skylight (focal point)
  ctx.fillStyle = "#241a14"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(VIEW_W, 0); ctx.lineTo(VIEW_W, 90); ctx.lineTo(0, 190); ctx.closePath(); ctx.fill();
  ctx.fillStyle = won ? "#fff8dc" : "#ffe9b0";
  ctx.beginPath(); ctx.moveTo(560 + par * 5, 0); ctx.lineTo(720 + par * 5, 0); ctx.lineTo(700, 96); ctx.lineTo(580, 96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = won ? "rgba(255,244,190,0.65)" : "rgba(255,233,176,0.35)";
  ctx.beginPath(); ctx.moveTo(580, 96); ctx.lineTo(700, 96); ctx.lineTo(820, 528); ctx.lineTo(460, 528); ctx.closePath(); ctx.fill();
  // debu di berkas cahaya
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 14; i++) { ctx.fillRect(560 + ((i * 37) % 180), 130 + ((i * 53) % 360), 3, 3); }
  // lantai kayu
  ctx.fillStyle = "rgba(40,26,18,0.6)"; ctx.fillRect(0, 400, VIEW_W, 128);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  for (let x = 0; x < VIEW_W; x += 100) { ctx.beginPath(); ctx.moveTo(x + par * 3, 400); ctx.lineTo(x + par * 3, 528); ctx.stroke(); }
  // potret nenek
  ctx.fillStyle = "#6a4a22"; ctx.fillRect(140, 150, 170, 210);
  ctx.fillStyle = "#c9a86a"; ctx.fillRect(152, 162, 146, 186);
  ctx.fillStyle = "#4a3a4a"; ctx.beginPath(); ctx.arc(225, 240, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8b98f"; ctx.beginPath(); ctx.arc(225, 228, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ddd"; ctx.beginPath(); ctx.arc(225, 206, 22, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2e4a5a"; ctx.fillRect(190, 268, 70, 60);
  // orrery
  ctx.fillStyle = "#2e2018"; ctx.fillRect(600, 380, 90, 70);
  ctx.strokeStyle = "#c9a83a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(645, 320, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(645, 320, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(645, 320, 14, 0, Math.PI * 2); ctx.fill();
  const oa = time / 1600;
  ctx.fillStyle = "#7ab8d9"; ctx.beginPath(); ctx.arc(645 + Math.cos(oa) * 62, 320 + Math.sin(oa) * 62, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c96a4a"; ctx.beginPath(); ctx.arc(645 + Math.cos(oa + 2.4) * 40, 320 + Math.sin(oa + 2.4) * 40, 7, 0, Math.PI * 2); ctx.fill();
  // meja tinta
  ctx.fillStyle = "#4a2f22"; ctx.fillRect(830, 400, 210, 70);
  ctx.fillStyle = "#efe3b8"; ctx.fillRect(850, 330, 90, 60);
  ctx.fillStyle = "#222"; ctx.fillRect(960, 340, 34, 30);
  ctx.fillStyle = "#7ab8d9"; ctx.fillRect(1010, 345, 18, 26);
  // lemari globe
  ctx.fillStyle = "#3a2a1c"; ctx.fillRect(1060, 180, 160, 260);
  ctx.fillStyle = "#7ab8d9"; ctx.beginPath(); ctx.arc(1140, 280, 48, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a83a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(1140, 280, 48, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#2e5a6a"; ctx.beginPath(); ctx.moveTo(1096, 280); ctx.lineTo(1184, 280); ctx.moveTo(1140, 236); ctx.lineTo(1140, 324); ctx.stroke();
  ctx.fillStyle = "#5a3a22"; ctx.fillRect(1128, 330, 24, 60);
  // gulungan peta
  ctx.fillStyle = "#e8d9a8"; ctx.fillRect(60, 430, 130, 26); ctx.fillRect(1060, 450, 130, 26);
}

export function drawGame(ctx, state, time) {
  const v = variantFor(state.variant);
  const par = state.depth === "parallax" ? (state.mouse.x - 640) / 640 : 0;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.variant === "a") sceneA(ctx, state, time, par);
  else sceneB(ctx, state, time, par);
  // partikel (hanya mode parallax)
  if (state.depth === "parallax") {
    ctx.fillStyle = state.variant === "a" ? "rgba(170,200,230,0.7)" : "rgba(255,240,200,0.6)";
    for (const p of PARTICLES) {
      const yy = (p.y + time / 40 * p.v) % VIEW_H;
      if (state.variant === "a") ctx.fillRect(p.x, yy, 2, 10);
      else { ctx.beginPath(); ctx.arc(p.x + par * 20, yy, p.s, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  // glow lentera ikut kursor (parallax)
  if (state.depth === "parallax") {
    const grd = ctx.createRadialGradient(state.mouse.x, state.mouse.y, 10, state.mouse.x, state.mouse.y, 180);
    grd.addColorStop(0, "rgba(255,215,106,0.22)"); grd.addColorStop(1, "rgba(255,215,106,0)");
    ctx.fillStyle = grd; ctx.fillRect(state.mouse.x - 180, state.mouse.y - 180, 360, 360);
  }
  // karakter
  drawHero(ctx, state.variant === "a" ? 400 : 420, 330, state.variant === "a" ? "#274a5e" : "#5e3a52", state.variant === "a" ? "#c96a4a" : "#e8d9a8", "#ffd76a", time, state.variant);
  // nama karakter
  ctx.font = "600 16px Georgia, serif";
  ctx.fillStyle = "#fff";
  ctx.fillText(v.hero + " — " + v.heroRole, state.variant === "a" ? 352 : 372, 480);
  // hotspot
  const pulse = 0.5 + 0.5 * Math.sin(time / 350);
  for (const h of v.hotspots) {
    const lit = state.depth === "twostate" && state.won;
    drawHotspot(ctx, h, state.hover === h.id, state.depth === "parallax" ? pulse : 0.4, lit);
  }
  // vignette (parallax / twostate)
  if (state.depth !== "flat") {
    const vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.38)");
    ctx.fillStyle = vg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  // header
  ctx.fillStyle = "rgba(8,10,16,0.72)";
  rr(ctx, 24, 16, 640, 56, 10); ctx.fill();
  ctx.fillStyle = "#ffd76a"; ctx.font = "700 26px Georgia, serif";
  ctx.fillText(v.title, 40, 40);
  ctx.fillStyle = "#cfd3dc"; ctx.font = "14px Georgia, serif";
  ctx.fillText(state.variant === "a" ? "Ruang penjaga mercusuar — senja" : "Loteng ruang peta — fajar", 40, 60);
  ctx.fillStyle = "rgba(8,10,16,0.72)";
  rr(ctx, 1060, 16, 196, 56, 10); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "15px Georgia, serif";
  ctx.fillText("Langkah: " + state.steps + "   Salah: " + state.mistakes, 1076, 50);
  // banner menang (tidak menutup hotspot/dialog)
  if (state.won) {
    ctx.fillStyle = "rgba(20,26,12,0.85)";
    rr(ctx, 380, 84, 520, 44, 22); ctx.fill();
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffe9a8"; ctx.font = "700 22px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(state.variant === "a" ? "★ THE LIGHT HOLDS ★" : "★ PETA LENGKAP ★", 640, 113);
    ctx.textAlign = "left";
  }
  // dialog
  const d = idleDialogue(state);
  ctx.fillStyle = "rgba(8,10,16,0.88)";
  rr(ctx, DIALOGUE_RECT.x, DIALOGUE_RECT.y, DIALOGUE_RECT.w, DIALOGUE_RECT.h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,215,106,0.6)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "#ffd76a"; ctx.font = "700 17px Georgia, serif";
  ctx.fillText(d.speaker, DIALOGUE_RECT.x + 22, DIALOGUE_RECT.y + 28);
  ctx.fillStyle = "#f2ede0"; ctx.font = "18px Georgia, serif";
  const lines = wrapText(ctx, d.text, DIALOGUE_RECT.w - 44);
  lines.forEach((ln, i) => ctx.fillText(ln, DIALOGUE_RECT.x + 22, DIALOGUE_RECT.y + 56 + i * 24));
  // pilihan dialog
  state.choiceRects = [];
  d.choices.forEach((c, i) => {
    const bx = DIALOGUE_RECT.x + 22 + i * 430, by = DIALOGUE_RECT.y + 86, bw = 410, bh = 26;
    ctx.fillStyle = state.hoverChoice === i ? "#ffd76a" : "rgba(255,215,106,0.18)";
    rr(ctx, bx, by, bw, bh, 13); ctx.fill();
    ctx.fillStyle = state.hoverChoice === i ? "#222" : "#ffe9a8";
    ctx.font = "15px Georgia, serif";
    ctx.fillText((i + 1) + ". " + c.label, bx + 12, by + 18);
    state.choiceRects.push({ x: bx, y: by, w: bw, h: bh, index: i });
  });
  if (!d.choices.length) {
    ctx.fillStyle = "#8a8f9c"; ctx.font = "13px Georgia, serif";
    ctx.fillText("Klik hotspot / tekan 1–4. Tab = pindah, Enter = pakai.", DIALOGUE_RECT.x + 22, DIALOGUE_RECT.y + 104);
  }
  // inventory strip
  ctx.fillStyle = "rgba(8,10,16,0.88)";
  rr(ctx, INVENTORY_RECT.x, INVENTORY_RECT.y, INVENTORY_RECT.w, INVENTORY_RECT.h, 10); ctx.fill();
  ctx.strokeStyle = "rgba(255,215,106,0.5)"; ctx.stroke();
  ctx.fillStyle = "#ffd76a"; ctx.font = "700 14px Georgia, serif";
  ctx.fillText("INVENTARIS", INVENTORY_RECT.x + 16, INVENTORY_RECT.y + 32);
  let ix = INVENTORY_RECT.x + 130;
  for (const item of state.inventory) {
    ctx.font = "15px Georgia, serif";
    const tw = ctx.measureText(item).width + 34;
    ctx.fillStyle = "rgba(255,215,106,0.16)";
    rr(ctx, ix, INVENTORY_RECT.y + 10, tw, 32, 16); ctx.fill();
    ctx.strokeStyle = "rgba(255,215,106,0.55)"; ctx.stroke();
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(ix + 16, INVENTORY_RECT.y + 26, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(item, ix + 28, INVENTORY_RECT.y + 31);
    ix += tw + 10;
  }
  ctx.fillStyle = "#8a8f9c"; ctx.font = "13px Georgia, serif";
  ctx.fillText("Klik langsung merespons — tanpa tunggu.", INVENTORY_RECT.x + INVENTORY_RECT.w - 300, INVENTORY_RECT.y + 32);
}
