/* ============================================================
   LeaseLynx — Interactions & Motion
   ============================================================ */

(() => {
  "use strict";

  /* ---------- Helpers ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Cursor Glow ---------- */
  const glow = $(".cursor-glow");
  if (glow && !prefersReducedMotion && matchMedia("(pointer: fine)").matches) {
    let mx = 0,
      my = 0,
      gx = 0,
      gy = 0;

    document.addEventListener(
      "mousemove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
      },
      { passive: true }
    );

    const tickGlow = () => {
      gx += (mx - gx) * 0.08;
      gy += (my - gy) * 0.08;
      glow.style.left = `${gx}px`;
      glow.style.top = `${gy}px`;
      requestAnimationFrame(tickGlow);
    };
    requestAnimationFrame(tickGlow);
  }

  /* ---------- Header scroll state ---------- */
  const header = $("#header");
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 60);
  };
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Mobile menu ---------- */
  const menuToggle = $("#menu-toggle");
  const navLinks = $("#nav-links");

  const closeMenu = () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    navLinks?.classList.remove("open");
    document.body.style.overflow = "";
  };

  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    navLinks?.classList.toggle("open", !open);
    document.body.style.overflow = open ? "" : "hidden";
  });

  $$(".nav-link", navLinks || document).forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  /* ---------- Active nav link on scroll ---------- */
  const sections = $$("section[id]");
  const navAnchors = $$(".nav-link");

  const updateActiveNav = () => {
    const y = window.scrollY + 120;
    let current = "";

    sections.forEach((sec) => {
      if (sec.offsetTop <= y) current = sec.id;
    });

    navAnchors.forEach((a) => {
      a.classList.toggle(
        "active",
        a.getAttribute("href") === `#${current}`
      );
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$("[data-reveal]");

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("revealed"));
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("revealed"));
  }

  /* ---------- Hero parallax ---------- */
  const heroImage = $("[data-parallax]");
  if (heroImage && !prefersReducedMotion) {
    let ticking = false;

    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const scrolled = window.scrollY;
          if (scrolled < window.innerHeight * 1.2) {
            heroImage.style.transform = `scale(1.08) translateY(${scrolled * 0.28}px)`;
          }
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ---------- Animated counters ---------- */
  const counters = $$("[data-count]");
  let countersDone = false;

  const animateCounter = (el, target, duration = 1800) => {
    const start = performance.now();
    const isFloat = !Number.isInteger(target);

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = eased * target;
      el.textContent = isFloat ? value.toFixed(1) : Math.round(value);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };

    requestAnimationFrame(step);
  };

  const statsBlock = $(".hero-stats");
  if (statsBlock && "IntersectionObserver" in window) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !countersDone) {
          countersDone = true;
          counters.forEach((el) => {
            const target = parseInt(el.dataset.count, 10);
            if (!prefersReducedMotion) animateCounter(el, target);
            else el.textContent = target;
          });
          statsObserver.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    statsObserver.observe(statsBlock);
  } else {
    counters.forEach((el) => {
      el.textContent = el.dataset.count;
    });
  }

  /* ---------- Property filters ---------- */
  const filterBtns = $$(".filter-btn");
  const propertyCards = $$(".property-card");
  const propertyGrid = $("#property-grid");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      propertyCards.forEach((card, i) => {
        const category = card.dataset.category;
        const match = filter === "all" || category === filter;

        if (match) {
          card.classList.remove("filtered-out");
          card.style.transitionDelay = `${i * 0.04}s`;
          // Force reflow for re-entry animation
          requestAnimationFrame(() => {
            card.style.opacity = "1";
            card.style.transform = "";
            card.style.filter = "";
            card.style.visibility = "visible";
            card.style.position = "";
            card.style.pointerEvents = "";
          });
        } else {
          card.classList.add("filtered-out");
        }
      });

      // Keep grid height stable-ish by not collapsing instantly
      if (propertyGrid) {
        propertyGrid.style.minHeight = `${propertyGrid.offsetHeight}px`;
        setTimeout(() => {
          propertyGrid.style.minHeight = "";
        }, 400);
      }
    });
  });

  /* ---------- Favorite / save hearts ---------- */
  $$(".property-fav").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle("saved");
      btn.setAttribute(
        "aria-label",
        btn.classList.contains("saved") ? "Remove from saved" : "Save residence"
      );

      // Micro bounce
      btn.style.transform = "scale(1.2)";
      setTimeout(() => {
        btn.style.transform = "";
      }, 200);
    });
  });

  /* ---------- Contact form ---------- */
  const form = $("#contact-form");
  const formWrap = $(".contact-form-wrap");
  const formSuccess = $("#form-success");
  const formResetBtn = $("#form-reset-btn");
  const submitBtn = $("#contact-submit");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const clearFieldError = (input) => {
    if (!input) return;
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    const errorEl = document.getElementById(`${input.id}-error`);
    if (errorEl) errorEl.textContent = "";
  };

  const setFieldError = (input, message) => {
    if (!input) return;
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    const errorEl = document.getElementById(`${input.id}-error`);
    if (errorEl) errorEl.textContent = message;
  };

  const resetFormUI = () => {
    form?.reset();
    ["name", "email"].forEach((id) => clearFieldError($(`#${id}`)));
    if (submitBtn) {
      submitBtn.disabled = false;
      const label = submitBtn.querySelector(".btn-label");
      if (label) label.textContent = "Send Inquiry";
      submitBtn.querySelector(".btn-icon")?.removeAttribute("hidden");
    }
    formWrap?.classList.remove("is-success");
    if (formSuccess) {
      formSuccess.hidden = true;
      formSuccess.classList.remove("is-visible");
    }
  };

  const showSuccess = () => {
    formWrap?.classList.add("is-success");
    if (formSuccess) {
      formSuccess.hidden = false;
      formSuccess.classList.add("is-visible");
    }
  };

  // Live-clear errors as user types
  ["name", "email"].forEach((id) => {
    const input = $(`#${id}`);
    input?.addEventListener("input", () => clearFieldError(input));
    input?.addEventListener("blur", () => {
      const value = input.value.trim();
      if (!value) return;
      if (id === "email" && !emailPattern.test(value)) {
        setFieldError(input, "Enter a valid email address");
      }
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameInput = $("#name");
    const emailInput = $("#email");
    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";

    clearFieldError(nameInput);
    clearFieldError(emailInput);

    let valid = true;
    let firstInvalid = null;

    if (!name) {
      setFieldError(nameInput, "Please enter your name");
      valid = false;
      firstInvalid = nameInput;
    }

    if (!email) {
      setFieldError(emailInput, "Please enter your email");
      valid = false;
      firstInvalid = firstInvalid || emailInput;
    } else if (!emailPattern.test(email)) {
      setFieldError(emailInput, "Enter a valid email address");
      valid = false;
      firstInvalid = firstInvalid || emailInput;
    }

    if (!valid) {
      form.classList.remove("is-shaking");
      // Retrigger shake animation
      void form.offsetWidth;
      form.classList.add("is-shaking");
      setTimeout(() => form.classList.remove("is-shaking"), 400);
      firstInvalid?.focus();
      return;
    }

    // Simulate send (static site — no backend)
    if (submitBtn) {
      submitBtn.disabled = true;
      const label = submitBtn.querySelector(".btn-label");
      if (label) label.textContent = "Sending…";
      submitBtn.querySelector(".btn-icon")?.setAttribute("hidden", "");
    }

    setTimeout(() => {
      form.reset();
      clearFieldError(nameInput);
      clearFieldError(emailInput);
      showSuccess();

      if (submitBtn) {
        submitBtn.disabled = false;
        const label = submitBtn.querySelector(".btn-label");
        if (label) label.textContent = "Send Inquiry";
        submitBtn.querySelector(".btn-icon")?.removeAttribute("hidden");
      }
    }, 700);
  });

  formResetBtn?.addEventListener("click", () => {
    resetFormUI();
    $("#name")?.focus();
  });

  /* ---------- Image lazy fade-in ---------- */
  $$("img[loading='lazy']").forEach((img) => {
    if (img.complete) {
      img.style.opacity = "1";
      return;
    }
    img.style.opacity = "0";
    img.style.transition = "opacity 0.6s ease";
    img.addEventListener("load", () => {
      img.style.opacity = "1";
    });
  });

  /* ---------- Magnetic buttons (exclude form controls) ---------- */
  if (!prefersReducedMotion && matchMedia("(pointer: fine)").matches) {
    $$(".btn-primary.btn-lg, .btn-ghost.btn-lg, .hero-cta .btn, .cta-actions .btn").forEach(
      (btn) => {
        // Never magnetize form submit / full-width buttons
        if (btn.closest("form") || btn.classList.contains("btn-full")) return;

        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          btn.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "";
        });
      }
    );
  }

  /* ---------- Page load entrance ---------- */
  window.addEventListener("load", () => {
    document.body.classList.add("loaded");

    // Kick hero reveals slightly after load for polish
    if (!prefersReducedMotion) {
      setTimeout(() => {
        $$(".hero [data-reveal]").forEach((el) => {
          el.classList.add("revealed");
        });
      }, 150);
    }
  });

  // Fallback if already loaded
  if (document.readyState === "complete") {
    document.body.classList.add("loaded");
    $$(".hero [data-reveal]").forEach((el) => el.classList.add("revealed"));
  }
})();
