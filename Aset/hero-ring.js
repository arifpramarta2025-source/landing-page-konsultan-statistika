/* Kursor titik-dan-cincin desktop di seluruh halaman: titik menempel di posisi mouse, cincin menyusul
   dengan jeda dan membesar di atas tautan/tombol. Hanya >=961px dan menggunakan mouse/trackpad. */
(() => {
  "use strict";

  const init = () => {
    if (!document.body || !document.body.classList.contains("hero-desk")) return;

    const query = "(min-width: 961px) and ((pointer: fine) or (any-pointer: fine)) and (prefers-reduced-motion: no-preference)";
    const ok = window.matchMedia(query);

    const mk = (c) => {
      const e = document.createElement("div");
      e.className = "hd-cur " + c;
      e.setAttribute("aria-hidden", "true");
      document.body.appendChild(e);
      return e;
    };

    const dot = mk("hd-cur-dot");
    const ring = mk("hd-cur-ring");
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, on = false;

    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px)`;
      if (on || Math.abs(x - rx) + Math.abs(y - ry) > 0.5) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const off = () => {
      on = false;
      document.body.classList.remove("hd-cur-on", "hd-cur-hot", "hd-cur-text");
    };

    const interactiveSelector = "a, button, [role='button'], summary, input[type='submit'], input[type='button'], .button, label, select, .nav-toggle, .feature-tab, .service-item, .case-card, .faq-item, .testimonial-card";
    const textInputSelector = "input[type='text'], input[type='email'], input[type='tel'], input[type='search'], textarea";

    window.addEventListener("pointermove", (e) => {
      // Abaikan jika bukan layar desktop atau digerakkan oleh sentuhan jari (touch)
      if (!ok.matches || e.pointerType === "touch") return off();

      x = e.clientX;
      y = e.clientY;
      if (!on) {
        on = true;
        rx = x;
        ry = y;
        document.body.classList.add("hd-cur-on");
      }
      dot.style.transform = `translate(${x}px, ${y}px)`;

      const target = e.target;
      const isInteractive = !!(target && target.closest && target.closest(interactiveSelector));
      const isTextInput = !!(target && target.closest && target.closest(textInputSelector));

      document.body.classList.toggle("hd-cur-hot", isInteractive);
      document.body.classList.toggle("hd-cur-text", isTextInput);

      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener("mouseleave", off);
    window.addEventListener("blur", off);

    // Saat scroll, perbarui target interaktif di bawah posisi kursor
    window.addEventListener("scroll", () => {
      if (!on) return;
      const el = document.elementFromPoint(x, y);
      if (el) {
        document.body.classList.toggle("hd-cur-hot", !!el.closest(interactiveSelector));
        document.body.classList.toggle("hd-cur-text", !!el.closest(textInputSelector));
      }
    }, { passive: true });

    ok.addEventListener("change", (e) => {
      if (!e.matches) off();
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
