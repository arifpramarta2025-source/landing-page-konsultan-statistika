// Animasi angka hitung naik pada kartu "Hasil kerja terpilih".
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    return;
  }

  const counterElements = document.querySelectorAll(".case-card .metric strong[data-counter-target]");
  if (!counterElements.length) return;

  const formatNumber = (val, format, suffix) => {
    const rounded = Math.round(val);
    const formatted = format === "id" ? rounded.toLocaleString("id-ID") : rounded.toString();
    return formatted + (suffix || "");
  };

  // Set initial count to 0 for animating elements
  counterElements.forEach((el) => {
    const suffix = el.getAttribute("data-counter-suffix") || "";
    el.textContent = "0" + suffix;
  });

  const animateCounter = (el, delay = 0) => {
    const target = parseFloat(el.getAttribute("data-counter-target"));
    const suffix = el.getAttribute("data-counter-suffix") || "";
    const format = el.getAttribute("data-counter-format") || "id";
    const duration = 1600;

    window.setTimeout(() => {
      let startTime = null;

      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Quartic ease-out for smooth decelerating count-up
        const easeOutProgress = 1 - Math.pow(1 - progress, 4);
        const currentVal = easeOutProgress * target;

        el.textContent = formatNumber(currentVal, format, suffix);

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = formatNumber(target, format, suffix);
        }
      };

      window.requestAnimationFrame(step);
    }, delay);
  };

  const caseCards = document.querySelectorAll(".case-card");
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const card = entry.target;
          obs.unobserve(card);
          const el = card.querySelector(".metric strong[data-counter-target]");
          if (el) {
            const index = Array.from(caseCards).indexOf(card);
            animateCounter(el, Math.max(0, index) * 130);
          }
        }
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -40px 0px" }
  );

  caseCards.forEach((card) => {
    observer.observe(card);
  });
})();
