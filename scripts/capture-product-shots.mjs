#!/usr/bin/env node
// Captures real product screenshots for the marketing site.
// Usage: start the app (npx next start -p 3005), then: node scripts/capture-product-shots.mjs
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public/images/product");
fs.mkdirSync(outDir, { recursive: true });
const base = process.env.BASE_URL || "http://localhost:3005";

const shots = [
  { name: "data-stories", url: "/data-stories?starter=fhwa-poor-bridges-daily-commuters", wait: 9000 },
  { name: "county", url: "/county?fips=37183", wait: 3000 },
  { name: "how-it-works", url: "/how-it-works?lane=writers", wait: 1500 },
];

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
for (const s of shots) {
  const page = await ctx.newPage();
  try {
    await page.goto(base + s.url, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(s.wait);
    await page.screenshot({ path: path.join(outDir, `${s.name}.png`) });
    console.log("captured", s.name);
  } catch (e) {
    console.log("FAILED", s.name, String(e).slice(0, 120));
  }
  await page.close();
}
await browser.close();
