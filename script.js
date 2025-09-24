// ------------------------
// Utilities
// ------------------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

document.addEventListener("DOMContentLoaded", () => {
  initNavToggle();
  initSmoothScroll();
  initProjectFiltering();   // no-op if data-category not present
  initLightbox();
  initContactFormValidation();
});

// ------------------------
// 1) Mobile Nav Toggle
// ------------------------
function toggleMenu() {
  const toggle = $(".nav-toggle");
  const menu = $("#primary-menu");
  if (!toggle || !menu) return;

  const expanded = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!expanded));
  menu.hidden = expanded; // hide if it was open
}

function initNavToggle() {
  const toggle = $(".nav-toggle");
  const menu = $("#primary-menu");
  if (!toggle || !menu) return;

  // Hide menu by default (when JS is enabled)
  menu.hidden = true;

  toggle.addEventListener("click", toggleMenu);

  // Close menu when a link is clicked (on small screens)
  $$("#primary-menu a").forEach((a) =>
    a.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 768px)").matches) {
        toggle.setAttribute("aria-expanded", "false");
        menu.hidden = true;
      }
    })
  );
}

// ------------------------
// 2) Smooth Scrolling
// ------------------------
function initSmoothScroll() {
  // If you already used CSS scroll-behavior, this enhances link behavior
  $$('#primary-menu a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      const target = id && $(id);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      // Move focus for accessibility
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });
}

// ------------------------
// 3) Project Filtering (optional)
//    Usage: add data-category to each <article class="project" data-category="web,ui">
//    and create buttons with data-filter values, e.g. <button data-filter="web">Web</button>
//    A button with data-filter="all" shows everything.
// ------------------------
function filterProjects(category = "all") {
  const cards = $$("#projects .project");
  if (!cards.length) return;

  const cat = category.toLowerCase();
  cards.forEach((card) => {
    const list = (card.dataset.category || "").toLowerCase();
    const match =
      cat === "all" || list.split(",").map((s) => s.trim()).includes(cat);
    card.style.display = match ? "" : "none";
  });
}

function initProjectFiltering() {
  const buttons = $$('[data-filter]');
  if (!buttons.length) return; // silently skip if no controls

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.filter || "all";
      filterProjects(value);

      // set active state (optional)
      buttons.forEach((b) => b.removeAttribute("aria-current"));
      btn.setAttribute("aria-current", "true");
    });
  });
}

// ------------------------
// 4) Lightbox / Modal for project images
// ------------------------
function initLightbox() {
  const imgs = $$("#projects img");
  if (!imgs.length) return;

  // Inject minimal styles for modal
  injectLightboxStyles();

  // Create modal elements once
  const overlay = document.createElement("div");
  overlay.className = "lb-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Image preview");
  overlay.innerHTML = `
    <button class="lb-close" aria-label="Close preview">×</button>
    <img class="lb-image" alt="">
    <p class="lb-caption"></p>
  `;
  document.body.appendChild(overlay);

  const imgEl = $(".lb-image", overlay);
  const captionEl = $(".lb-caption", overlay);
  const closeBtn = $(".lb-close", overlay);

  function open(src, alt, caption) {
    imgEl.src = src;
    imgEl.alt = alt || "";
    captionEl.textContent = caption || alt || "";
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }
  function close() {
    overlay.hidden = true;
    document.body.style.overflow = "";
  }

  // Wire events
  imgs.forEach((img) => {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", () => {
      const fig = img.closest("figure");
      const caption = fig ? $("figcaption", fig)?.textContent : "";
      open(img.src, img.alt, caption);
    });
  });

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay && !overlay.hidden) close();
  });

  // start hidden
  overlay.hidden = true;
}

function injectLightboxStyles() {
  if ($("#lightbox-styles")) return;
  const style = document.createElement("style");
  style.id = "lightbox-styles";
  style.textContent = `
    .lb-overlay {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.7);
      display: grid; place-items: center;
      padding: 2rem;
      z-index: 1000;
    }
    .lb-overlay[hidden] { display: none !important; }
    .lb-image {
      max-width: 90vw; max-height: 70vh; border-radius: .75rem;
      box-shadow: 0 20px 60px rgba(0,0,0,.4);
      background: #fff;
    }
    .lb-caption {
      color: #e2e8f0; text-align: center; margin-top: .75rem;
      max-width: 80ch;
    }
    .lb-close {
      position: absolute; top: 1rem; right: 1rem;
      border: none; background: #ffffff; color: #0f172a;
      font-size: 1.5rem; line-height: 1;
      padding: .25rem .6rem; border-radius: .5rem; cursor: pointer;
    }
    .lb-close:focus-visible { outline: 3px solid #0ea5e9; outline-offset: 2px; }
  `;
  document.head.appendChild(style);
}

// ------------------------
// 5) Contact Form Validation (+ realtime)
// ------------------------
function initContactFormValidation() {
  const form = $("#contact form");
  if (!form) return;

  const name = $("#name", form);
  const email = $("#email", form);
  const message = $("#message", form);

  // helper to show error text after input
  function setFieldError(input, msg = "") {
    let err = input.nextElementSibling;
    if (!err || !err.classList?.contains("field-error")) {
      err = document.createElement("small");
      err.className = "field-error";
      err.style.color = "#b91c1c"; // red-700
      err.style.display = "block";
      err.style.marginTop = ".25rem";
      input.insertAdjacentElement("afterend", err);
    }
    err.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function validateName() {
    const ok = name.value.trim().length >= 2;
    setFieldError(name, ok ? "" : "Please enter your name (min 2 characters).");
    return ok;
  }
  function validateEmail() {
    const val = email.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    setFieldError(email, ok ? "" : "Please enter a valid email address.");
    return ok;
  }
  function validateMessage() {
    const ok = message.value.trim().length >= 10;
    setFieldError(message, ok ? "" : "Message should be at least 10 characters.");
    return ok;
  }

  // realtime feedback
  name.addEventListener("input", validateName);
  email.addEventListener("input", validateEmail);
  message.addEventListener("input", validateMessage);

  form.addEventListener("submit", (e) => {
    const ok = [validateName(), validateEmail(), validateMessage()].every(Boolean);
    if (!ok) {
      e.preventDefault();
      // Move focus to the first invalid field
      const firstInvalid = $("[aria-invalid='true']", form);
      firstInvalid?.focus();
    } else {
      // Optional: show a friendly message. Keep default form submit intact if action is set.
      e.preventDefault();
      form.reset();
      alert("Thanks! Your message was validated locally.");
    }
  });
}
