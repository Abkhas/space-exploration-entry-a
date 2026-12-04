// HELIOFALL — the entrypoint (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html and its ES modules, Three.js
// vendored under game/vendor/, no network request). This program hands it
// in: it copies game/ and screenshots/ from beside this file to /output
// and writes /output/dossier.json, the summary the judge reads, with the
// vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// main.ts never launches a browser and never touches Chrome: the grader is
// Node-only, and the screenshots in screenshots/ are live-canvas captures
// taken during development, not by this program.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files, in
// all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`HELIOFALL handed in: ${out}/dossier.json written.`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${refusalReport(out, caps, err)}`);
  process.exitCode = 1;
}

// Every refusal buildDossier would make, one line each: game/ must hold an
// index.html under the caps, screenshots/ must hold 1-4 PNG/JPEG images
// under the caps, and nothing else may break a cap. buildDossier itself
// stops at the first refusal; this lists all of them so one run shows the
// whole repair list.
function refusalReport(dir: string, caps: DossierCaps, err: Error): string {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const walk = (root: string): { files: { path: string; bytes: number }[]; entries: number } => {
    const files: { path: string; bytes: number }[] = [];
    let entries = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      let listing;
      try { listing = readdirSync(rel === '' ? root : join(root, rel), { withFileTypes: true }); }
      catch { found.push(`dossier: ${(rel === '' ? root : join(root, rel))} cannot be read`); return { files, entries }; }
      for (const e of listing) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        entries++;
        const st = lstatSync(join(root, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) files.push({ path, bytes: st.size });
        else found.push(`dossier: ${root}/${path} is a link or special file (plain files and directories only)`);
      }
    }
    return { files, entries };
  };

  const game = walk(join(dir, 'game'));
  if (game.entries > (caps.game_max_files ?? Infinity)) found.push(`dossier cap: game/ has ${n(game.entries)} entries (max ${n(caps.game_max_files!)})`);
  const gameBytes = game.files.reduce((s, f) => s + f.bytes, 0);
  if (gameBytes > (caps.game_max_bytes ?? Infinity)) found.push(`dossier cap: game/ is ${n(gameBytes)} bytes (max ${n(caps.game_max_bytes!)})`);
  const index = game.files.find((f) => f.path === 'index.html');
  if (!index) found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  else if (index.bytes > 1048576) found.push(`dossier cap: game/index.html is ${n(index.bytes)} bytes (max 1,048,576)`);

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.')).map((e) => e.name).sort();
  } catch { found.push('dossier: screenshots/ is missing or not a directory'); }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)})`);
  for (const name of shots) {
    const bytes = lstatSync(join(shotsDir, name)).size;
    if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(maxShotBytes)})`);
    if (!/\.(png|jpe?g)$/i.test(name)) found.push(`dossier: screenshots/${name} is not a PNG or JPEG`);
  }
  if (found.length === 0) return err.message;
  return [`buildDossier refuses this entry (${found.length} ${found.length === 1 ? 'reason' : 'reasons'}):`, ...found.map((l) => `  ${l}`), `(buildDossier stopped at the first it met: ${err.message})`].join('\n');
}
