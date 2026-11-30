#!/usr/bin/env node
/*
 * Ekspor kotak revisi "LAMP" 25×25×25 cm (tools/kemasan/kotak-25-lamp.html):
 *   ops/kemasan/lamp/<aksen>/kotak-25-lamp-<no>-<nama>.pdf           artwork (percetakan)
 *   ops/kemasan/lamp/<aksen>/kotak-25-lamp-<no>-<nama>-dieline.pdf   artwork + garis (proof)
 *   ops/kemasan/lamp/pratinjau-<no>-<nama>-<aksen>.png
 *   node tools/kemasan/ekspor-lamp.js
 */
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const LAMPS = [["Dhiyanra", "01"], ["Claretta", "02"], ["Dayanara", "03"], ["Nindaswari", "04"], ["Novi", "05"], ["Kirana", "06"], ["Alatas", "07"], ["Marsya", "08"], ["Rakitanmu", ""]];
const ACC = ["ungu", "mawar"];
const out = path.join(__dirname, "..", "..", "ops", "kemasan", "lamp");
const page = "file://" + path.join(__dirname, "kotak-25-lamp.html");
const slug = (n, no) => (no ? "lamp-" + no + "-" : "custom-") + n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
(async () => {
  const browser = await chromium.launch();
  const p = await (await browser.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2, colorScheme: "light" })).newPage();
  for (const acc of ACC) {
    fs.mkdirSync(path.join(out, acc), { recursive: true });
    for (const [n, no] of LAMPS) {
      const qs = `?nama=${encodeURIComponent(n)}&no=${no}&aksen=${acc}`;
      for (const mode of ["print", "proof"]) {
        await p.goto(`${page}${qs}&mode=${mode}`); await p.waitForSelector("html[data-ready]");
        await p.pdf({ path: path.join(out, acc, `kotak-25-${slug(n, no)}${mode === "proof" ? "-dieline" : ""}.pdf`), width: "1045mm", height: "510mm", printBackground: true, pageRanges: "1" });
      }
      await p.goto(page + qs); await p.waitForSelector("html[data-ready]");
      await p.locator(".grid").screenshot({ path: path.join(out, `pratinjau-${slug(n, no)}-${acc}.png`) });
      console.log("ok", acc, no, n);
    }
  }
  await browser.close();
})();
