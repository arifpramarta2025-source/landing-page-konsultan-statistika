// Tombol menu HP menyingkir saat menggulir ke bawah dan muncul lagi saat ke atas.
(() => {
  "use strict";
  // HP: sembunyikan tombol menu saat menggulir ke bawah, tampilkan lagi saat ke atas.
  const mq = window.matchMedia("(max-width: 960px)");
  let lastY = window.scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    if (!mq.matches || document.documentElement.classList.contains("nav-open")) {
      document.body.classList.remove("nav-toggle-hidden");
    } else if (y > lastY + 6 && y > 120) {
      document.body.classList.add("nav-toggle-hidden");
    } else if (y < lastY - 6 || y <= 120) {
      document.body.classList.remove("nav-toggle-hidden");
    }
    lastY = y;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
})();
