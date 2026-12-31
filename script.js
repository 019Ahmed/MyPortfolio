/* ==========================================================================
  Anis Ahmed — Portfolio Interactions
  View Transition Theme Toggle, Scroll Progress, Skill Rings & Filters,
  Tag Cloud Jump, Project Modal, Copy-Email Toast & Contact Mailto Composer
  ========================================================================== */

(function () {
  "use strict";

  var html = document.documentElement;
  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Theme Toggle with Circular View Transition API (inspired by biplobsd.me)
     ------------------------------------------------------------------------ */
  var themeToggle = document.getElementById("themeToggle");
  var themeColorMeta = document.getElementById("themeColorMeta");

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        "content",
        theme === "light" ? "#0d9da4" : "#2a303c"
      );
    }
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(theme === "light"));
    }
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (e) { }
  }

  applyTheme(html.getAttribute("data-theme") === "light" ? "light" : "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", function (event) {
      var current = html.getAttribute("data-theme") === "light" ? "light" : "dark";
      var next = current === "dark" ? "light" : "dark";

      if (
        prefersReducedMotion ||
        typeof document.startViewTransition !== "function"
      ) {
        applyTheme(next);
        return;
      }

      var rect = themeToggle.getBoundingClientRect();
      var x = event.clientX || rect.left + rect.width / 2;
      var y = event.clientY || rect.top + rect.height / 2;
      var endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      var transition = document.startViewTransition(function () {
        applyTheme(next);
      });

      transition.ready.then(function () {
        document.documentElement.animate(
          {
            clipPath: [
              "circle(0px at " + x + "px " + y + "px)",
              "circle(" + endRadius + "px at " + x + "px " + y + "px)",
            ],
          },
          {
            duration: 600,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      });
    });
  }

  /* ------------------------------------------------------------------------
     Animated Mobile Navigation Drawer (Hamburger -> Cross)
     ------------------------------------------------------------------------ */
  var navToggle = document.getElementById("navToggle");
  var mobileDrawer = document.getElementById("mobileDrawer");
  var navBackdrop = document.getElementById("navBackdrop");
  var drawerCloseTimer = null;

  function setMenuOpen(open, instant) {
    if (!navToggle || !mobileDrawer) return;
    clearTimeout(drawerCloseTimer);
    navToggle.setAttribute("aria-expanded", String(open));
    if (navBackdrop) navBackdrop.classList.toggle("show", open);
    html.style.overflow = open ? "hidden" : "";

    if (open) {
      mobileDrawer.hidden = false;
      if (instant || prefersReducedMotion) {
        mobileDrawer.classList.add("is-open");
      } else {
        // Force layout so browser animates from closed -> open cleanly
        void mobileDrawer.offsetHeight;
        requestAnimationFrame(function () {
          mobileDrawer.classList.add("is-open");
        });
      }
    } else {
      mobileDrawer.classList.remove("is-open");
      if (instant || prefersReducedMotion) {
        mobileDrawer.hidden = true;
      } else {
        drawerCloseTimer = setTimeout(function () {
          if (navToggle.getAttribute("aria-expanded") !== "true") {
            mobileDrawer.hidden = true;
          }
        }, 320);
      }
    }
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });
  }
  if (navBackdrop) {
    navBackdrop.addEventListener("click", function () {
      setMenuOpen(false);
    });
  }
  window.addEventListener(
    "resize",
    function () {
      if (window.innerWidth > 900 && mobileDrawer && !mobileDrawer.hidden) {
        setMenuOpen(false, true);
      }
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     Smooth Anchor Scrolling
     ------------------------------------------------------------------------ */
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    var target =
      hash === "#home"
        ? document.getElementById("home")
        : document.querySelector(hash);
    if (!target) return;

    e.preventDefault();
    setMenuOpen(false);

    if (hash === "#home") {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    } else {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }

    if (history.replaceState) {
      history.replaceState(null, "", hash);
    }
  });

  /* ------------------------------------------------------------------------
     Header Scroll State, Progress Line, Back-to-Top & Multi-Page Active Nav
     ------------------------------------------------------------------------ */
  var header = document.getElementById("siteHeader");
  var progressBar = document.getElementById("scrollProgress");
  var backToTop = document.getElementById("backToTop");
  var currentPage = document.body.getAttribute("data-page") || "home";
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".nav-link[data-nav]")
  );

  navLinks.forEach(function (a) {
    var active = a.getAttribute("data-nav") === currentPage;
    a.classList.toggle("active", active);
    if (active) {
      a.setAttribute("aria-current", "page");
    } else {
      a.removeAttribute("aria-current");
    }
  });

  var ticking = false;
  function updateScrollUI() {
    var scrollY = window.scrollY || window.pageYOffset;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle("scrolled", scrollY > 12);
    if (progressBar && docHeight > 0) {
      var ratio = Math.min(1, Math.max(0, scrollY / docHeight));
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (backToTop) backToTop.classList.toggle("show", scrollY > 320);

    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        requestAnimationFrame(updateScrollUI);
        ticking = true;
      }
    },
    { passive: true }
  );
  window.addEventListener("load", updateScrollUI);
  window.addEventListener("resize", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  /* ------------------------------------------------------------------------
     Typewriter Role Subtitle
     ------------------------------------------------------------------------ */
  var typeEl = document.getElementById("typewrite");
  if (typeEl && !prefersReducedMotion) {
    var texts = [];
    try {
      texts = JSON.parse(typeEl.getAttribute("data-texts") || "[]");
    } catch (e) {
      texts = [];
    }

    if (texts.length > 1) {
      var wordIndex = 0;
      var charIndex = texts[0].length;
      var isDeleting = false;

      function stepType() {
        var current = texts[wordIndex];
        charIndex += isDeleting ? -1 : 1;
        typeEl.textContent = current.slice(0, charIndex);

        var delay = isDeleting ? 40 : 75;
        if (!isDeleting && charIndex === current.length) {
          delay = 2100;
          isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % texts.length;
          delay = 340;
        }
        setTimeout(stepType, delay);
      }

      setTimeout(function () {
        isDeleting = true;
        stepType();
      }, 2200);
    }
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal
     ------------------------------------------------------------------------ */
  var reveals = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    reveals.forEach(function (el) {
      if (!el.classList.contains("in")) {
        io.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Skill Filters & Sidebar Tag Cloud Jump
     ------------------------------------------------------------------------ */
  var filterWrap = document.getElementById("skillFilterWrap");
  var filterToggle = document.getElementById("skillFilterToggle");
  var filterLabel = document.getElementById("skillFilterLabel");
  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter-pill[data-filter]")
  );
  var skillTiles = Array.prototype.slice.call(
    document.querySelectorAll(".skill-tile[data-category], .skills-tl-item[data-category]")
  );
  var toolChips = Array.prototype.slice.call(
    document.querySelectorAll(".tool-chip[data-category]")
  );

  function setFilterMenuOpen(open) {
    if (!filterWrap || !filterToggle) return;
    filterWrap.classList.toggle("is-open", open);
    filterToggle.setAttribute("aria-expanded", String(open));
  }

  function setSkillFilter(filter) {
    var activeLabel = "";
    filterButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-filter") === filter;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
      if (active) activeLabel = (btn.textContent || "").replace(/\s+/g, " ").trim();
    });
    if (filterLabel && activeLabel) {
      filterLabel.textContent = activeLabel;
    }

    skillTiles.forEach(function (tile) {
      var match =
        filter === "all" || tile.getAttribute("data-category") === filter;
      tile.classList.toggle("is-filtered-out", !match);
    });

    toolChips.forEach(function (chip) {
      var match = chip.getAttribute("data-category") === filter;
      chip.classList.toggle("is-dimmed", filter !== "all" && !match);
      chip.classList.toggle("is-highlighted", filter !== "all" && match);
    });
  }

  if (filterToggle) {
    filterToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var isOpen = filterWrap && filterWrap.classList.contains("is-open");
      setFilterMenuOpen(!isOpen);
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSkillFilter(btn.getAttribute("data-filter") || "all");
      setFilterMenuOpen(false);
    });
  });

  document.addEventListener("click", function (e) {
    if (
      filterWrap &&
      filterWrap.classList.contains("is-open") &&
      !filterWrap.contains(e.target)
    ) {
      setFilterMenuOpen(false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && filterWrap && filterWrap.classList.contains("is-open")) {
      setFilterMenuOpen(false);
      if (filterToggle) filterToggle.focus();
    }
  });

  document.querySelectorAll("[data-jump-filter]").forEach(function (tagBtn) {
    tagBtn.addEventListener("click", function () {
      var cat = tagBtn.getAttribute("data-jump-filter") || "all";
      var skillsSection = document.getElementById("skills");
      if (skillsSection) {
        setSkillFilter(cat);
        skillsSection.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      } else {
        window.location.href =
          cat === "all"
            ? "skills.html"
            : "skills.html?filter=" + encodeURIComponent(cat);
      }
    });
  });

  // Apply ?filter= query parameter on skills.html
  if (filterButtons.length && typeof URLSearchParams === "function") {
    var params = new URLSearchParams(window.location.search);
    var requestedFilter = params.get("filter");
    if (
      requestedFilter &&
      ["all", "programming", "backend", "web", "data"].indexOf(requestedFilter) !== -1
    ) {
      setSkillFilter(requestedFilter);
    }
  }

  /* ------------------------------------------------------------------------
     Project Case Study Modal
     ------------------------------------------------------------------------ */
  var modal = document.getElementById("projectModal");
  var openModalBtn = document.getElementById("openProjectModal");
  var closeModalBtn = document.getElementById("closeProjectModal");
  var modalDoneBtn = document.getElementById("modalDoneBtn");
  var lastFocused = null;

  function openModal() {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    html.style.overflow = "hidden";
    if (closeModalBtn) closeModalBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    html.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (openModalBtn) openModalBtn.addEventListener("click", openModal);
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) {
        closeModal();
      } else if (mobileDrawer && !mobileDrawer.hidden) {
        setMenuOpen(false);
        if (navToggle) navToggle.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     Copy Email with Toast Feedback
     ------------------------------------------------------------------------ */
  var copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    var resetTimer = null;
    copyBtn.addEventListener("click", function () {
      var value = copyBtn.getAttribute("data-copy") || "";
      if (!value) return;

      function markCopied() {
        copyBtn.classList.add("copied");
        copyBtn.setAttribute("data-tooltip", "Copied!");
        showToast("Email copied to clipboard");
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyBtn.classList.remove("copied");
          copyBtn.setAttribute("data-tooltip", "Copy email");
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(value)
          .then(markCopied)
          .catch(function () {
            fallbackCopy(value, markCopied);
          });
      } else {
        fallbackCopy(value, markCopied);
      }
    });
  }

  function fallbackCopy(text, onDone) {
    var temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      onDone();
    } catch (e) { }
    document.body.removeChild(temp);
  }

  /* ------------------------------------------------------------------------
     Contact Form (Validated Mailto Composer)
     ------------------------------------------------------------------------ */
  var form = document.getElementById("contactForm");
  var statusEl = document.getElementById("formStatus");

  if (form && statusEl) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var name = String(fd.get("name") || "").trim();
      var email = String(fd.get("email") || "").trim();
      var subject =
        String(fd.get("subject") || "").trim() ||
        "Portfolio Inquiry from " + name;
      var message = String(fd.get("message") || "").trim();

      statusEl.className = "form-status";

      if (!name || !email || !message) {
        statusEl.textContent = "Please fill in your name, email, and message.";
        statusEl.classList.add("error");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        statusEl.textContent = "Please enter a valid email address.";
        statusEl.classList.add("error");
        return;
      }

      var body =
        "Hi Anis,\n\n" +
        message +
        "\n\nBest regards,\n" +
        name +
        "\n" +
        email;

      statusEl.textContent =
        "Opening your email app with your message to Anis…";
      statusEl.classList.add("success");
      showToast("Opening email composer…");

      window.location.href =
        "mailto:dmr.anisahmed@gmail.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
    });
  }

  /* ------------------------------------------------------------------------
     Interactive 3D Pop-Out Project Carousel (projects.html)
     ------------------------------------------------------------------------ */
  var carouselStage = document.getElementById("projectCarousel");
  if (carouselStage) {
    var slides = Array.prototype.slice.call(
      carouselStage.querySelectorAll(".showcase-slide")
    );
    var prevBtn = document.getElementById("carouselPrev");
    var nextBtn = document.getElementById("carouselNext");
    var dots = Array.prototype.slice.call(
      document.querySelectorAll(".carousel-dot[data-slide-to]")
    );
    var total = slides.length;
    var activeIndex = 0;
    var track = carouselStage.querySelector(".carousel-track");
    var lastTrackWidth = 0;

    function syncCarouselLayout(force) {
      if (!track || !slides.length) return;
      var trackW = track.clientWidth;
      if (!force && trackW === lastTrackWidth) return;
      lastTrackWidth = trackW;

      var cardW = slides[0].offsetWidth || 500;
      // Match react-spring-3d-carousel offsetRadius=1 exact wing centers using pure GPU translate3d
      var shift = Math.max(0, trackW / 2 - cardW * 0.25);
      track.style.setProperty("--slide-shift", Math.round(shift) + "px");

      var maxCardH = 0;
      slides.forEach(function (slide) {
        var card = slide.querySelector(".showcase-card");
        if (card) {
          maxCardH = Math.max(maxCardH, card.offsetHeight);
        }
      });
      if (maxCardH > 0) {
        track.style.height = maxCardH + "px";
      }
    }

    function getRelativePos(index) {
      var diff = (index - activeIndex + total) % total;
      if (diff === 0) return 0;
      if (diff === 1) return 1;
      return -1;
    }

    function renderCarousel() {
      slides.forEach(function (slide, idx) {
        var pos = getRelativePos(idx);
        slide.setAttribute("data-pos", String(pos));
        slide.setAttribute("aria-hidden", String(pos !== 0));
      });
      dots.forEach(function (dot, idx) {
        var isActive = idx === activeIndex;
        dot.classList.toggle("active", isActive);
        dot.setAttribute("aria-selected", String(isActive));
      });
    }

    function goToSlide(next) {
      activeIndex = (next + total) % total;
      renderCarousel();
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToSlide(activeIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goToSlide(activeIndex + 1);
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var idx = parseInt(dot.getAttribute("data-slide-to") || "0", 10);
        goToSlide(idx);
      });
    });

    slides.forEach(function (slide, idx) {
      slide.addEventListener("click", function (e) {
        if (idx !== activeIndex) {
          e.preventDefault();
          e.stopPropagation();
          goToSlide(idx);
        }
      });
    });

    // Drag / swipe support (ignores vertical & diagonal scrolls so mobile scrolling stays smooth)
    var startX = null;
    var startY = null;
    var activePointerId = null;

    carouselStage.addEventListener(
      "pointerdown",
      function (e) {
        if (e.target.closest("a, button")) return;
        startX = e.clientX;
        startY = e.clientY;
        activePointerId = e.pointerId;
        if (e.pointerType === "mouse") {
          carouselStage.classList.add("is-dragging");
        }
      },
      { passive: true }
    );

    function resetDrag() {
      startX = null;
      startY = null;
      activePointerId = null;
      carouselStage.classList.remove("is-dragging");
    }

    function endDrag(e) {
      if (startX === null || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      var deltaX = e.clientX - startX;
      var deltaY = e.clientY - startY;
      resetDrag();
      // Only switch slides on a clear horizontal swipe, never during vertical page scroll
      if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
        if (deltaX > 0) {
          goToSlide(activeIndex - 1);
        } else {
          goToSlide(activeIndex + 1);
        }
      }
    }

    carouselStage.addEventListener("pointerup", endDrag, { passive: true });
    carouselStage.addEventListener("pointercancel", resetDrag, { passive: true });
    carouselStage.addEventListener("pointerleave", resetDrag, { passive: true });

    // Keyboard Left/Right navigation when carousel has focus
    carouselStage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToSlide(activeIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToSlide(activeIndex + 1);
      }
    });

    // Only recompute layout when track width actually changes (avoids mobile URL-bar jitter!)
    var resizeRaf = null;
    window.addEventListener(
      "resize",
      function () {
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(function () {
          resizeRaf = null;
          syncCarouselLayout(false);
        });
      },
      { passive: true }
    );
    window.addEventListener("load", function () {
      syncCarouselLayout(true);
    });
    renderCarousel();
    syncCarouselLayout(true);
  }

  /* ------------------------------------------------------------------------
     Footer Year
     ------------------------------------------------------------------------ */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
