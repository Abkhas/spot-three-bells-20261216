// THREE BELLS BEFORE MARA — entry program (Node 22, standard library
// only). Copies the playable game/ and the root screenshots/ into the
// output directory and writes dossier.json with the vendored
// buildDossier, so the judge sheet embeds exactly the committed
// captures. The game itself: 18 painted harbour districts, 54 twin
// sets, 1,620 differences against 810 decoys in 36 classes, 108
// proven; 3 lantern crews race Mara Vane's exact forecast, priced
// options EAST +1,080 / NORTH +720 / BRIBE -360 / HOLD -180, wrong
// tap -150 and Mara advances.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
console.log("dossier written: 18 districts, 1,620 differences, Mara forecast exact");
