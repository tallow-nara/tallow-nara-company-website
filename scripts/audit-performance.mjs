import fs from "node:fs/promises";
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
const summary = [];
for (const path of paths) {
  const measurements = [];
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
      const r = result.lhr;
      const name =
        path === "/" ? "home" : path.replaceAll("/", "-").replace(/^-/, "");
      await fs.writeFile(`${dir}/${name}-${i + 1}.json`, result.report);
      const row = {
        performance: r.categories.performance.score * 100,
        accessibility: r.categories.accessibility.score * 100,
        seo: r.categories.seo.score * 100,
        lcp: Math.round(r.audits["largest-contentful-paint"].numericValue),
        cls: r.audits["cumulative-layout-shift"].numericValue,
        tbt: Math.round(r.audits["total-blocking-time"].numericValue),
        jsBytes: r.audits["network-requests"].details.items
          .filter((x) => x.resourceType === "Script")
          .reduce((sum, x) => sum + (x.transferSize || 0), 0),
      };
      measurements.push(row);
      console.log(path, i + 1, JSON.stringify(row));
    } finally {
      await chrome.kill();
    }
  }
  const median = Object.fromEntries(
    Object.keys(measurements[0]).map((key) => [
      key,
      measurements.map((m) => m[key]).sort((a, b) => a - b)[
        Math.floor(measurements.length / 2)
      ],
    ]),
  );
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
