// Harbor & Home — the entry program (Node 22, standard library only).
// The site itself is app/: plain static files a browser opens at
// app/index.html, with no build step and no network request. This program
// hands the site in: it copies app/ and screenshots/ from beside this file
// into the grader's output directory and writes dossier.json there, the
// summary the judge reads (the screenshots, the first load's files and
// bytes, and the site's source), using the vendored make.fun library.
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer
// rebuilds the dossier with its own copy and compares the two byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; app/ past 993 files and directories or 16 MiB).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`Harbor & Home handed in: app/ + screenshots/ + dossier.json in ${out}`);

// Say what the judge will see first: the cover screenshot, the first load's
// size, and how many source files the dossier carries. A hand-in that cannot
// report these has not been checked.
const shotNames = readdirSync(join(out, "screenshots")).filter((n) => !n.startsWith(".")).sort();
const dossier = JSON.parse(readFileSync(join(out, "dossier.json"), "utf8"));
const totalsLine = String(dossier.text).split("\n").find((line) => line.startsWith("Totals:"));
console.log(`Cover: screenshots/${shotNames[0]} (${shotNames.length} screenshots)`);
console.log(totalsLine ?? "Totals line not found in dossier text");
