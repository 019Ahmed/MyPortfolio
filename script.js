/* ==========================================================================
   Anis Ahmed — Portfolio Interactions
   ========================================================================== */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var nav = document.getElementById("siteNav");
  var navToggle = nav ? nav.querySelector(".nav-toggle") : null;
  var navBackdrop = document.getElementById("navBackdrop");
  var html = document.documentElement;

  function setMenuOpen(open) {
    if (!nav || !navToggle) return;
    nav.setAttribute("data-open", String(open));
    navToggle.setAttribute("aria-expanded", String(open));
    if (navBackdrop) navBackdrop.classList.toggle("show", open);
    html.style.overflow = open ? "hidden" : "";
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

  /* ------------------------------------------------------------------------
     Brand Tap Micro-interaction
     ------------------------------------------------------------------------ */
  var brand = document.querySelector(".brand");
  if (brand && !prefersReducedMotion) {
    brand.addEventListener("click", function () {
      brand.classList.remove("brand-animate");
      void brand.offsetWidth;
      brand.classList.add("brand-animate");
    });
  }

  /* ------------------------------------------------------------------------
     Unified Smooth Anchor Scrolling & Mobile Close
     ------------------------------------------------------------------------ */
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    var target = hash === "#home" ? document.getElementById("home") : document.querySelector(hash);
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
     Header Scroll State, Progress Bar, Back-to-Top & Scroll Spy
     ------------------------------------------------------------------------ */
  var header = document.getElementById("siteHeader");
  var progressBar = document.getElementById("scrollProgress");
  var backToTop = document.getElementById("backToTop");
  var sections = Array.prototype.slice.call(
    document.querySelectorAll("main section[id]")
  );
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".nav-list a[href^='#']")
  );

  var ticking = false;
  function updateScrollUI() {
    var scrollY = window.scrollY || window.pageYOffset;
    var docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle("scrolled", scrollY > 16);
    }

    if (progressBar && docHeight > 0) {
      var pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      progressBar.style.width = pct.toFixed(2) + "%";
    }

    if (backToTop) {
      backToTop.classList.toggle("show", scrollY > 360);
    }

    // Active section highlight
    var offset = scrollY + 160;
    var currentId = sections.length ? sections[0].id : "";
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= offset) {
        currentId = sections[i].id;
      }
    }
    // Ensure last section activates at the very bottom
    if (docHeight > 0 && scrollY >= docHeight - 20 && sections.length) {
      currentId = sections[sections.length - 1].id;
    }

    navLinks.forEach(function (a) {
      var href = a.getAttribute("href");
      a.classList.toggle("active", href === "#" + currentId);
    });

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
     Rotating Typewriter Role
     ------------------------------------------------------------------------ */
  var typeEl = document.getElementById("typewrite");
  if (typeEl && !prefersReducedMotion) {
    var texts = [];
    try {
      texts = JSON.parse(typeEl.getAttribute("data-texts") || "[]");
    } catch (err) {
      texts = [];
    }

    if (texts.length > 1) {
      var wordIndex = 0;
      var charIndex = texts[0].length;
      var isDeleting = false;

      function stepType() {
        var current = texts[wordIndex];
        if (isDeleting) {
          charIndex--;
          typeEl.textContent = current.slice(0, charIndex);
        } else {
          charIndex++;
          typeEl.textContent = current.slice(0, charIndex);
        }

        var delay = isDeleting ? 42 : 78;
        if (!isDeleting && charIndex === current.length) {
          delay = 2000;
          isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % texts.length;
          delay = 360;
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
     Scroll Reveal & Radial Skill Ring Animation
     ------------------------------------------------------------------------ */
  var reveals = document.querySelectorAll(".reveal");
  var RING_CIRCUMFERENCE = 2 * Math.PI * 46; // r="46" => ~289.03

  function animateDial(card, instant) {
    if (card.getAttribute("data-animated") === "true") return;
    card.setAttribute("data-animated", "true");

    var percent = parseFloat(card.getAttribute("data-percent") || "0");
    var arc = card.querySelector(".dial-progress");
    var valueEl = card.querySelector(".dial-value");
    var targetOffset = RING_CIRCUMFERENCE * (1 - percent / 100);

    if (arc) {
      arc.style.strokeDasharray = String(RING_CIRCUMFERENCE);
      if (instant) {
        arc.style.strokeDashoffset = String(targetOffset);
      } else {
        requestAnimationFrame(function () {
          arc.style.strokeDashoffset = String(targetOffset);
        });
      }
    }

    if (valueEl) {
      if (instant) {
        valueEl.textContent = String(Math.round(percent));
        return;
      }
      var start = performance.now();
      var duration = 950;
      function tickNumber(now) {
        var t = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        valueEl.textContent = String(Math.round(percent * eased));
        if (t < 1) requestAnimationFrame(tickNumber);
      }
      requestAnimationFrame(tickNumber);
    }
  }

  function animateDialsIn(scope, instant) {
    var cards = scope.querySelectorAll(".skill-dial-card");
    cards.forEach(function (card, idx) {
      if (instant) {
        animateDial(card, true);
      } else {
        setTimeout(function () {
          animateDial(card, false);
        }, idx * 80);
      }
    });
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("in");
      animateDialsIn(el, true);
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            animateDialsIn(entry.target, false);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    reveals.forEach(function (el) {
      if (el.classList.contains("in")) {
        animateDialsIn(el, false);
      } else {
        observer.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Skill Category Filter Tabs
     ------------------------------------------------------------------------ */
  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter-pill[data-filter]")
  );
  var dialCards = Array.prototype.slice.call(
    document.querySelectorAll(".skill-dial-card[data-category]")
  );
  var toolPills = Array.prototype.slice.call(
    document.querySelectorAll(".tool-pill[data-category]")
  );

  if (filterButtons.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter") || "all";

        filterButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });

        dialCards.forEach(function (card) {
          var cat = card.getAttribute("data-category");
          var match = filter === "all" || cat === filter;
          card.classList.toggle("is-filtered-out", !match);
          if (match) animateDial(card, prefersReducedMotion);
        });

        toolPills.forEach(function (pill) {
          var cat = pill.getAttribute("data-category");
          var isAll = filter === "all";
          var match = cat === filter;
          pill.classList.toggle("is-dimmed", !isAll && !match);
          pill.classList.toggle("is-highlighted", !isAll && match);
        });
      });
    });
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

  // Global Escape handler for drawer and modal
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) {
        closeModal();
      } else if (nav && nav.getAttribute("data-open") === "true") {
        setMenuOpen(false);
        if (navToggle) navToggle.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     Copy Email Button
     ------------------------------------------------------------------------ */
  var copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    var resetTimer = null;
    copyBtn.addEventListener("click", function () {
      var value = copyBtn.getAttribute("data-copy") || "";
      if (!value) return;

      function markCopied() {
        copyBtn.textContent = "Copied!";
        copyBtn.classList.add("copied");
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("copied");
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
    } catch (err) {
      // Ignore silently if blocked
    }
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

      var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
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

      var mailtoUrl =
        "mailto:dmr.anisahmed@gmail.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      statusEl.textContent =
        "Opening your email app with your message to Anis…";
      statusEl.classList.add("success");

      window.location.href = mailtoUrl;
    });
  }

  /* ------------------------------------------------------------------------
     Footer Year
     ------------------------------------------------------------------------ */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Subtle Ambient Background Canvas (Warm Soft Orbs)
     ------------------------------------------------------------------------ */
  var canvas = document.getElementById("bg-canvas");
  if (canvas && !prefersReducedMotion && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var width = 0;
    var height = 0;
    var rafId = null;

    var palette = [
      "rgba(254, 127, 45, 0.085)",
      "rgba(255, 160, 88, 0.06)",
      "rgba(74, 47, 42, 0.35)",
      "rgba(254, 127, 45, 0.05)",
    ];

    var orbs = [];

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initOrbs() {
      orbs.length = 0;
      var count = width < 768 ? 4 : 6;
      for (var i = 0; i < count; i++) {
        orbs.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 140 + Math.random() * 180,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          color: palette[i % palette.length],
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < orbs.length; i++) {
        var o = orbs[i];
        o.x += o.vx;
        o.y += o.vy;
        if (o.x < -o.r) o.x = width + o.r;
        if (o.x > width + o.r) o.x = -o.r;
        if (o.y < -o.r) o.y = height + o.r;
        if (o.y > height + o.r) o.y = -o.r;

        var g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        g.addColorStop(0, o.color);
        g.addColorStop(1, "rgba(255, 251, 245, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }

    function startCanvas() {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    }

    function stopCanvas() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resize();
    initOrbs();
    startCanvas();

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopCanvas();
      } else {
        startCanvas();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Subtle Cursor Glow (Desktop Fine Pointer Only)
     ------------------------------------------------------------------------ */
  var glow = document.getElementById("cursorGlow");
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  if (glow && finePointer && !prefersReducedMotion) {
    var gx = 0;
    var gy = 0;
    var tx = 0;
    var ty = 0;
    var glowRaf = null;

    function animateGlow() {
      gx += (tx - gx) * 0.14;
      gy += (ty - gy) * 0.14;
      glow.style.transform = "translate3d(" + gx + "px, " + gy + "px, 0)";
      if (Math.abs(tx - gx) > 0.3 || Math.abs(ty - gy) > 0.3) {
        glowRaf = requestAnimationFrame(animateGlow);
      } else {
        glowRaf = null;
      }
    }

    window.addEventListener(
      "mousemove",
      function (e) {
        tx = e.clientX;
        ty = e.clientY;
        glow.classList.add("visible");
        if (!glowRaf) {
          glowRaf = requestAnimationFrame(animateGlow);
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", function () {
      glow.classList.remove("visible");
      if (glowRaf) {
        cancelAnimationFrame(glowRaf);
        glowRaf = null;
      }
    });
  }
})();
