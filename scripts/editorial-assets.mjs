// Static assets for the cover and capabilities. Keep the full-size originals for zoom.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const output = "public/images/editorial";
await mkdir(output, { recursive: true });
const { capabilitiesContent } = JSON.parse(await readFile("src/app/i18n/locales/en.json", "utf8"));
for (const { index, proofImage } of capabilitiesContent.items) {
  await sharp("public" + proofImage).resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 86 }).toFile(output + "/" + index + ".webp");
}
await sharp("public/images/me.png").webp({ quality: 89 }).toFile(output + "/portrait.webp");
await sharp("public/images/signature.png").trim().resize(800).webp({ quality: 91 }).toFile(output + "/signature.webp");
await sharp("public/whatsapp.png").resize(96).webp().toFile(output + "/message.webp");
await sharp("public/images/experience/CookPilot/cookpilot_logo.png").resize(180).webp({ quality: 92 }).toFile(output + "/cookpilot.webp");
await sharp("public/images/experience/JM/jobmatch_orange.png").resize(180).webp({ quality: 92 }).toFile(output + "/jobmatch.webp");

// Interpolate the strands between the original cubic Bézier spines.
const upperSpine = [-40,450, 360,60, 430,795, 1030,390, 1270,228, 1320,140, 1650,105];
const lowerSpine = [-40,285, 320,555, 630,300, 985,558, 1250,745, 1460,110, 1650,335];
const strands = Array.from({ length: 58 }, (_, index) =>
  upperSpine.map((value, point) => Math.round(value + (lowerSpine[point] - value) * index / 57))
);

function strandPath([x, y, ...controls]) {
  return `M${x} ${y} C${controls.join(" ")}`;
}

function windPose(strand, frame, frames) {
  const phase = 2 * Math.PI * frame / frames;
  const rise = Math.sin(phase);
  const curl = Math.sin(2 * phase);
  const joint = 10 * rise - 5 * curl;
  // Keep both ends fixed. Move the middle knot and both adjacent handles together.
  const offsets = [0, 0, 8 * curl, 40 * rise, 0, joint - 14 * curl, 0, joint,
    0, joint + 14 * curl, -10 * rise, -26 * curl, 0, 0];
  return strand.map((value, point) => Math.round((value + offsets[point]) * 10) / 10);
}

function threadImage(lines) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800">
<defs><linearGradient id="gold"><stop stop-color="#9d5324"/><stop offset=".32" stop-color="#ffcc73"/><stop offset=".58" stop-color="#c07337"/><stop offset=".84" stop-color="#ffd88d"/><stop offset="1" stop-color="#c07c40"/></linearGradient></defs>
<g stroke="url(#gold)" stroke-width=".95" fill="none">${lines}</g></svg>`;
}

await writeFile(output + "/threads.svg", threadImage(strands.map(strand => `<path d="${strandPath(strand)}"/>`).join("")));
const frames = 32;
const animatedStrands = strands.map(strand => {
  const values = Array.from({ length: frames + 1 }, (_, frame) => strandPath(windPose(strand, frame, frames)));
  return `<path d="${values[0]}"><animate attributeName="d" dur="18s" repeatCount="indefinite" values="${values.join(";")}"/></path>`;
});
await writeFile(output + "/threads-motion.svg", threadImage(animatedStrands.join("")));
