// Run with node scripts/experience-previews.mjs after replacing gallery screenshots.
import { mkdir, readFile } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp";

const images = new Set();
for (const locale of ["en", "es"]) {
  const { caseStudies } = JSON.parse(await readFile(`src/app/i18n/locales/${locale}.json`, "utf8"));
  for (const study of caseStudies) {
    for (const { src } of study.images) images.add(src);
  }
}

for (const src of images) {
  const target = "public" + src.replace("/experience/", "/previews/").replace(/\.png$/, ".webp");
  await mkdir(dirname(target), { recursive: true });
  await sharp("public" + src)
    .resize(1480, 1120, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(target);
}
