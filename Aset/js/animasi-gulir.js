// Efek muncul perlahan saat bagian Layanan dan FAQ digulir ke layar.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    return;
  }

  const fadeElements = document.querySelectorAll("#layanan .scroll-fade-item, #faq .scroll-fade-item");
  if (!fadeElements.length) return;

  // Mark document as ready for smooth scroll fade-in
  document.documentElement.classList.add("js-fade-ready");

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  fadeElements.forEach((el) => {
    observer.observe(el);
  });
})();
