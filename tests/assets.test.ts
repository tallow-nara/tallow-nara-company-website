import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import sharp from "sharp";

test("product cutouts contain actual transparency and stay inside the image budget", async () => {
  let heroBytes = 0;
  for (const name of ["calendula", "multifungsi", "soap"]) {
    for (const prefix of ["", "hero-"]) {
      const file = `public/images/${prefix}${name}.webp`;
      const image = sharp(file);
      const metadata = await image.metadata();
      assert.equal(metadata.hasAlpha, true, file);
      assert.equal(
        (await image.stats()).isOpaque,
        false,
        `${file}: real alpha, not a painted checkerboard`,
      );
      const bytes = (await fs.stat(file)).size;
      assert.ok(bytes <= 120 * 1024, `${file}: ${bytes} bytes`);
      if (prefix) heroBytes += bytes;
    }
  }
  assert.ok(
    heroBytes <= 250 * 1024,
    "all three hero assets together fit the mobile source-image budget",
  );
});

test("every public page has a share image with the intended dimensions", async () => {
  for (const name of [
    "home",
    "shop",
    "about",
    "contact",
    "calendula",
    "multifungsi",
    "soap",
  ]) {
    const image = await sharp(`public/images/og/${name}.jpg`).metadata();
    assert.equal(image.width, 1200);
    assert.equal(image.height, 630);
  }
});

test("botanical photos have real alpha and keep the complete hero within its image budget", async () => {
  for (const name of [
    "olive",
    "chamomile",
    "calendula",
    "lavender",
    "rosehip",
    "coconut",
    "balm",
  ]) {
    const file = `public/images/botanicals/${name}.webp`;
    const image = sharp(file);
    assert.equal((await image.metadata()).hasAlpha, true, file);
    assert.equal((await image.stats()).isOpaque, false, file);
    assert.ok((await fs.stat(file)).size <= 50 * 1024, file);
  }
  const heroFiles = [
    "hero-calendula.webp",
    "hero-multifungsi.webp",
    "hero-soap.webp",
    "botanicals/olive.webp",
    "botanicals/chamomile.webp",
  ];
  const total = (
    await Promise.all(
      heroFiles.map(
        async (name) => (await fs.stat(`public/images/${name}`)).size,
      ),
    )
  ).reduce((a, b) => a + b, 0);
  assert.ok(total <= 250 * 1024, `hero photography totals ${total} bytes`);
});
