/* ============================================
   Demz Daub — .NET Developer Portfolio
   Vanilla JavaScript
   ============================================ */

(function () {
  "use strict";

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme (system default, manual override) ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const mq = window.matchMedia("(prefers-color-scheme: light)");

  const hasSaved = () => {
    try { const t = localStorage.getItem("theme"); return t === "light" || t === "dark"; }
    catch (e) { return false; }
  };

  const applyTheme = (t) => {
    root.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.setAttribute("aria-label", "Switch to " + (t === "light" ? "dark" : "light") + " theme");
  };
  applyTheme(root.getAttribute("data-theme") || (mq.matches ? "light" : "dark"));

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Follow system changes until the visitor picks a theme manually
  const onSystemChange = (e) => { if (!hasSaved()) applyTheme(e.matches ? "light" : "dark"); };
  if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
  else if (mq.addListener) mq.addListener(onSystemChange);

  /* ---------- Sticky nav background ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  const closeMenu = () => {
    navLinks.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target)) closeMenu();
  });

  /* ---------- Typewriter effect ---------- */
  const typeEl = document.getElementById("typewriter");
  const phrases = [
    "full-stack .NET web apps.",
    "Blazor & ASP.NET Core systems.",
    "media streaming tools.",
    "clean, maintainable code."
  ];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Reserve the tallest heading height so wrapping never shifts the page */
  const titleEl = typeEl ? typeEl.closest(".hero__title") : null;
  const reserveTitleHeight = () => {
    if (!titleEl) return;
    const original = typeEl.textContent;
    titleEl.style.minHeight = "";
    let max = 0;
    phrases.forEach((p) => {
      typeEl.textContent = p;
      max = Math.max(max, titleEl.offsetHeight);
    });
    typeEl.textContent = original;
    titleEl.style.minHeight = max + "px";
  };
  if (titleEl) {
    reserveTitleHeight();
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(reserveTitleHeight, 150);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserveTitleHeight);
  }

  if (typeEl) {
    if (prefersReducedMotion) {
      typeEl.textContent = phrases[0];
    } else {
      let phraseIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const tick = () => {
        const phrase = phrases[phraseIndex];
        typeEl.textContent = phrase.slice(0, charIndex);

        let delay = deleting ? 45 : 85;

        if (!deleting && charIndex === phrase.length) {
          deleting = true;
          delay = 1800;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          delay = 350;
        } else {
          charIndex += deleting ? -1 : 1;
        }

        setTimeout(tick, delay);
      };

      tick();
    }
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Active nav link on scroll ---------- */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navAnchors = Array.from(navLinks.querySelectorAll('a[href^="#"]:not(.btn)'));

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navAnchors.forEach((a) => {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach((s) => sectionObserver.observe(s));
  }

  /* ---------- Project filters ---------- */
  const filterButtons = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll("#projectsGrid .project");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projects.forEach((project) => {
        const tags = (project.dataset.tags || "").split(/\s+/);
        const show = filter === "all" || tags.includes(filter);
        project.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- Contact form validation ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");

  if (form && status) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const setError = (field, hasError) => {
      field.classList.toggle("is-invalid", hasError);
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = form.elements.name;
      const email = form.elements.email;
      const message = form.elements.message;

      const errors = [];

      setError(name, !name.value.trim());
      if (!name.value.trim()) errors.push("Please enter your name.");

      const emailInvalid = !emailPattern.test(email.value.trim());
      setError(email, emailInvalid);
      if (emailInvalid) errors.push("Please enter a valid email address.");

      const messageInvalid = message.value.trim().length < 10;
      setError(message, messageInvalid);
      if (messageInvalid) errors.push("Message should be at least 10 characters.");

      if (errors.length) {
        status.textContent = errors[0];
        status.className = "form-status is-error";
        return;
      }

      // No backend here — simulate a successful send.
      status.textContent = "Thanks! Your message has been sent. I'll reply shortly.";
      status.className = "form-status is-success";
      form.reset();
    });

    form.querySelectorAll("input, textarea").forEach((field) => {
      field.addEventListener("input", () => {
        field.classList.remove("is-invalid");
        if (status.classList.contains("is-error")) {
          status.textContent = "";
          status.className = "form-status";
        }
      });
    });
  }
})();
