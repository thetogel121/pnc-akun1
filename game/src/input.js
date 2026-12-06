// input.js — satu tugas: klik, hover, dan keyboard menjawab seketika.
import { variantFor } from "./world.js";
import { activateHotspot, chooseOption } from "./puzzles.js";
import { idleDialogue } from "./puzzles.js";

function toGame(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
}

function hitHotspot(state, p) {
  const v = variantFor(state.variant);
  return v.hotspots.find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) || null;
}

export function attachInput(canvas, state, onAction) {
  canvas.addEventListener("mousemove", (e) => {
    const p = toGame(canvas, e);
    state.mouse = p;
    const h = hitHotspot(state, p);
    state.hover = h ? h.id : null;
    canvas.style.cursor = h ? "pointer" : "default";
    const d = idleDialogue(state);
    state.hoverChoice = -1;
    if (d.choices.length && state.choiceRects) {
      state.choiceRects.forEach((r) => {
        if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) state.hoverChoice = r.index;
      });
      if (state.hoverChoice >= 0) canvas.style.cursor = "pointer";
    }
  });
  canvas.addEventListener("click", (e) => {
    const p = toGame(canvas, e);
    state.mouse = p;
    const d = idleDialogue(state);
    if (d.choices.length && state.choiceRects) {
      for (const r of state.choiceRects) {
        if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
          chooseOption(state, d.choices[r.index].next);
          onAction("choice");
          return;
        }
      }
    }
    const h = hitHotspot(state, p);
    if (h) { activateHotspot(state, h.id); onAction("hotspot:" + h.id); }
  });
  window.addEventListener("keydown", (e) => {
    const v = variantFor(state.variant);
    if (e.key >= "1" && e.key <= "4") {
      const h = v.hotspots[Number(e.key) - 1];
      if (h) { activateHotspot(state, h.id); onAction("key:" + h.id); }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const ids = v.hotspots.map((h) => h.id);
      const i = ids.indexOf(state.hover);
      state.hover = ids[(i + 1) % ids.length];
    } else if (e.key === "Enter" && state.hover) {
      activateHotspot(state, state.hover);
      onAction("key:" + state.hover);
    }
  });
}
