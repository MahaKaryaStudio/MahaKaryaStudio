#!/usr/bin/env node
/*
 * Ekspor kotak 25×25×25 cm untuk semua nama edisi:
 *   ops/kemasan/kotak-25-<nama>.pdf          artwork saja (kirim ke percetakan)
 *   ops/kemasan/kotak-25-<nama>-dieline.pdf  artwork + garis potong/lipat (proof)
 *   ops/kemasan/pratinjau-<nama>.png         pratinjau layar
 *   node tools/kemasan/ekspor.js [Nama ...]
 */
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const names = process.argv.slice(2).length ? process.argv.slice(2) : ["Nindaswari", "Novi", "Kirana", "Alatas", "Marsya", "Dhiyanra", "Claretta", "Dayanara", "Rakitanmu"];
const out = path.join(__dirname, "..", "..", "ops", "kemasan");
const page = "file://" + path.join(__dirname, "kotak-25.html");
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  for (const n of names) {
    for (const mode of ["print", "proof"]) {
      await p.goto(`${page}?nama=${encodeURIComponent(n)}&mode=${mode}`);
      await p.waitForSelector("html[data-ready]");
      await p.pdf({ path: path.join(out, `kotak-25-${slug(n)}${mode === "proof" ? "-dieline" : ""}.pdf`), width: "1045mm", height: "510mm", printBackground: true, pageRanges: "1" });
    }
    await p.goto(`${page}?nama=${encodeURIComponent(n)}`);
    await p.waitForSelector("html[data-ready]");
    await p.emulateMedia({ colorScheme: "light" });
    await p.locator(".wrap").screenshot({ path: path.join(out, `pratinjau-${slug(n)}.png`) });
    console.log("ok", n);
  }
  await browser.close();
})();
