// Menu navigasi HP (buka/tutup) dan gulir halus ke tautan dalam halaman.
(() => {
  const toggle = document.querySelector("#nav-toggle");
  const menu = document.querySelector("#mobile-nav");
  const desktopNavigation = window.matchMedia("(min-width: 1081px)");
  const header = document.querySelector(".site-header");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let closeTimer = null;
  const setMenu = (isOpen) => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Tutup navigasi" : "Buka navigasi");

    if (isOpen) {
      document.documentElement.classList.add("nav-open");
      document.body.classList.add("nav-open");
      menu.hidden = false;
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          menu.classList.add("is-open");
        });
      });
    } else {
      document.documentElement.classList.remove("nav-open");
      document.body.classList.remove("nav-open");
      menu.classList.remove("is-open");
      if (reduceMotion.matches) {
        menu.hidden = true;
      } else {
        closeTimer = window.setTimeout(() => {
          menu.hidden = true;
          closeTimer = null;
        }, 320);
      }
    }
  };

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menu.hidden) return;
    setMenu(false);
    toggle.focus();
  });
  document.addEventListener("click", (event) => {
    if (menu.hidden || toggle.contains(event.target) || menu.contains(event.target)) return;
    setMenu(false);
  });
  desktopNavigation.addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });

  // Smooth scroll handler for in-page navigation anchor links
  const smoothScrollToTarget = (targetId, event) => {
    if (!targetId || targetId === "#") return;
    const targetElement = (targetId === "#hero-title" || targetId === "#top")
      ? (document.querySelector("#hero-title") || document.querySelector("main") || document.body)
      : document.querySelector(targetId);

    if (!targetElement) return;

    if (event) {
      event.preventDefault();
    }

    const headerHeight = header ? header.getBoundingClientRect().height : 84;
    const elementPosition = targetElement.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerHeight - 14;

    window.scrollTo({
      top: Math.max(0, offsetPosition),
      behavior: reduceMotion.matches ? "auto" : "smooth"
    });

    if (window.history && window.history.pushState) {
      window.history.pushState(null, "", targetId);
    }

    window.setTimeout(() => {
      if (targetElement.tabIndex === -1) {
        targetElement.focus({ preventScroll: true });
      }
    }, reduceMotion.matches ? 0 : 500);
  };

  document.addEventListener("click", (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;
    const targetId = anchor.getAttribute("href");
    if (!targetId || targetId === "#") return;
    smoothScrollToTarget(targetId, event);
  });
})();
