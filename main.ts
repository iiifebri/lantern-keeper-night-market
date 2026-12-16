// The Lantern Keeper's Night Market: hand-in program.
//
// The game itself is an offline static canvas game under game/: six lantern-lit
// barge scenes drawn from shared scene data, a difference hunt on two panels,
// a HUD with remaining counter, timer, score, streak and hint button, synth
// sound, and staged screenshot states. This program only packages that game:
// it copies game/ and screenshots/ beside itself into the output directory
// and writes dossier.json through the kit library, so the dossier always
// describes exactly the files that were copied.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The entry root is wherever this file sits, never the caller's directory.
const entryRoot = dirname(fileURLToPath(import.meta.url));

// The output directory comes from the environment when the runner sets it,
// and falls back to the standard output mount.
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// Gate caps for this bounty: dossier text, screenshot count and size, and
// the game tree's entry count, byte total and longest path.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryFolder(name: string): void {
  const from = join(entryRoot, name);
  if (!existsSync(from)) {
    throw new Error(`Cannot package the entry: ${name}/ is missing beside main.ts.`);
  }
  cpSync(from, join(outputDir, name), { recursive: true });
}

function packageEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  copyEntryFolder('game');
  copyEntryFolder('screenshots');
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Packaged game/ and screenshots/ into ${outputDir} with dossier.json (${dossier.length} bytes).`);
}

try {
  packageEntry();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Packaging refused: ${message}`);
  process.exitCode = 1;
}
