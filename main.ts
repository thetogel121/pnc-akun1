import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const SOURCE_ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const TEXT_MAX_BYTES = 163840;

function copyTreeSorted(srcDir: string, dstDir: string): void {
  fs.mkdirSync(dstDir, { recursive: true });
  const names = fs.readdirSync(srcDir).sort();
  for (const name of names) {
    const src = path.join(srcDir, name);
    const dst = path.join(dstDir, name);
    const st = fs.statSync(src);
    if (st.isDirectory()) {
      copyTreeSorted(src, dst);
    } else if (st.isFile()) {
      fs.copyFileSync(src, dst);
    }
  }
}

async function buildEntry(): Promise<void> {
  const gameSrc = path.join(SOURCE_ROOT, "game");
  const shotsSrc = path.join(SOURCE_ROOT, "screenshots");
  if (!fs.existsSync(path.join(gameSrc, "index.html"))) {
    throw new Error("game/index.html tidak ditemukan");
  }
  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  copyTreeSorted(gameSrc, path.join(OUTPUT_DIR, "game"));
  copyTreeSorted(shotsSrc, path.join(OUTPUT_DIR, "screenshots"));
  const dossier = await buildDossier(OUTPUT_DIR, { text_max_bytes: TEXT_MAX_BYTES });
  fs.writeFileSync(path.join(OUTPUT_DIR, "dossier.json"), dossier);
}

await buildEntry();
