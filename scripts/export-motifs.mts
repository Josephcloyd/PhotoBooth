/**
 * Writes static SVG assets for the marketing pages:
 *  - every motif in lib/templates/motifs.ts → public/assets/motifs/<id>.svg
 *  - illustrated sample photos in lib/samples.ts → public/assets/samples/sample-<n>.svg
 * Run: npm run motifs (also runs automatically before `npm run build`).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MOTIF_IDS, motifSvg } from "../lib/templates/motifs.ts";
import { SAMPLE_COUNT, sampleSceneSvg } from "../lib/samples.ts";

const root = join(process.cwd(), "public", "assets");
const motifDir = join(root, "motifs");
const sampleDir = join(root, "samples");
mkdirSync(motifDir, { recursive: true });
mkdirSync(sampleDir, { recursive: true });

for (const id of MOTIF_IDS) writeFileSync(join(motifDir, `${id}.svg`), motifSvg(id), "utf8");
for (let i = 0; i < SAMPLE_COUNT; i++) writeFileSync(join(sampleDir, `sample-${i + 1}.svg`), sampleSceneSvg(i), "utf8");

process.stdout.write(`Exported ${MOTIF_IDS.length} motifs and ${SAMPLE_COUNT} sample photos to ${root}\n`);
