// The Last Lighthouse — the entry program (Node 22, standard library only).
// It hands the game in: copies this folder's game/ and screenshots/ to
// /output and writes /output/dossier.json, the summary the judge reads,
// using the vendored make.fun library. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: only text_max_bytes shapes the dossier bytes; the
// rest refuse an entry the scorer would refuse anyway (too many or too
// heavy screenshots; a game tree over 993 entries or 48 MiB; a path over
// 1000 bytes). The dossier, the game and the screenshots share /output's
// own 1000-entry cap, so the game is kept well inside it.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, caps, err));
  process.exitCode = 1;
}

// ---- local refusal report: every cap buildDossier would refuse, in one go ----
// buildDossier stops at the first refusal it meets; this walks the same
// ground and lists all of them, so a local run shows everything to fix.

function countTree(dir: string, rel: string, found: string[]): { entries: number; bytes: number } {
  let entries = 0;
  let bytes = 0;
  let listing: ReturnType<typeof readdirSync>;
  try {
    listing = readdirSync(join(dir, rel), { withFileTypes: true });
  } catch {
    found.push(`dossier: ${rel || 'game/'} cannot be read`);
    return { entries, bytes };
  }
  for (const entry of listing) {
    const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
    entries++;
    if (Buffer.byteLength(path) > 1000) {
      found.push(`dossier cap: game/${path} is a path over 1000 bytes`);
    }
    const full = join(dir, path);
    const st = lstatSync(full);
    if (st.isDirectory()) {
      const sub = countTree(dir, path, found);
      entries += sub.entries;
      bytes += sub.bytes;
    } else if (st.isFile()) {
      bytes += st.size;
    } else {
      found.push(`dossier: game/${path} is a link or special file (game/ holds plain files only)`);
    }
  }
  return { entries, bytes };
}

function findRefusals(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  let gameExists = false;
  try {
    gameExists = lstatSync(gameDir).isDirectory();
  } catch {
    gameExists = false;
  }
  if (!gameExists) {
    found.push('dossier: game/ is missing or not a directory');
  } else {
    const { entries, bytes } = countTree(gameDir, '', found);
    if (entries > caps.game_max_files) {
      found.push(`dossier cap: game/ has ${n(entries)} files and directories (max ${n(caps.game_max_files)})`);
    }
    if (bytes > caps.game_max_bytes) {
      found.push(`dossier cap: game/ files come to ${n(bytes)} bytes (max ${n(caps.game_max_bytes)})`);
    }
    let indexSize = -1;
    try {
      const st = lstatSync(join(gameDir, 'index.html'));
      indexSize = st.isFile() ? st.size : -1;
    } catch {
      indexSize = -1;
    }
    if (indexSize === -1) found.push('dossier: game/index.html is missing');
    else if (indexSize > INDEX_HTML_MAX_BYTES) {
      found.push(`dossier cap: game/index.html is ${n(indexSize)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
    }
  }
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
  if (shots.length > maxShots) {
    found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)})`);
  }
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      found.push(`dossier: screenshots/${name}: bad name (letters, digits and . _ -, not starting with . or -)`);
    }
    if (lstatSync(path).size > maxShotBytes) {
      found.push(`dossier cap: screenshots/${name} is over ${n(maxShotBytes)} bytes`);
    }
    const head = Buffer.alloc(8);
    const fd = openSync(path, 'r');
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
      found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return found;
}

function refusalReport(dir: string, caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = findRefusals(dir, caps);
  } catch {
    // A file that went away mid-walk: buildDossier's own words still follow.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} reason${found.length === 1 ? '' : 's'}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
