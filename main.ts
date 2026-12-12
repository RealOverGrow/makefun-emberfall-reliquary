// Emberfall Reliquary — hand-in program (Node 22, standard library only).
// Copies this repo's game/ and screenshots/ to /output (or $MAKEFUN_OUTPUT_DIR
// outside the grader) and writes /output/dossier.json via the vendored library.
// Gate asserted here: 3-4 screenshots, each <= 256 KiB; game/index.html present.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const shotsDir = join(here, "screenshots");
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((n) => /\.(jpe?g|png)$/i.test(n)).sort()
  : [];
if (shots.length < 3 || shots.length > 4) {
  console.error(`gate: screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  process.exit(1);
}
for (const name of shots) {
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > 262144) {
    console.error(`gate: screenshots/${name} is ${bytes} bytes, over the 262144 cap`);
    process.exit(1);
  }
}
if (!existsSync(join(here, "game", "index.html"))) {
  console.error("gate: game/index.html is missing");
  process.exit(1);
}
console.log(`Emberfall Reliquary: ${shots.length} screenshots (${shots.join(", ")}), gate OK`);

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(shotsDir, join(out, "screenshots"), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`dossier.json written: ${dossier.length} bytes -> ${join(out, "dossier.json")}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused (${err.limit}): ${err.message}`);
    process.exit(1);
  }
  throw err;
}
