// The Teahouse at Dusk — a point and click game (Node 22, standard library only). The game is
// this directory's game/ folder, plain static files a desktop browser loads offline
// (game/index.html and its ES modules, no library and no network request), and this program hands
// it in: it copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/
// or 48 MiB of game files, in all, or a path under game/ over 1000 bytes).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The gate refuses a dossier over 1.5 MiB (dossier_matches), so validate before writing.
const DOSSIER_FILE_MAX_BYTES = 1572864;

try {
  const dossier = buildDossier(out, caps);
  const dossierBytes = Buffer.byteLength(dossier, 'utf8');
  if (dossierBytes === 0) {
    console.error('main.ts: buildDossier returned an empty dossier, refusing to write dossier.json');
    process.exitCode = 1;
  } else if (dossierBytes > DOSSIER_FILE_MAX_BYTES) {
    console.error(`main.ts: dossier is ${dossierBytes.toLocaleString('en-US')} bytes (max ${DOSSIER_FILE_MAX_BYTES.toLocaleString('en-US')}), refusing to write dossier.json`);
    process.exitCode = 1;
  } else {
    writeFileSync(join(out, 'dossier.json'), dossier);
    // Verify the write by reading it back and comparing bytes: a short or
    // corrupted write must fail loudly here, not silently reach the gate.
    const written = readFileSync(join(out, 'dossier.json'));
    if (!written.equals(Buffer.from(dossier, 'utf8'))) {
      console.error('main.ts: dossier.json read back differs from what buildDossier produced, refusing to leave a bad file');
      process.exitCode = 1;
    }
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, err));
  process.exitCode = 1;
}

/**
 * Every refusal buildDossier would make of the copied tree, one line each. buildDossier itself
 * stops at the first refusal; this lists them all, so a local run shows everything to fix.
 */
function refusalReport(dir, err) {
  const found = [];
  const n = (v) => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');

  // game/: plain files and directories only, within the file, byte and path caps.
  try {
    let entries = 0;
    let bytes = 0;
    let indexBytes = -1;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop();
      for (const e of readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true })) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        if (Buffer.byteLength(path) > caps.game_path_max_bytes) found.push(`dossier cap: game/${path} is a path of ${n(Buffer.byteLength(path))} bytes (max ${n(caps.game_path_max_bytes)})`);
        entries += 1;
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) {
          bytes += st.size;
          if (path === 'index.html') indexBytes = st.size;
        } else found.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
    if (entries > caps.game_max_files) found.push(`dossier cap: game/ has ${n(entries)} files and directories (max ${n(caps.game_max_files)})`);
    if (bytes > caps.game_max_bytes) found.push(`dossier cap: game/'s files come to ${n(bytes)} bytes (max ${n(caps.game_max_bytes)})`);
    if (indexBytes === -1) found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
    else if (indexBytes > 1048576) found.push(`dossier cap: game/index.html is ${n(indexBytes)} bytes (max 1,048,576)`);
  } catch {
    found.push('dossier: game/ is missing or not a directory (it is a directory of static files, its index.html at its root)');
  }

  // screenshots/: 3 to 4 PNG or JPEG files, each within its byte cap.
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > caps.screenshots.max) found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${caps.screenshots.max})`);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > caps.screenshots.max_bytes) found.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(caps.screenshots.max_bytes)})`);
    }
    if (shots.length > DOSSIER_MAX_IMAGES || shots.some((name) => lstatSync(join(shotsDir, name)).size > DOSSIER_MAX_BYTES)) {
      // The library's own caps, reported above in the same words, already cover these.
    }
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  }

  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
