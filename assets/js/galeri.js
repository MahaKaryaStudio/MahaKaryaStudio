/*
 * GALERI PRODUK — tiga lampu dengan foto dan video asli (bagian #galeri di index.html).
 *
 * Ubah data di GALERI di bawah. Foto ada di assets/img/produk/:
 *   <id>-studio.jpg, <id>-kamar.jpg, <id>-ruang.jpg (1080×1350, rasio 4:5) + versi -kecil.jpg (160×200)
 *   <id>-video.mp4 (540×960, tanpa suara) + poster <id>-video.jpg
 * Ganti file dengan nama yang sama untuk memperbarui foto.
 *
 * price: angka Rupiah, atau null untuk menampilkan "Harga & ukuran lewat chat" (tombol WA tetap muncul).
 * height: tinggi lampu dalam cm, atau null bila belum diukur (baris tinggi disembunyikan).
 */
window.MKS_GALERI = {
  // Catatan di bawah galeri. Kosongkan ("") bila semua foto sudah foto kamera asli.
  note: "Foto dan video: visualisasi produk. Warna filamen asli bisa sedikit berbeda karena cahaya dan layar.",
  items: [
    {
      id: "tetes",
      name: "Dhiyanra",
      tagline: "Kap tetes air, cahaya lembut kekuningan.",
      story: "Kap berbentuk tetesan menyebar cahaya merata seperti lampu minyak. Badan lampion bergaris dan badan bergelombang krem membuatnya tenang di meja samping tempat tidur.",
      colors: [{ name: "Gading", hex: "#f3e8d1" }, { name: "Pasir", hex: "#d9b98a" }, { name: "Krem", hex: "#efe3cb" }],
      parts: ["Kap tetes, gading", "Badan lampion bergaris, pasir", "Badan gelombang, krem", "Alas corong, krem"],
      room: "Kamar tidur · ruang keluarga",
      price: null,
      height: null,
    },
    {
      id: "berlian",
      name: "Claretta",
      tagline: "Kap jingga bersudut, nyala paling hangat.",
      story: "Kap dua kerucut berwarna jingga tembus cahaya memberi nyala oranye pekat, cocok untuk suasana sore. Badan silinder beralur dan alas kubah berwarna pasir.",
      colors: [{ name: "Jingga", hex: "#ea7f31" }, { name: "Pasir", hex: "#c9a77c" }],
      parts: ["Kap berlian, jingga", "Badan silinder beralur, pasir", "Alas kubah, pasir"],
      room: "Ruang tamu · meja baca",
      price: null,
      height: null,
    },
    {
      id: "pilin",
      name: "Dayanara",
      tagline: "Kap terpilin, badan terakota dan zaitun.",
      story: "Kap heksagonal yang terpilin memecah cahaya jadi garis-garis lembut. Dua badan bergaris terakota dan zaitun di atas alas bertingkat; paling tinggi dan paling berwarna.",
      colors: [{ name: "Gading", hex: "#f3e8d1" }, { name: "Terakota", hex: "#c4673f" }, { name: "Zaitun", hex: "#6b7c4f" }],
      parts: ["Kap pilin heksagon, gading", "Badan gelombang, terakota", "Badan dua kerucut beralur, zaitun", "Alas bertingkat, terakota"],
      room: "Ruang tamu · sudut baca",
      price: null,
      height: null,
    },
  ],
};

(() => {
  "use strict";
  const G = window.MKS_GALERI, C = window.MKS_CONFIG || {};
  const root = document.getElementById("galeri-app");
  if (!G || !root) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const rp = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
  const DIR = "assets/img/produk/";
  const VIEWS = [
    { k: "studio", label: "Studio" },
    { k: "kamar", label: "Kamar" },
    { k: "ruang", label: "Ruang" },
    { k: "video", label: "Video" },
  ];

  const media = (it, k) => k === "video"
    ? `<video class="gal__vid" src="${DIR}${it.id}-video.mp4" poster="${DIR}${it.id}-video.jpg" muted loop playsinline preload="none" aria-label="Video lampu ${esc(it.name)} menyala"></video>`
    : `<img src="${DIR}${it.id}-${k}.jpg" width="1080" height="1350" alt="Lampu ${esc(it.name)}, foto ${k === "studio" ? "studio" : k === "kamar" ? "di kamar tidur" : "di ruang tamu"}" loading="lazy" decoding="async" />`;

  root.innerHTML = G.items.map((it, i) => {
    const wa = `Halo MahaKarya Studio, saya tertarik lampu ${it.name}. Boleh info harga, ukuran, dan waktu produksinya?`;
    return `<article class="gal" data-gal="${i}">
      <div class="gal__media" data-gal-media>${media(it, "kamar")}</div>
      <div class="gal__thumbs" role="tablist" aria-label="Foto lampu ${esc(it.name)}">${VIEWS.map((v) =>
        `<button type="button" role="tab" class="gal__thumb${v.k === "kamar" ? " is-on" : ""}" aria-selected="${v.k === "kamar"}" data-view="${v.k}" title="${v.label}"><img src="${DIR}${it.id}-${v.k}-kecil.jpg" width="160" height="200" alt="" loading="lazy" />${v.k === "video" ? '<span class="gal__play" aria-hidden="true">▶</span>' : ""}<span class="gal__lbl">${v.label}</span></button>`).join("")}</div>
      <div class="gal__body">
        <h3>${esc(it.name)}</h3>
        <p class="gal__tag">${esc(it.tagline)}</p>
        <p class="gal__story">${esc(it.story)}</p>
        <div class="gal__sw" aria-label="Warna">${it.colors.map((c) => `<span><i style="background:${esc(c.hex)}"></i>${esc(c.name)}</span>`).join("")}</div>
        <ul class="gal__parts">${it.parts.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <dl class="gal__meta">${it.height ? `<div><dt>Tinggi</dt><dd>± ${esc(it.height)} cm</dd></div>` : ""}<div><dt>Cocok untuk</dt><dd>${esc(it.room)}</dd></div></dl>
        <div class="gal__buy">
          ${it.price ? `<b class="gal__price num">${rp(it.price)}</b>` : `<span class="gal__price gal__price--chat">Harga &amp; ukuran<br>lewat chat</span>`}
          <a class="btn btn--wa" data-wa="${esc(wa)}" href="https://wa.me/${esc(C.whatsapp || "")}?text=${encodeURIComponent(wa)}" target="_blank" rel="noopener">Tanya via WhatsApp</a>
        </div>
      </div>
    </article>`;
  }).join("");
  const note = document.getElementById("galeri-note");
  if (note) { note.textContent = G.note || ""; note.hidden = !G.note; }

  // Ganti foto/video saat thumbnail diklik; video hanya diputar saat terlihat.
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-view]"); if (!b) return;
    const card = b.closest("[data-gal]"), it = G.items[+card.dataset.gal];
    card.querySelectorAll("[data-view]").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", x === b); });
    const box = card.querySelector("[data-gal-media]");
    box.innerHTML = media(it, b.dataset.view);
    const v = box.querySelector("video");
    if (v) { v.preload = "auto"; v.play().catch(() => { v.controls = true; }); }
  });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      const v = en.target.querySelector("video"); if (!v) return;
      if (en.isIntersecting) v.play().catch(() => {}); else v.pause();
    }), { threshold: 0.4 });
    root.querySelectorAll("[data-gal-media]").forEach((m) => io.observe(m));
  }
})();
