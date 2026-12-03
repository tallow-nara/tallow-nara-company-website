import fs from "node:fs/promises";
import sharp from "sharp";

type Asset = { accepted: boolean; source: string; output: string; name: string };
const manifest: { assets: Asset[] } = JSON.parse(
  await fs.readFile("docs/design/botanicals.json", "utf8"),
);
await fs.mkdir("public/images/botanicals", { recursive: true });
for (const asset of manifest.assets.filter((asset) => asset.accepted)) {
  const source = sharp(asset.source);
  const metadata = await source.metadata();
  if (!metadata.hasAlpha || (await source.stats()).isOpaque)
    throw new Error(`${asset.name} must have real transparency`);
  // Resize and encode only; preserve the original photographic cutout and alpha.
  await source
    .resize({
      width: 440,
      height: 520,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 78, alphaQuality: 100, effort: 6 })
    .toFile(asset.output);
  const bytes = (await fs.stat(asset.output)).size;
  if (bytes > 50 * 1024) throw new Error(`${asset.name} exceeds 50 KiB`);
  console.log(`${asset.name}: ${(bytes / 1024).toFixed(1)} KiB`);
}
