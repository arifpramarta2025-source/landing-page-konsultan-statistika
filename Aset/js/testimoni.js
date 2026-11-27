// Data dan carousel "Ulasan & rekomendasi" (filter, autoplay, tampilan grid di desktop).
(() => {
  // GANTI: isi dengan testimoni nyata (dengan izin pemberinya). Semua isi di bawah hanya contoh.
  // category: "profesional" atau "privat". sourceUrl (opsional) menautkan sumber, mis. profil LinkedIn.
  const allTestimonials = [
    {
      quote: "Contoh testimoni: hasil kerjanya rapi, akurat, dan selalu tepat waktu. Ganti dengan kutipan nyata dari klien Anda.",
      author: "Nama Klien Contoh",
      role: "Research Manager, Contoh Corp",
      source: "Testimoni profesional · Kolaborasi proyek",
      category: "profesional",
      roleLanguage: "en"
    },
    {
      quote: "Contoh rekomendasi: mampu menjelaskan konsep statistika dengan bahasa yang mudah dipahami oleh tim kami yang bukan berlatar belakang data.",
      author: "Nama Rekan Contoh",
      role: "Kepala Bagian di Instansi Contoh",
      source: "Rekomendasi profesional · Konsultasi statistika",
      category: "profesional"
    },
    {
      quote: "Contoh testimoni workshop: materinya praktis, file latihannya lengkap, dan langsung bisa dipakai di pekerjaan sehari-hari.",
      author: "Peserta Workshop Contoh",
      role: "Staf HR di Organisasi Contoh",
      source: "Testimoni workshop",
      category: "profesional"
    },
    {
      quote: "Contoh ulasan privat: penjelasannya sabar dan runtut, sehingga konsep yang tadinya sulit menjadi mudah dipahami.",
      author: "Murid Contoh",
      role: "Mahasiswa Universitas Contoh",
      source: "Ulasan privat",
      category: "privat"
    },
    {
      quote: "Contoh ulasan privat lain: selalu siap dengan soal latihan dan tepat waktu. Nilai ujian saya naik setelah beberapa sesi.",
      author: "Orang Tua Murid Contoh",
      role: "",
      source: "Ulasan privat",
      category: "privat"
    },
    {
      quote: "Contoh rekomendasi mentoring: dibimbing dari dasar hingga bisa membaca hasil analisis sendiri, dijelaskan sesederhana mungkin.",
      author: "Peserta Mentoring Contoh",
      role: "Mahasiswi di Universitas Contoh",
      source: "Rekomendasi",
      category: "privat"
    }
  ];

  const carousel = document.querySelector("#testimoni");
  const stage = document.querySelector("#testimonial-stage");
  const quote = document.querySelector("#testimonial-quote");
  const author = document.querySelector("#testimonial-author");
  const role = document.querySelector("#testimonial-role");
  const source = document.querySelector("#testimonial-source");
  const number = document.querySelector("#testimonial-number");
  const position = document.querySelector("#testimonial-position");
  const progress = document.querySelector("#testimonial-progress");
  const expandButton = document.querySelector("#testimonial-expand");
  const status = document.querySelector("#testimonial-status");
  const dotsContainer = document.querySelector("#testimonial-dots");
  const previous = document.querySelector("#testimonial-prev");
  const next = document.querySelector("#testimonial-next");
  const pauseButton = document.querySelector("#testimonial-pause");
  const pauseLabel = pauseButton?.querySelector(".testimonial-pause-label");
  const filterButtons = Array.from(document.querySelectorAll("[data-testimonial-filter]"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const AUTOPLAY_DELAY = 5000;
  let visibleTestimonials = allTestimonials.slice();
  let activeIndex = 0;
  let expandedIndex = -1;
  let isPaused = false;
  let isPointerInside = false;
  let isFocusInside = false;
  let timer;
  let renderTimeout;
  let touchStartX = null;
  let pointerFrame = 0;
  let pointerClientX = 0;
  let pointerClientY = 0;
  let dots = [];

  const buildDots = () => {
    dotsContainer.replaceChildren();
    dots = visibleTestimonials.map((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "testimonial-dot";
      button.setAttribute("aria-label", `Tampilkan testimoni ${index + 1}: ${item.author}`);
      button.addEventListener("click", () => show(index, true));
      dotsContainer.append(button);
      return button;
    });
  };

  const getExcerpt = (text) => {
    if (text.length <= 300) return text;
    const shortened = text.slice(0, 210).replace(/\s+\S*$/, "");
    return `${shortened}…`;
  };

  const quotedEnglishTerms = new Set(["project", "insight", "mentoring", "intern"]);

  const setQuote = (text, animateWords = true, useLongStyle = false, language = "id") => {
    quote.replaceChildren();
    quote.classList.toggle("is-long", useLongStyle || text.length > 260);
    quote.classList.toggle("is-english", language === "en");
    quote.lang = language;

    let wordIndex = 0;
    text.split(/\n{2,}/).forEach((paragraph, paragraphIndex) => {
      if (paragraphIndex > 0) quote.append(document.createElement("br"));

      const words = paragraph.split(/\s+/);
      words.forEach((word, wordPosition) => {
        const span = document.createElement("span");
        span.className = "testimonial-word";
        if (!animateWords) span.classList.add("is-static");
        span.textContent = word;
        const normalizedWord = word.toLocaleLowerCase("id-ID").replace(/^[^a-z]+|[^a-z]+$/g, "");
        if (language !== "en" && quotedEnglishTerms.has(normalizedWord)) {
          span.classList.add("term-en");
          span.lang = "en";
        }
        span.style.setProperty("--word-delay", `${Math.min(wordIndex * 34, 900)}ms`);
        quote.append(span);
        if (wordPosition < words.length - 1) quote.append(" ");
        wordIndex += 1;
      });
    });
  };

  const render = (animate = true, announce = false) => {
    const item = visibleTestimonials[activeIndex];
    const update = () => {
      const displayNumber = String(activeIndex + 1).padStart(2, "0");
      const roleText = item.role || "Pemberi ulasan";
      const isExpandable = item.quote.length > 300;
      const isExpanded = expandedIndex === activeIndex;
      const displayedQuote = isExpandable && !isExpanded ? getExcerpt(item.quote) : item.quote;

      setQuote(displayedQuote, animate && !reduceMotion.matches, isExpandable, item.language || "id");
      author.textContent = item.author;
      role.textContent = roleText;
      role.classList.toggle("term-en", item.roleLanguage === "en");
      role.lang = item.roleLanguage === "en" ? "en" : "id";
      role.hidden = false;
      source.textContent = item.source;
      if (item.sourceUrl) {
        source.href = item.sourceUrl;
        source.target = "_blank";
        source.rel = "noreferrer";
        source.title = `${item.source} — buka sumber`;
        source.removeAttribute("aria-disabled");
      } else {
        source.removeAttribute("href");
        source.removeAttribute("target");
        source.removeAttribute("rel");
        source.removeAttribute("title");
        source.setAttribute("aria-disabled", "true");
      }
      number.textContent = displayNumber;
      position.textContent = `${displayNumber} dari ${String(visibleTestimonials.length).padStart(2, "0")}`;
      progress.style.height = `${((activeIndex + 1) / visibleTestimonials.length) * 100}%`;
      expandButton.hidden = !isExpandable;
      expandButton.textContent = isExpanded ? "Ringkas" : "Baca selengkapnya";
      expandButton.setAttribute("aria-expanded", String(isExpanded));
      dots.forEach((dot, index) => {
        const isActive = index === activeIndex;
        dot.classList.toggle("is-active", isActive);
        if (isActive) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      if (announce) {
        const quoteSummary = item.quote.slice(0, 120).replace(/\s+/g, " ").trim();
        status.textContent = `Testimoni ${activeIndex + 1} dari ${visibleTestimonials.length}, ${item.author}, ${roleText}. ${quoteSummary}`;
      }
      stage.classList.remove("is-changing");
    };

    window.clearTimeout(renderTimeout);
    if (animate && !reduceMotion.matches) {
      stage.classList.add("is-changing");
      renderTimeout = window.setTimeout(update, 180);
    } else {
      update();
    }
  };

  const stopAutoplay = () => window.clearTimeout(timer);

  const gridQuery = window.matchMedia("(min-width: 961px)");
  const gridWrap = document.querySelector("#testimonial-grid-wrap");
  const grid = document.querySelector("#testimonial-grid");
  const gridDotsContainer = document.querySelector("#testimonial-grid-dots");
  const gridPrevious = document.querySelector("#testimonial-grid-prev");
  const gridNext = document.querySelector("#testimonial-grid-next");
  const GRID_SIZE = 3;
  const GRID_DELAY = 8000;
  let gridDots = [];
  let gridTimeout;
  let gridDirection = 1;

  const pad = (value) => String(value).padStart(2, "0");

  const buildGridDots = () => {
    if (!gridDotsContainer) return;
    gridDotsContainer.replaceChildren();
    gridDots = visibleTestimonials.map((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "testimonial-dot";
      button.setAttribute("aria-label", `Mulai dari testimoni ${index + 1}: ${item.author}`);
      button.addEventListener("click", () => {
        gridDirection = index >= activeIndex ? 1 : -1;
        show(index, true);
      });
      gridDotsContainer.append(button);
      return button;
    });
  };

  const buildCard = (item) => {
    const li = document.createElement("li");
    const card = document.createElement("article");
    card.className = "testimonial-card";

    const sourceEl = document.createElement(item.sourceUrl ? "a" : "span");
    sourceEl.className = "testimonial-card-source";
    sourceEl.textContent = item.source;
    if (item.sourceUrl) {
      sourceEl.href = item.sourceUrl;
      sourceEl.target = "_blank";
      sourceEl.rel = "noreferrer";
      sourceEl.title = `${item.source} — buka sumber (tab baru)`;
    }

    const block = document.createElement("blockquote");
    block.lang = item.language || "id";
    const isLong = item.quote.length > 220;
    const shortText = isLong ? `${item.quote.slice(0, 190).replace(/\s+\S*$/, "")}…` : item.quote;
    block.textContent = shortText;
    card.append(sourceEl, block);

    if (isLong) {
      const toggleButton = document.createElement("button");
      toggleButton.type = "button";
      toggleButton.className = "testimonial-card-expand";
      toggleButton.textContent = "Baca selengkapnya";
      toggleButton.setAttribute("aria-expanded", "false");
      toggleButton.addEventListener("click", () => {
        const open = toggleButton.getAttribute("aria-expanded") !== "true";
        block.textContent = open ? item.quote : shortText;
        toggleButton.textContent = open ? "Ringkas" : "Baca selengkapnya";
        toggleButton.setAttribute("aria-expanded", String(open));
      });
      card.append(toggleButton);
    }

    const authorWrap = document.createElement("div");
    authorWrap.className = "testimonial-card-author";
    const name = document.createElement("strong");
    name.textContent = item.author;
    const roleEl = document.createElement("span");
    roleEl.textContent = item.role || "Pemberi ulasan";
    if (item.roleLanguage === "en") {
      roleEl.lang = "en";
      roleEl.classList.add("term-en");
    }
    authorWrap.append(name, roleEl);
    card.append(authorWrap);
    li.append(card);
    return li;
  };

  const gridPositionText = () => {
    const total = visibleTestimonials.length;
    const count = Math.min(GRID_SIZE, total);
    const first = activeIndex + 1;
    const last = ((activeIndex + count - 1) % total) + 1;
    if (count === 1) return `${pad(first)} dari ${pad(total)}`;
    if (last < first) {
      const shown = Array.from({ length: count }, (_, offset) => pad(((activeIndex + offset) % total) + 1));
      return `${shown.join(", ")} dari ${pad(total)}`;
    }
    return `${pad(first)}–${pad(last)} dari ${pad(total)}`;
  };

  const renderGrid = (animate = false, announce = false) => {
    if (!grid) return;
    const update = () => {
      const total = visibleTestimonials.length;
      const count = Math.min(GRID_SIZE, total);
      const items = [];
      for (let offset = 0; offset < count; offset += 1) {
        items.push(visibleTestimonials[(activeIndex + offset) % total]);
      }
      grid.replaceChildren(...items.map(buildCard));
      position.textContent = gridPositionText();
      const hideNav = total <= GRID_SIZE;
      if (gridPrevious) gridPrevious.hidden = hideNav;
      if (gridNext) gridNext.hidden = hideNav;
      if (gridDotsContainer) gridDotsContainer.hidden = hideNav;
      gridDots.forEach((dot, index) => {
        const isActive = index === activeIndex;
        dot.classList.toggle("is-active", isActive);
        if (isActive) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      if (announce) {
        status.textContent = `Menampilkan testimoni ${gridPositionText()}: ${items.map((item) => item.author).join(", ")}.`;
      }
      grid.classList.remove("is-changing");
    };

    window.clearTimeout(gridTimeout);
    if (animate && !reduceMotion.matches) {
      grid.style.setProperty("--slide-shift", gridDirection > 0 ? "-12px" : "12px");
      grid.classList.add("is-changing");
      gridTimeout = window.setTimeout(update, 180);
    } else {
      update();
    }
  };

  const applyLayout = () => {
    const useGrid = gridQuery.matches;
    carousel.classList.toggle("is-grid", useGrid);
    if (gridWrap) gridWrap.hidden = !useGrid;
    if (useGrid) renderGrid(false);
    else render(false);
    startAutoplay();
  };

  gridPrevious?.addEventListener("click", () => {
    gridDirection = -1;
    show(activeIndex - 1, true);
  });
  gridNext?.addEventListener("click", () => {
    gridDirection = 1;
    show(activeIndex + 1, true);
  });
  gridQuery.addEventListener("change", applyLayout);

  if (gridWrap) {
    let gridTouchStartX = null;
    gridWrap.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse") gridTouchStartX = event.clientX;
    });
    gridWrap.addEventListener("pointerup", (event) => {
      if (gridTouchStartX === null) return;
      const deltaX = event.clientX - gridTouchStartX;
      gridTouchStartX = null;
      if (Math.abs(deltaX) < 48) return;
      gridDirection = deltaX < 0 ? 1 : -1;
      show(activeIndex + gridDirection, true);
    });
    gridWrap.addEventListener("pointercancel", () => {
      gridTouchStartX = null;
    });
  }

  const startAutoplay = () => {
    stopAutoplay();
    if (
      reduceMotion.matches ||
      document.hidden ||
      isPaused ||
      isPointerInside ||
      isFocusInside ||
      visibleTestimonials.length <= (gridQuery.matches ? GRID_SIZE : 1) ||
      (!gridQuery.matches && expandedIndex === activeIndex)
    ) return;
    timer = window.setTimeout(() => {
      gridDirection = 1;
      show(activeIndex + 1, false);
    }, gridQuery.matches ? GRID_DELAY : AUTOPLAY_DELAY);
  };

  function show(index, announce = true) {
    expandedIndex = -1;
    activeIndex = (index + visibleTestimonials.length) % visibleTestimonials.length;
    if (gridQuery.matches) renderGrid(true, announce);
    else render(true, announce);
    startAutoplay();
  }

  previous.addEventListener("click", () => show(activeIndex - 1, true));

  next.addEventListener("click", () => show(activeIndex + 1, true));

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.testimonialFilter || "semua";
      visibleTestimonials = selectedCategory === "semua"
        ? allTestimonials.slice()
        : allTestimonials.filter((item) => item.category === selectedCategory);
      activeIndex = 0;
      expandedIndex = -1;
      filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      buildDots();
      buildGridDots();
      gridDirection = 1;
      if (gridQuery.matches) renderGrid(false, true);
      else render(false, true);
      startAutoplay();
    });
  });

  pauseButton?.addEventListener("click", () => {
    isPaused = !isPaused;
    pauseButton.setAttribute("aria-pressed", String(isPaused));
    pauseButton.setAttribute("aria-label", isPaused ? "Lanjutkan pergantian testimoni" : "Jeda pergantian testimoni");
    if (pauseLabel) pauseLabel.textContent = isPaused ? "Lanjut" : "Jeda";
    if (pauseButton.firstElementChild) pauseButton.firstElementChild.textContent = isPaused ? "▶" : "Ⅱ";
    if (isPaused) stopAutoplay();
    else startAutoplay();
  });

  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      gridDirection = -1;
      show(activeIndex - 1, true);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      gridDirection = 1;
      show(activeIndex + 1, true);
    }
  });

  expandButton.addEventListener("click", () => {
    expandedIndex = expandedIndex === activeIndex ? -1 : activeIndex;
    render(false, true);
    if (expandedIndex === activeIndex) stopAutoplay();
    else startAutoplay();
  });

  carousel.addEventListener("pointerenter", () => {
    isPointerInside = true;
    stopAutoplay();
  });
  carousel.addEventListener("pointerleave", () => {
    isPointerInside = false;
    startAutoplay();
  });
  carousel.addEventListener("focusin", () => {
    isFocusInside = true;
    stopAutoplay();
  });
  carousel.addEventListener("focusout", (event) => {
    if (carousel.contains(event.relatedTarget)) return;
    isFocusInside = false;
    startAutoplay();
  });

  stage.addEventListener("pointermove", (event) => {
    if (reduceMotion.matches) return;
    pointerClientX = event.clientX;
    pointerClientY = event.clientY;
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(() => {
      pointerFrame = 0;
      const bounds = stage.getBoundingClientRect();
      const x = ((pointerClientX - bounds.left) / bounds.width - 0.5) * 18;
      const y = ((pointerClientY - bounds.top) / bounds.height - 0.5) * 10;
      stage.style.setProperty("--number-x", `${x}px`);
      stage.style.setProperty("--number-y", `${y}px`);
    });
  });

  stage.addEventListener("pointerleave", () => {
    stage.style.setProperty("--number-x", "0px");
    stage.style.setProperty("--number-y", "0px");
  });

  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse") touchStartX = event.clientX;
  });

  stage.addEventListener("pointerup", (event) => {
    if (touchStartX === null) return;
    const deltaX = event.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(deltaX) < 48) return;
    show(activeIndex + (deltaX < 0 ? 1 : -1), true);
  });

  stage.addEventListener("pointercancel", () => {
    touchStartX = null;
  });

  reduceMotion.addEventListener("change", startAutoplay);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });
  buildDots();
  buildGridDots();
  render(false);
  applyLayout();
})();
