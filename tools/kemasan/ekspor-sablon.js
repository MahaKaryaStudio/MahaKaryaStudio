#!/usr/bin/env node
/*
 * Ekspor kotak sablon + sekat (tools/kemasan/kotak-sablon.html) dengan ukuran bagian bawaan:
 *   ops/kemasan/sablon/kotak-sablon-<susunan>-<nama>.pdf        film sablon (artwork di atas kraft)
 *   ops/kemasan/sablon/kotak-sablon-<susunan>-<nama>-garis.pdf  + garis potong/lipat
 *   ops/kemasan/sablon/sekat-<susunan>.pdf                      bentangan sekat karton
 *   ops/kemasan/sablon/pratinjau.png
 * Ukuran lain: tambahkan parameter URL (kapD, kapH, alasD, alasH, badanD, badanH, n, kitW, kitL, kitH), mis.
 *   node tools/kemasan/ekspor-sablon.js "alasD=16&badanD=11"
 */
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const extra = process.argv[2] ? "&" + process.argv[2] : "";
const out = path.join(__dirname, "..", "..", "ops", "kemasan", "sablon");
const page = "file://" + path.join(__dirname, "kotak-sablon.html");
const NAMES = ["", "Nindaswari"], MODES = ["A", "B"];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const p = await (await browser.newContext({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: 1.5, colorScheme: "light" })).newPage();
  const pdf = async (qs, file) => {
    await p.goto(`${page}?mode=print&${qs}${extra}`); await p.waitForSelector("html[data-ready]");
    const { w, h } = await p.evaluate(() => document.documentElement.dataset);
    await p.pdf({ path: path.join(out, file), width: w, height: h, printBackground: true, pageRanges: "1" });
    console.log("ok", file, w, h);
  };
  for (const m of MODES) {
    for (const n of NAMES) {
      const slug = n ? n.toLowerCase() : "tanpa-nama";
      await pdf(`doc=kotak&susunan=${m}&nama=${encodeURIComponent(n)}`, `kotak-sablon-${m}-${slug}.pdf`);
      await pdf(`doc=kotak-garis&susunan=${m}&nama=${encodeURIComponent(n)}`, `kotak-sablon-${m}-${slug}-garis.pdf`);
    }
    await pdf(`doc=sekat&susunan=${m}`, `sekat-${m}.pdf`);
  }
  await p.goto(`${page}?nama=Nindaswari${extra}`); await p.waitForSelector("html[data-ready]");
  await p.screenshot({ path: path.join(out, "pratinjau.png"), fullPage: true });
  await browser.close();
})();
