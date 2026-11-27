// Tab layanan (Konsultasi, Workshop, Privat) beserta tautan pemilihnya.
(() => {
  const featureSection = document.querySelector("#layanan");
  if (!featureSection) return;

  const tabs = Array.from(featureSection.querySelectorAll('[role="tab"]'));
  const panels = Array.from(featureSection.querySelectorAll('[role="tabpanel"]'));
  const tabList = featureSection.querySelector('[role="tablist"]');
  const serviceLinks = Array.from(document.querySelectorAll("[data-feature-tab]"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const horizontalTabs = window.matchMedia("(max-width: 960px)");

  if (!tabs.length || !panels.length) return;

  const activateTab = (selectedTab, moveFocus = false) => {
    const selectedPanelId = selectedTab.getAttribute("aria-controls");

    tabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((panel) => {
      panel.hidden = panel.id !== selectedPanelId;
    });

    if (moveFocus) selectedTab.focus();
  };

  featureSection.classList.add("is-enhanced");
  activateTab(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]);

  serviceLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const selectedTab = tabs.find((tab) => tab.id === link.dataset.featureTab);
      if (!selectedTab) return;

      activateTab(selectedTab);
      window.setTimeout(() => selectedTab.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 450);
    });
  });

  const updateTabOrientation = () => {
    tabList?.setAttribute("aria-orientation", horizontalTabs.matches ? "horizontal" : "vertical");
  };

  updateTabOrientation();
  horizontalTabs.addEventListener("change", updateTabOrientation);

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = index;
      const orientation = tabList?.getAttribute("aria-orientation") || "horizontal";
      const movesForward = orientation === "horizontal" ? event.key === "ArrowRight" : event.key === "ArrowDown";
      const movesBackward = orientation === "horizontal" ? event.key === "ArrowLeft" : event.key === "ArrowUp";

      if (movesForward) nextIndex = (index + 1) % tabs.length;
      else if (movesBackward) nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;

      event.preventDefault();
      activateTab(tabs[nextIndex], true);
    });
  });

})();
