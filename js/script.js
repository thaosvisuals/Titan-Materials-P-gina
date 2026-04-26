(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const initThemeToggle = () => {
    const toggleButtons = document.querySelectorAll(".theme-toggle");
    if (!toggleButtons.length) return;

    const storageKey = "titan-theme";
    const root = document.body;

    const applyTheme = (theme) => {
      const normalizedTheme = theme === "light" ? "light" : "dark";
      root.setAttribute("data-theme", normalizedTheme);

      toggleButtons.forEach((button) => {
        const isLight = normalizedTheme === "light";
        button.setAttribute("aria-pressed", String(isLight));
        button.textContent = isLight ? "Modo oscuro" : "Modo claro";
      });
    };

    let storedTheme = null;
    try {
      storedTheme = localStorage.getItem(storageKey);
    } catch (error) {
      storedTheme = null;
    }

    applyTheme(storedTheme || "dark");

    toggleButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const currentTheme = root.getAttribute("data-theme") === "light" ? "light" : "dark";
        const nextTheme = currentTheme === "light" ? "dark" : "light";
        applyTheme(nextTheme);

        try {
          localStorage.setItem(storageKey, nextTheme);
        } catch (error) {
          // Ignora errores de almacenamiento cuando localStorage no está disponible.
        }
      });
    });
  };

  const initCatalogCta = () => {
    const catalogCta = document.querySelector(".catalog-cta");
    if (!catalogCta) return;

    const heroSection = document.querySelector(".hero-split");
    let rafPending = false;

    const setCtaVisibility = (isVisible) => {
      catalogCta.classList.toggle("is-visible", isVisible);
      catalogCta.setAttribute("aria-hidden", String(!isVisible));

      if (isVisible) {
        catalogCta.removeAttribute("tabindex");
        return;
      }

      catalogCta.setAttribute("tabindex", "-1");
    };

    const hasScrolledPastHero = () => {
      if (!heroSection) return true;
      const heroBottom = heroSection.offsetTop + heroSection.offsetHeight;
      return window.scrollY >= heroBottom;
    };

    const updateOnScroll = () => {
      setCtaVisibility(hasScrolledPastHero());
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;

      window.requestAnimationFrame(() => {
        updateOnScroll();
        rafPending = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateOnScroll);
    updateOnScroll();
  };

  const initAccordion = () => {
    const triggers = document.querySelectorAll(".accordion-trigger");
    if (!triggers.length) return;

    const openPanel = (item, trigger, panel) => {
      item.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      panel.hidden = false;
      panel.classList.add("is-open");

      if (prefersReducedMotion) {
        panel.style.maxHeight = "none";
        return;
      }

      panel.style.maxHeight = "0px";
      window.requestAnimationFrame(() => {
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      });
    };

    const closePanel = (item, trigger, panel) => {
      item.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      panel.classList.remove("is-open");

      if (prefersReducedMotion) {
        panel.style.maxHeight = "0px";
        panel.hidden = true;
        return;
      }

      panel.style.maxHeight = `${panel.scrollHeight}px`;
      window.requestAnimationFrame(() => {
        panel.style.maxHeight = "0px";
      });
    };

    const syncOpenPanels = () => {
      triggers.forEach((trigger) => {
        if (trigger.getAttribute("aria-expanded") !== "true") return;

        const panelId = trigger.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        panel.hidden = false;
        panel.style.maxHeight = "none";
      });
    };

    triggers.forEach((trigger) => {
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      const item = trigger.closest(".accordion-item");

      if (!panel || !item) return;

      panel.hidden = true;
      panel.style.maxHeight = "0px";
      trigger.setAttribute("aria-expanded", "false");

      trigger.addEventListener("click", () => {
        const isExpanded = trigger.getAttribute("aria-expanded") === "true";
        if (isExpanded) {
          closePanel(item, trigger, panel);
          return;
        }

        openPanel(item, trigger, panel);
      });

      panel.addEventListener("transitionend", (event) => {
        if (event.propertyName !== "max-height") return;

        const isExpanded = trigger.getAttribute("aria-expanded") === "true";
        if (!isExpanded) {
          panel.hidden = true;
          return;
        }

        panel.style.maxHeight = "none";
      });
    });

    window.addEventListener("resize", syncOpenPanels);
  };

  const initCatalogFilters = () => {
    const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
    const categories = Array.from(document.querySelectorAll(".catalog-category[data-category]"));
    if (!filterButtons.length || !categories.length) return;

    categories.forEach((category) => {
      category.inert = false;
      category.setAttribute("aria-hidden", "false");
    });

    const setVisibleSpacing = () => {
      const visibleCategories = categories.filter(
        (category) => !category.classList.contains("is-filter-hidden")
      );

      categories.forEach((category) => {
        category.style.marginTop = "";
      });

      visibleCategories.forEach((category, index) => {
        category.style.marginTop = index === 0 ? "0px" : "1.6rem";
      });
    };

    const collapseCategory = (category) => {
      if (category.classList.contains("is-filter-hidden")) return;
      category.setAttribute("aria-hidden", "true");
      category.inert = true;

      if (prefersReducedMotion) {
        category.classList.add("is-filter-hidden");
        category.style.maxHeight = "0px";
        return;
      }

      category.style.overflow = "hidden";
      category.style.maxHeight = `${category.scrollHeight}px`;

      window.requestAnimationFrame(() => {
        category.classList.add("is-filter-hidden");
        category.style.maxHeight = "0px";
      });
    };

    const expandCategory = (category) => {
      if (!category.classList.contains("is-filter-hidden")) return;
      category.setAttribute("aria-hidden", "false");
      category.inert = false;
      category.classList.remove("is-filter-hidden");

      if (prefersReducedMotion) {
        category.style.maxHeight = "none";
        category.style.overflow = "visible";
        return;
      }

      category.style.overflow = "hidden";
      category.style.maxHeight = "0px";

      window.requestAnimationFrame(() => {
        category.style.maxHeight = `${category.scrollHeight}px`;
      });
    };

    categories.forEach((category) => {
      category.addEventListener("transitionend", (event) => {
        if (event.propertyName !== "max-height") return;
        if (category.classList.contains("is-filter-hidden")) return;

        category.style.maxHeight = "none";
        category.style.overflow = "visible";
      });
    });

    const applyFilter = (filterKey) => {
      categories.forEach((category) => {
        const shouldShow = filterKey === "all" || category.dataset.category === filterKey;

        if (shouldShow) {
          expandCategory(category);
        } else {
          collapseCategory(category);
        }
      });

      setVisibleSpacing();
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter || "all";

        filterButtons.forEach((item) => {
          const isActive = item === button;
          item.classList.toggle("is-active", isActive);
          item.setAttribute("aria-pressed", String(isActive));
        });

        applyFilter(filter);
      });
    });

    setVisibleSpacing();
  };

  const initScrollReveal = () => {
    const targets = document.querySelectorAll(
      ".signature-wrap, .info-hero, .accordion-item, .catalog-page-hero, .catalog-filters-wrap, .catalog-category, .showcase-card, .footer-inner"
    );
    if (!targets.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((target) => {
        target.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    targets.forEach((target) => {
      target.classList.add("reveal-on-scroll");
      observer.observe(target);
    });
  };

  const initScrollProgress = () => {
    const progressBar = document.querySelector(".scroll-progress__bar");
    if (!progressBar) return;

    let rafPending = false;

    const updateProgress = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
      const boundedProgress = Math.min(1, Math.max(0, progress));
      progressBar.style.transform = `scaleX(${boundedProgress})`;
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;

      window.requestAnimationFrame(() => {
        updateProgress();
        rafPending = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  };

  const initIndexEntryAnimations = () => {
    const heroBar = document.querySelector(".hero-title-bar");
    const navEntryLinks = Array.from(document.querySelectorAll(".nav-entry-link"));

    if (!heroBar && !navEntryLinks.length) return;

    const replay = (element) => {
      element.classList.remove("is-animated");
      void element.offsetWidth;
      element.classList.add("is-animated");
    };

    const runAnimations = () => {
      if (prefersReducedMotion) return;
      if (heroBar) replay(heroBar);
      navEntryLinks.forEach((link) => replay(link));
    };

    window.requestAnimationFrame(runAnimations);

    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      runAnimations();
    });
  };

  initThemeToggle();
  initCatalogCta();
  initAccordion();
  initCatalogFilters();
  initScrollReveal();
  initScrollProgress();
  initIndexEntryAnimations();
})();
