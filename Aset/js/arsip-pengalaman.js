// Pencarian dan filter pada daftar "Lihat pengalaman lengkap".
(() => {
  const searchInput = document.getElementById("archive-search-input");
  const clearBtn = document.getElementById("archive-search-clear");
  const filterBtns = document.querySelectorAll(".archive-filter-chips .project-filter-btn");
  const statusEl = document.getElementById("archive-search-status");
  const emptyState = document.getElementById("archive-empty-state");
  const emptyQueryEl = document.getElementById("archive-empty-query");
  const resetBtn = document.getElementById("archive-reset-btn");
  const archiveEntries = document.querySelectorAll(".experience-entry");
  const archiveGroups = document.querySelectorAll(".experience-group");
  const archiveDetails = document.querySelector(".experience-archive");

  if (!searchInput || !archiveEntries.length) return;

  let currentQuery = "";
  let debounceTimeout = null;
  const totalEntriesCount = archiveEntries.length;

  const performFilter = (query) => {
    currentQuery = (query || "").trim();
    const normalized = currentQuery.toLowerCase();
    const queryTerms = normalized ? normalized.split(/\s+/).filter(Boolean) : [];

    // Update clear button visibility
    if (clearBtn) {
      clearBtn.hidden = !currentQuery;
    }

    // Update active filter button state
    filterBtns.forEach((btn) => {
      const btnKeyword = (btn.getAttribute("data-keyword") || "").toLowerCase();
      if (btnKeyword === "" && !currentQuery) {
        btn.classList.add("is-active");
      } else if (btnKeyword && btnKeyword === normalized) {
        btn.classList.add("is-active");
      } else {
        btn.classList.remove("is-active");
      }
    });

    // Filter archive entries and groups
    let matchingCount = 0;
    archiveEntries.forEach((entry) => {
      if (!queryTerms.length) {
        entry.classList.remove("is-filtered-out");
        matchingCount++;
        return;
      }
      const entryText = entry.textContent.toLowerCase();
      const matches = queryTerms.every((term) => entryText.includes(term));
      if (matches) {
        entry.classList.remove("is-filtered-out");
        matchingCount++;
      } else {
        entry.classList.add("is-filtered-out");
      }
    });

    archiveGroups.forEach((group) => {
      if (!queryTerms.length) {
        group.classList.remove("is-filtered-out");
        return;
      }
      const visibleCount = group.querySelectorAll(".experience-entry:not(.is-filtered-out)").length;
      group.classList.toggle("is-filtered-out", visibleCount === 0);
    });

    // Handle empty state
    if (emptyState) {
      if (matchingCount === 0) {
        emptyState.hidden = false;
        if (emptyQueryEl) emptyQueryEl.textContent = currentQuery;
      } else {
        emptyState.hidden = true;
      }
    }

    // Update live status announcement
    if (statusEl) {
      if (!currentQuery) {
        statusEl.textContent = `Menampilkan semua riwayat (${totalEntriesCount} pengalaman)`;
      } else if (matchingCount > 0) {
        statusEl.textContent = `Menampilkan ${matchingCount} dari ${totalEntriesCount} pengalaman cocok`;
      } else {
        statusEl.textContent = `Tidak ditemukan riwayat untuk "${currentQuery}"`;
      }
    }
  };

  // Initialize status text
  if (statusEl) {
    statusEl.textContent = `Total ${totalEntriesCount} riwayat pengalaman`;
  }

  // Input listener with debounce
  searchInput.addEventListener("input", (e) => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
      performFilter(e.target.value);
    }, 120);
  });

  // Clear button listener
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.focus();
      performFilter("");
    });
  }

  // Quick filter buttons listener
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const keyword = btn.getAttribute("data-keyword") || "";
      searchInput.value = keyword;
      performFilter(keyword);
    });
  });

  // Reset button inside empty state
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.focus();
      performFilter("");
    });
  }

  // Focus search input when user clicks "Buka daftar" / opens details
  if (archiveDetails) {
    archiveDetails.addEventListener("toggle", () => {
      if (archiveDetails.open) {
        window.setTimeout(() => {
          searchInput.focus();
        }, 150);
      }
    });
  }
})();
