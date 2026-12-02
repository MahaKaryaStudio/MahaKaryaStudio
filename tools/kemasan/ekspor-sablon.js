#!/usr/bin/env node
/*
 * Ekspor kotak sablon + sekat (tools/kemasan/kotak-sablon.html) dengan ukuran bagian bawaan:
 *   ops/kemasan/sablon/kotak-sablon-<susunan>-<nama>.pdf        film sablon (artwork di atas kraft)
 *   ops/kemasan/sablon/kotak-sablon-<susunan>-<nama>-garis.pdf  + garis potong/lipat
 *   ops/kemasan/sablon/sablon-1-depan-…-film.pdf, sablon-2-samping-kanan-…-film.pdf   film per sisi, 1:1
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
    // detail tiap sisi sablon: film (hitam di atas putih, 1:1, tanda register) dan pratinjau di atas kraft
    for (const n of NAMES) await pdf(`doc=film1&susunan=${m}&nama=${encodeURIComponent(n)}`, `sablon-1-depan-${m}-${n ? n.toLowerCase() : "tanpa-nama"}-film.pdf`);
    await pdf(`doc=film2&susunan=${m}`, `sablon-2-samping-kanan-${m}-film.pdf`);
  }
  for (const [doc, file] of [["detail1&nama=", "detail-sablon-1-depan-tanpa-nama.png"], ["detail1&nama=Nindaswari", "detail-sablon-1-depan-nindaswari.png"], ["detail2", "detail-sablon-2-samping-kanan.png"], ["film1&nama=", "film-sablon-1-depan-tanpa-nama.png"], ["film2", "film-sablon-2-samping-kanan.png"]]) {
    await p.goto(`${page}?mode=print&susunan=A&doc=${doc}${extra}`); await p.waitForSelector("html[data-ready]");
    await p.evaluate(() => { const s = document.querySelector("#print-host svg"); s.style.width = "1100px"; s.style.height = "auto"; });
    await p.locator("#print-host svg").screenshot({ path: path.join(out, file) });
  }
  await p.goto(`${page}?nama=Nindaswari${extra}`); await p.waitForSelector("html[data-ready]");
  await p.screenshot({ path: path.join(out, "pratinjau.png"), fullPage: true });
  await browser.close();
})();
