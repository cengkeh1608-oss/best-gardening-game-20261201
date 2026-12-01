// Moonbloom hand-in (Node 22, standard library only). The game lives in
// game/ as plain static files; this program copies game/ and
// screenshots/ to /output and writes dossier.json with the kit's
// vendored buildDossier, so the judge reads exactly what was played.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text budget, at most 4 screenshots of
// 256 KiB, game/ at most 993 entries and 48 MiB, paths under 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list them all so a local
  // run shows every fix at once (the grader keeps its run's output).
  console.error(refusalReport(out, caps, err));
  process.exitCode = 1;
}

/** Every cap the output breaks, one line each, with what was measured. */
function refusalReport(dir: string, caps: DossierCaps, err: Error): string {
  const lines: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  try {
    let entries = 0;
    let bytes = 0;
    let indexBytes = -1;
    const walk = (rel: string): void => {
      for (const e of readdirSync(join(dir, 'game', rel), { withFileTypes: true })) {
        entries++;
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? 1000)) {
          lines.push(`dossier cap: game/${path} path is ${n(Buffer.byteLength(path))} bytes (max ${n(caps.game_path_max_bytes ?? 1000)})`);
        }
        const st = lstatSync(join(dir, 'game', path));
        if (st.isDirectory()) walk(path);
        else if (st.isFile()) {
          bytes += st.size;
          if (path === 'index.html') indexBytes = st.size;
        } else {
          lines.push(`dossier: game/${path} is not a plain file or directory`);
        }
      }
    };
    walk('');
    if (entries > (caps.game_max_files ?? 993)) lines.push(`dossier cap: game/ has ${n(entries)} entries (max ${n(caps.game_max_files ?? 993)})`);
    if (bytes > (caps.game_max_bytes ?? 50331648)) lines.push(`dossier cap: game/ files total ${n(bytes)} bytes (max ${n(caps.game_max_bytes ?? 50331648)})`);
    if (indexBytes < 0) lines.push('dossier: game/index.html is missing');
    else if (indexBytes > 1048576) lines.push(`dossier cap: game/index.html is ${n(indexBytes)} bytes (max 1,048,576)`);

    const shots = readdirSync(join(dir, 'screenshots'), { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    const maxShots = caps.screenshots?.max ?? 4;
    const maxShotBytes = caps.screenshots?.max_bytes ?? 262144;
    if (shots.length === 0) lines.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) lines.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)}): ${shots.join(', ')}`);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) lines.push(`dossier: screenshots/${name}: name must be letters, digits and . _ -, 1 to 128 characters`);
      const size = lstatSync(join(dir, 'screenshots', name)).size;
      if (size > maxShotBytes) lines.push(`dossier cap: screenshots/${name} is ${n(size)} bytes (max ${n(maxShotBytes)})`);
    }
  } catch {
    // A listing failed mid-walk; buildDossier's own words below still name the refusal.
  }
  if (lines.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${lines.length} ${lines.length === 1 ? 'reason' : 'reasons'}):`,
    ...lines.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
