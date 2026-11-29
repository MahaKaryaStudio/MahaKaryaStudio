/*
 * DATA LAMPU RAKITAN — bentuk, warna, harga, paket, dan foto per bagian.
 * Semua harga dalam Rupiah dan masih ANGKA CONTOH; ganti lewat Mode Edit (#edit)
 * tab "Lampu" atau langsung di file ini.
 *
 * HARGA CORET: website menampilkan "harga satuan" (jumlah harga kap + badan + alas
 * bila dibeli terpisah) sebagai pembanding harga paket. Angka itu HARUS harga
 * satuan yang benar-benar berlaku di katalog bagian satuan, bukan harga fiktif,
 * agar tidak melanggar UU Perlindungan Konsumen (Pasal 9–10). Diskon paket
 * (packages.disc) harus masih menyisakan margin setelah biaya cetak + kirim.
 *
 * photos: foto asli per bagian. Kunci "jenis:bentuk:warna" (mis. "body:bola:salmon")
 * atau "jenis:bentuk" untuk semua warna. Nilai: path file (assets/img/…) atau data URI.
 * Tanpa foto, ilustrasi SVG dipakai. presets[].photo: gambar edisi (menggantikan ilustrasi di bagian Lima edisi).
 */
var MKS_PARTS_DIR = "assets/img/parts/"; // render 3D: tools/render-parts.py
window.MKS_LAMP = {
  productName: "LAMP 01 — Dhiyanra",
  ledPrice: 25000,
  // Kit kelistrikan jadi (fitting E27, kabel 1,5 m, saklar, steker) dari produsen
  // yang komponennya bertanda SNI/K3L. Dijual sebagai baris terpisah agar lampu
  // bisa dibeli "hanya bagian cetak". Jangan menulis lampu rakitan "ber-SNI".
  wiringPrice: 49000,
  wiringLabel: "Kit kelistrikan ber-SNI/K3L (fitting E27, kabel 1,5 m, saklar, steker)",
  // Waktu produksi: preset/bagian berstok vs kombinasi custom
  leadTime: { preset: "3–5 hari kerja", custom: "7–10 hari kerja" },
  // Indeks preset yang dibuka pertama kali dan diberi label "Paling populer"
  popularPreset: 1,
  maxBodies: 3,
  // Palet inti: 5 warna badan/alas yang saling cocok dalam kombinasi apa pun,
  // supaya stok filamen (1 roll/warna) dan ganti warna di printer tetap sedikit.
  // Pakai satu merek & satu lini PLA (disarankan matte) untuk semua warna; catat
  // kode produk filamen di `sku` agar pembelian ulang warnanya persis sama.
  // Warna cadangan (bisa diaktifkan lagi sebagai edisi terbatas lewat Mode Edit):
  //   { id: "lavender", name: "Lavender", hex: "#b79ad6" }
  //   { id: "jingga", name: "Jingga", hex: "#ea7f31" }
  //   { id: "kunyit", name: "Kunyit", hex: "#e2b43c" }
  //   { id: "merahmuda", name: "Merah muda", hex: "#e6a3bd" }
  colors: [
    { id: "krem", name: "Krem", hex: "#efe3cb", sku: "" },
    { id: "hitam", name: "Hitam arang", hex: "#2b2622", sku: "" },
    { id: "bata", name: "Merah bata", hex: "#c4522f", sku: "" },
    { id: "zaitun", name: "Zaitun", hex: "#5c8040", sku: "" },
    { id: "salmon", name: "Salmon", hex: "#e8836f", sku: "" },
  ],
  // Kap: PLA natural/putih tembus cahaya. Satu material cukup; "Gading" adalah
  // PLA natural tanpa pigmen (paling rata meneruskan cahaya), "Putih" PLA putih.
  shadeColors: [
    { id: "gading", name: "Gading", hex: "#f3e8d1", sku: "" },
    { id: "putih", name: "Putih", hex: "#f8f5ee", sku: "" },
  ],
  heads: [
    { id: "plisir", name: "Silinder plisir", price: 219000, cm: 14 },
    { id: "kerucut", name: "Kerucut", price: 219000, cm: 13 },
    { id: "kotak", name: "Kotak", price: 229000, cm: 13 },
  ],
  bodies: [
    { id: "bola", name: "Bola", price: 85000, cm: 8, kg: 0.18 },
    { id: "kubus", name: "Kubus", price: 85000, cm: 7, kg: 0.17 },
    { id: "cincin", name: "Cincin", price: 65000, cm: 4.5, kg: 0.12 },
    { id: "heksa", name: "Heksagon", price: 89000, cm: 7.5, kg: 0.19 },
    { id: "silinder", name: "Silinder", price: 75000, cm: 6, kg: 0.15 },
  ],
  bases: [
    { id: "bulat", name: "Bulat", price: 99000 },
    { id: "segitiga", name: "Segitiga", price: 99000 },
    { id: "kotak", name: "Kotak", price: 99000 },
    { id: "bunga", name: "Bunga", price: 115000 },
  ],
  packages: {
    3: { name: "Trio", disc: 0.15, cm: "24–30", note: "Pas untuk meja samping tempat tidur" },
    4: { name: "Kuarto", disc: 0.22, cm: "30–38", note: "Paling sering dipesan, untuk meja kerja" },
    5: { name: "Kuinto", disc: 0.28, cm: "36–46", note: "Paling tinggi, untuk sudut ruang tamu" },
  },
  // shop: link produk per edisi di marketplace (opsional). Kosong = pakai link toko dari config.js.
  presets: [
    { name: "Senja", photo: MKS_PARTS_DIR + "edisi-senja.jpg", shop: { tokopedia: "", shopee: "", tiktok: "" }, story: "Merah bata dan salmon seperti langit jam lima sore. Untuk meja kerja yang ingin terasa hangat saat lembur.", room: "Meja kerja · ruang tamu", head: { shape: "kerucut", color: "gading" }, body: [{ shape: "kubus", color: "bata" }, { shape: "heksa", color: "krem" }, { shape: "bola", color: "salmon" }], base: { shape: "kotak", color: "bata" } },
    { name: "Kebun", photo: MKS_PARTS_DIR + "edisi-kebun.jpg", shop: { tokopedia: "", shopee: "", tiktok: "" }, story: "Zaitun, krem, dan salmon di atas alas hitam. Paling sering dipesan; cocok untuk kamar dengan banyak tanaman.", room: "Kamar tidur · sudut baca", head: { shape: "plisir", color: "gading" }, body: [{ shape: "bola", color: "zaitun" }, { shape: "cincin", color: "krem" }, { shape: "kubus", color: "salmon" }], base: { shape: "bulat", color: "hitam" } },
    { name: "Monokrom", photo: MKS_PARTS_DIR + "edisi-monokrom.jpg", shop: { tokopedia: "", shopee: "", tiktok: "" }, story: "Krem dan hitam arang, kap putih. Untuk ruangan yang sudah ramai warna dan butuh satu benda yang tenang.", room: "Apartemen · meja konsol", head: { shape: "kotak", color: "putih" }, body: [{ shape: "bola", color: "krem" }, { shape: "cincin", color: "hitam" }, { shape: "bola", color: "krem" }], base: { shape: "bulat", color: "hitam" } },
    { name: "Blush", photo: MKS_PARTS_DIR + "edisi-blush.jpg", shop: { tokopedia: "", shopee: "", tiktok: "" }, story: "Salmon dan krem di alas bunga. Ringkas, tiga bagian, paling sering dijadikan kado housewarming.", room: "Meja samping tempat tidur", head: { shape: "plisir", color: "gading" }, body: [{ shape: "cincin", color: "salmon" }, { shape: "bola", color: "krem" }], base: { shape: "bunga", color: "salmon" } },
    { name: "Kayu manis", photo: MKS_PARTS_DIR + "edisi-kayu-manis.jpg", shop: { tokopedia: "", shopee: "", tiktok: "" }, story: "Satu badan silinder krem di alas segitiga merah bata. Yang paling rendah dan paling hemat.", room: "Rak · meja kecil", head: { shape: "kerucut", color: "gading" }, body: [{ shape: "silinder", color: "krem" }], base: { shape: "segitiga", color: "bata" } },
  ],
  // Label pojok gambar bagian/edisi. Ganti ke "Foto asli" setelah foto kamera dipasang.
  photoLabel: "Render 3D",
  photos: {
    "head:plisir:gading": MKS_PARTS_DIR + "head-plisir-gading.jpg", "head:plisir:putih": MKS_PARTS_DIR + "head-plisir-putih.jpg",
    "head:kerucut:gading": MKS_PARTS_DIR + "head-kerucut-gading.jpg", "head:kerucut:putih": MKS_PARTS_DIR + "head-kerucut-putih.jpg",
    "head:kotak:gading": MKS_PARTS_DIR + "head-kotak-gading.jpg", "head:kotak:putih": MKS_PARTS_DIR + "head-kotak-putih.jpg",
    "body:bola:krem": MKS_PARTS_DIR + "body-bola-krem.jpg", "body:bola:hitam": MKS_PARTS_DIR + "body-bola-hitam.jpg", "body:bola:bata": MKS_PARTS_DIR + "body-bola-bata.jpg", "body:bola:zaitun": MKS_PARTS_DIR + "body-bola-zaitun.jpg", "body:bola:salmon": MKS_PARTS_DIR + "body-bola-salmon.jpg",
    "body:kubus:krem": MKS_PARTS_DIR + "body-kubus-krem.jpg", "body:kubus:hitam": MKS_PARTS_DIR + "body-kubus-hitam.jpg", "body:kubus:bata": MKS_PARTS_DIR + "body-kubus-bata.jpg", "body:kubus:zaitun": MKS_PARTS_DIR + "body-kubus-zaitun.jpg", "body:kubus:salmon": MKS_PARTS_DIR + "body-kubus-salmon.jpg",
    "body:cincin:krem": MKS_PARTS_DIR + "body-cincin-krem.jpg", "body:cincin:hitam": MKS_PARTS_DIR + "body-cincin-hitam.jpg", "body:cincin:bata": MKS_PARTS_DIR + "body-cincin-bata.jpg", "body:cincin:zaitun": MKS_PARTS_DIR + "body-cincin-zaitun.jpg", "body:cincin:salmon": MKS_PARTS_DIR + "body-cincin-salmon.jpg",
    "body:heksa:krem": MKS_PARTS_DIR + "body-heksa-krem.jpg", "body:heksa:hitam": MKS_PARTS_DIR + "body-heksa-hitam.jpg", "body:heksa:bata": MKS_PARTS_DIR + "body-heksa-bata.jpg", "body:heksa:zaitun": MKS_PARTS_DIR + "body-heksa-zaitun.jpg", "body:heksa:salmon": MKS_PARTS_DIR + "body-heksa-salmon.jpg",
    "body:silinder:krem": MKS_PARTS_DIR + "body-silinder-krem.jpg", "body:silinder:hitam": MKS_PARTS_DIR + "body-silinder-hitam.jpg", "body:silinder:bata": MKS_PARTS_DIR + "body-silinder-bata.jpg", "body:silinder:zaitun": MKS_PARTS_DIR + "body-silinder-zaitun.jpg", "body:silinder:salmon": MKS_PARTS_DIR + "body-silinder-salmon.jpg",
    "base:bulat:krem": MKS_PARTS_DIR + "base-bulat-krem.jpg", "base:bulat:hitam": MKS_PARTS_DIR + "base-bulat-hitam.jpg", "base:bulat:bata": MKS_PARTS_DIR + "base-bulat-bata.jpg", "base:bulat:zaitun": MKS_PARTS_DIR + "base-bulat-zaitun.jpg", "base:bulat:salmon": MKS_PARTS_DIR + "base-bulat-salmon.jpg",
    "base:segitiga:krem": MKS_PARTS_DIR + "base-segitiga-krem.jpg", "base:segitiga:hitam": MKS_PARTS_DIR + "base-segitiga-hitam.jpg", "base:segitiga:bata": MKS_PARTS_DIR + "base-segitiga-bata.jpg", "base:segitiga:zaitun": MKS_PARTS_DIR + "base-segitiga-zaitun.jpg", "base:segitiga:salmon": MKS_PARTS_DIR + "base-segitiga-salmon.jpg",
    "base:kotak:krem": MKS_PARTS_DIR + "base-kotak-krem.jpg", "base:kotak:hitam": MKS_PARTS_DIR + "base-kotak-hitam.jpg", "base:kotak:bata": MKS_PARTS_DIR + "base-kotak-bata.jpg", "base:kotak:zaitun": MKS_PARTS_DIR + "base-kotak-zaitun.jpg", "base:kotak:salmon": MKS_PARTS_DIR + "base-kotak-salmon.jpg",
    "base:bunga:krem": MKS_PARTS_DIR + "base-bunga-krem.jpg", "base:bunga:hitam": MKS_PARTS_DIR + "base-bunga-hitam.jpg", "base:bunga:bata": MKS_PARTS_DIR + "base-bunga-bata.jpg", "base:bunga:zaitun": MKS_PARTS_DIR + "base-bunga-zaitun.jpg", "base:bunga:salmon": MKS_PARTS_DIR + "base-bunga-salmon.jpg",
  },
};
