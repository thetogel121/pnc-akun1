import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// Repo root: grader cwd is "/" and the repo sits at MAKEFUN_BOT_DIR (or next
// to this file). Never resolve repo paths from the current directory.
const SOURCE_ROOT =
  process.env.MAKEFUN_BOT_DIR ||
  path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const TEXT_MAX_BYTES = 163840;

// /output is a root-owned mount point in the grader: never rm, rename, or
// chmod the output directory itself. It starts empty; clear only the
// entries inside it so a re-run over a previous output still works.
function clearOutputEntries(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(dir)) {
    fs.rmSync(path.join(dir, name), { recursive: true, force: true });
  }
}

// The repo is read-only in the grader (files 0444, dirs 0555) and copies
// inherit the source mode, so normalize every output dir to 0755 and every
// output file to 0644. A pre-existing read-only destination is chmodded
// before it is overwritten.
function copyTreeSorted(srcDir: string, dstDir: string): void {
  fs.mkdirSync(dstDir, { recursive: true });
  fs.chmodSync(dstDir, 0o755);
  const names = fs.readdirSync(srcDir).sort();
  for (const name of names) {
    const src = path.join(srcDir, name);
    const dst = path.join(dstDir, name);
    const st = fs.statSync(src);
    if (st.isDirectory()) {
      copyTreeSorted(src, dst);
    } else if (st.isFile()) {
      if (fs.existsSync(dst)) {
        fs.chmodSync(dst, 0o644);
      }
      fs.copyFileSync(src, dst);
      fs.chmodSync(dst, 0o644);
    }
  }
}

async function buildEntry(): Promise<void> {
  const gameSrc = path.join(SOURCE_ROOT, "game");
  const shotsSrc = path.join(SOURCE_ROOT, "screenshots");
  if (!fs.existsSync(path.join(gameSrc, "index.html"))) {
    throw new Error("game/index.html tidak ditemukan");
  }
  clearOutputEntries(OUTPUT_DIR);
  copyTreeSorted(gameSrc, path.join(OUTPUT_DIR, "game"));
  copyTreeSorted(shotsSrc, path.join(OUTPUT_DIR, "screenshots"));
  const dossier = await buildDossier(OUTPUT_DIR, { text_max_bytes: TEXT_MAX_BYTES });
  const dossierPath = path.join(OUTPUT_DIR, "dossier.json");
  if (fs.existsSync(dossierPath)) {
    fs.chmodSync(dossierPath, 0o644);
  }
  fs.writeFileSync(dossierPath, dossier);
  fs.chmodSync(dossierPath, 0o644);
}

await buildEntry();
