// main.js — satu tugas: loop game, satukan dunia, input, render, dan audio.
import { freshState } from "./world.js";
import { drawGame } from "./render.js";
import { attachInput } from "./input.js";
import { shotParams, applyShot } from "./shots.js";
import { introLine } from "./dialogue.js";
import { blip, ensureAudio } from "./audio.js";

export function startGame() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const params = shotParams();
  const state = freshState(params.variant, params.depth);
  state.dialogue = introLine(state);
  applyShot(state, params.shot);
  window.__saltSignalState = state;
  attachInput(canvas, state, () => { ensureAudio(); blip(660); });
  canvas.addEventListener("pointerdown", () => ensureAudio(), { once: true });
  function frame(time) {
    drawGame(ctx, state, time || 0);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return state;
}

startGame();
