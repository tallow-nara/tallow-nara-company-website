import fs from "node:fs/promises";
import assert from "node:assert/strict";
import lighthouse from "lighthouse";
import { launch } from "chrome-launcher";

const base = process.env.TEST_URL || "http://127.0.0.1:3005";
const paths = (
  process.env.AUDIT_PATHS ||
  "/,/shop,/about,/contact,/products/luxury-calendula-tallow-balm,/products/tallow-balm-multifungsi,/products/nourishing-tallow-liquid-soap"
).split(",");
const runs = Number(process.env.AUDIT_RUNS || 3);
const dir = process.env.AUDIT_OUTPUT || "docs/qa/lighthouse";
await fs.mkdir(dir, { recursive: true });
type Measurement = { performance: number; accessibility: number; seo: number; lcp: number; cls: number; tbt: number; jsBytes: number };
const metrics = ["performance", "accessibility", "seo", "lcp", "cls", "tbt", "jsBytes"] as const satisfies (keyof Measurement)[];
const summary: { path: string; runs: number; median: Measurement }[] = [];

function auditValue(value: number | null | undefined, key: string): number {
  assert.ok(typeof value === "number" && Number.isFinite(value), `Missing Lighthouse metric ${key}`);
  return value;
}
for (const path of paths) {
  const measurements: Measurement[] = [];
  for (let i = 0; i < runs; i++) {
    const chrome = await launch({
      chromeFlags: ["--headless"],
      logLevel: "silent",
    });
    try {
      const result = await lighthouse(base + path, {
        port: chrome.port,
        output: "json",
        logLevel: "error",
        onlyCategories: ["performance", "accessibility", "seo"],
        formFactor: "mobile",
      });
      assert.ok(result, `Lighthouse returned no result for ${path}`);
      const r = result.lhr;
      const name =
        path === "/" ? "home" : path.replaceAll("/", "-").replace(/^-/, "");
      await fs.writeFile(`${dir}/${name}-${i + 1}.json`, result.report);
      const details = r.audits["network-requests"].details;
      assert.ok(details?.type === "table", "Lighthouse returned no network request table");
      const row: Measurement = {
        performance: auditValue(r.categories.performance.score, "performance") * 100,
        accessibility: auditValue(r.categories.accessibility.score, "accessibility") * 100,
        seo: auditValue(r.categories.seo.score, "seo") * 100,
        lcp: Math.round(auditValue(r.audits["largest-contentful-paint"].numericValue, "LCP")),
        cls: auditValue(r.audits["cumulative-layout-shift"].numericValue, "CLS"),
        tbt: Math.round(auditValue(r.audits["total-blocking-time"].numericValue, "TBT")),
        jsBytes: details.items
          .filter((x) => x.resourceType === "Script")
          .reduce((sum, x) => sum + (typeof x.transferSize === "number" ? x.transferSize : 0), 0),
      };
      measurements.push(row);
      console.log(path, i + 1, JSON.stringify(row));
    } finally {
      await chrome.kill();
    }
  }
  assert.ok(measurements.length, "AUDIT_RUNS must be at least 1");
  const median = Object.fromEntries(
    metrics.map((key) => [
      key,
      measurements.map((m) => m[key]).sort((a, b) => a - b)[
        Math.floor(measurements.length / 2)
      ],
    ]),
  ) as Measurement;
  summary.push({ path, runs, median });
  await fs.writeFile(
    `${dir}/summary.json`,
    JSON.stringify(summary, null, 2) + "\n",
  );
}
const failures = summary.filter(
  ({ median: m }) =>
    m.performance < 90 ||
    m.accessibility < 95 ||
    m.seo < 95 ||
    m.jsBytes > 200 * 1024,
);
if (failures.length) {
  console.error("Targets not met:", failures);
  process.exitCode = 1;
}
