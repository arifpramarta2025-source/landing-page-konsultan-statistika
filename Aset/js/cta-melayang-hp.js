// Tombol "Diskusikan Kebutuhan" melayang di HP: tampil setelah hero, hilang di formulir dan footer.
(() => {
  "use strict";
  const bar = document.getElementById("mobile-sticky-cta");
  const heroActions = document.querySelector(".hero-actions");
  const form = document.getElementById("contact-form");
  if (!bar || !("IntersectionObserver" in window)) return;
  const seen = new Map();
  let pastHero = false;
  const update = () => {
    const covered = [...seen.values()].some(Boolean);
    bar.classList.toggle("is-visible", pastHero && !covered);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      seen.set(e.target, e.isIntersecting);
      if (e.target === heroActions) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
    });
    update();
  }, { threshold: 0 });
  [heroActions, form, document.querySelector(".site-footer")].filter(Boolean).forEach(el => io.observe(el));
  bar.hidden = false;
})();
