import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function syncDirectory(src: string, dest: string): void {
  if (existsSync(dest)) {
    rmSync(dest, { recursive: true, force: true });
  }
  mkdirSync(dest, { recursive: true });
  if (existsSync(src)) {
    cpSync(src, dest, { recursive: true });
  }
}

mkdirSync(outDir, { recursive: true });
syncDirectory(join(rootDir, 'game'), join(outDir, 'game'));
syncDirectory(join(rootDir, 'screenshots'), join(outDir, 'screenshots'));

try {
  const dossier = buildDossier(outDir, caps);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  const digest = createHash('sha256').update(dossier).digest('hex');
  console.log(`Wrote ${dossierPath} (${Buffer.byteLength(dossier)} bytes, sha256=${digest})`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`Dossier validation failed (${error.limit ?? 'input'}): ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
