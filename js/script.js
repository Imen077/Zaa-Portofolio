(function () {
  var root = document.documentElement;

  // Tema terang/gelap: ikut sistem, bisa diganti manual dan diingat
  try {
    var saved = localStorage.getItem("theme");
    if (saved) root.setAttribute("data-theme", saved);
  } catch (e) {}

  var btn = document.getElementById("theme");
  if (btn) {
    btn.addEventListener("click", function () {
      var isDark = root.getAttribute("data-theme") === "dark" ||
        (!root.getAttribute("data-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
      var next = isDark ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Tandai menu yang sedang dilihat
  var links = document.querySelectorAll("nav ul a");
  var sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }
})();

// Gambar proyek: klik untuk tampil membesar (mengambang)
(function () {
  var shots = document.querySelectorAll(".proj .shot");
  if (!shots.length || typeof HTMLDialogElement === "undefined") return;

  var dlg = document.createElement("dialog");
  dlg.className = "lightbox";
  dlg.innerHTML = '<button class="lb-close" type="button" aria-label="Tutup">×</button><img alt="">';
  document.body.appendChild(dlg);
  var big = dlg.querySelector("img");

  shots.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var thumb = a.querySelector("img");
      big.src = a.getAttribute("href");
      big.alt = thumb ? thumb.alt : "";
      dlg.showModal();
    });
  });

  // Klik di luar gambar atau tombol × untuk menutup (Esc juga bisa)
  dlg.addEventListener("click", function (e) {
    if (e.target !== big) dlg.close();
  });
})();

// Kartu keahlian dan proyek: miring mengikuti arah kursor (efek 3D)
(function () {
  var cards = document.querySelectorAll(".stack-card, .proj, .contact-card");
  if (!cards.length || !window.matchMedia("(hover: hover)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  cards.forEach(function (c) {
    c.addEventListener("mousemove", function (e) {
      var r = c.getBoundingClientRect();
      var k = c.classList.contains("contact-card") ? 4 : 9;
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      c.style.setProperty("--ry", (px * k).toFixed(2) + "deg");
      c.style.setProperty("--rx", (-py * k).toFixed(2) + "deg");
    });
    c.addEventListener("mouseleave", function () {
      c.style.removeProperty("--rx");
      c.style.removeProperty("--ry");
    });
  });
})();

// Animasi muncul saat scroll, dengan jeda berurutan (stagger)
(function () {
  if (!("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var targets = [];
  function add(el, delay) {
    el.classList.add("reveal");
    el.style.setProperty("--d", delay + "ms");
    targets.push(el);
  }

  // Bagian atas: muncul berurutan saat halaman dibuka
  document.querySelectorAll(
    ".hero .hello, .hero h1, .hero .role, .hero .wrap > div > p:not(.hello):not(.role), .hero .cta, .hero .avatar"
  ).forEach(function (el, i) { add(el, i * 110); });

  // Judul tiap bagian
  document.querySelectorAll("main section h2").forEach(function (el) {
    if (!el.closest(".contact-card")) add(el, 0);
  });

  // Tentang saya
  document.querySelectorAll("#tentang .wrap > p, #tentang .facts").forEach(function (el, i) {
    add(el, (i + 1) * 100);
  });

  // Kartu dan linimasa: muncul satu per satu
  [".stack-grid > *", ".projects > *", ".tl > li"].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) { add(el, 80 + (i % 4) * 130); });
  });

  // Kartu kontak
  var cc = document.querySelector(".contact-card");
  if (cc) add(cc, 0);

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  targets.forEach(function (el) { io.observe(el); });
})();