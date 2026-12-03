import fs from "node:fs/promises";
import sharp from "sharp";

// Bake the cream cutout edge once, avoiding multiple live drop-shadow filters
// on the largest above-the-fold images, particularly on low-power devices.
for (const name of ["calendula", "multifungsi", "soap"]) {
  const input = await sharp(`public/images/${name}.webp`).png().toBuffer();
  const { width, height } = await sharp(input).metadata();
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width + 24}" height="${height + 24}"><defs><filter id="sticker" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="edge"/><feFlood flood-color="#faf7ee"/><feComposite in2="edge" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><image x="12" y="12" width="${width}" height="${height}" xlink:href="data:image/png;base64,${input.toString("base64")}" filter="url(#sticker)"/></svg>`,
  );
  await sharp(svg)
    .webp({ quality: 82, alphaQuality: 100 })
    .toFile(`public/images/hero-${name}.webp`);
  const stat = await fs.stat(`public/images/hero-${name}.webp`);
  if (stat.size > 120 * 1024)
    throw Error(`Sticker exceeds image budget: ${name}`);
  console.log(`${name}: ${(stat.size / 1024).toFixed(1)} KiB`);
}
