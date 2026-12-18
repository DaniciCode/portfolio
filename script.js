/* =========================================================
   Ana Baptista – Portfolio interactivity
   ========================================================= */

// Step 6: set to false to hide the debug messages in the browser console
const DEBUG = true;

function log(...messages) {
  if (DEBUG) console.log("[portfolio]", ...messages);
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------------------------------------------------
   Step 3: Toggle the navigation menu (hamburger icon)
   --------------------------------------------------------- */
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.getElementById("nav-menu");

function toggleMenu(forceOpen) {
  const isOpen = typeof forceOpen === "boolean" ? forceOpen : !navMenu.classList.contains("open");
  navMenu.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  log("toggleMenu ->", isOpen ? "open" : "closed");
}

menuToggle.addEventListener("click", () => toggleMenu());

// Close the menu with the Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navMenu.classList.contains("open")) {
    toggleMenu(false);
    menuToggle.focus();
  }
});

/* ---------------------------------------------------------
   Step 3: Smooth scrolling for in-page links
   --------------------------------------------------------- */
function smoothScroll(targetId) {
  const target = document.getElementById(targetId);
  if (!target) {
    console.warn("[portfolio] smoothScroll: section not found ->", targetId);
    return;
  }

  // Leave room for the sticky header
  const headerHeight = document.querySelector(".site-header").offsetHeight;
  const top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

  window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });

  // Move keyboard focus to the section for screen reader users
  target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  history.pushState(null, "", "#" + targetId);
  log("smoothScroll ->", targetId);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href").slice(1);
    if (!targetId) return; // ignore href="#" placeholders
    event.preventDefault();
    smoothScroll(targetId);
    if (navMenu.contains(link)) toggleMenu(false);
  });
});

/* ---------------------------------------------------------
   Step 4: Filter projects by category
   --------------------------------------------------------- */
const filterButtons = document.querySelectorAll(".filter-button");
const projects = document.querySelectorAll(".project");
const filterStatus = document.getElementById("filter-status");

function filterProjects(category) {
  let visibleCount = 0;

  projects.forEach((project) => {
    const matches = category === "all" || project.dataset.category === category;
    project.hidden = !matches;
    if (matches) visibleCount++;
  });

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === category;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  });

  filterStatus.textContent = `Showing ${visibleCount} project${visibleCount === 1 ? "" : "s"}`;
  log("filterProjects ->", category, "| visible:", visibleCount);
  return visibleCount;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => filterProjects(button.dataset.filter));
});

/* ---------------------------------------------------------
   Step 4: Lightbox for project images
   --------------------------------------------------------- */
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = lightbox.querySelector(".lightbox-close");
let lastFocusedElement = null;

function openLightbox(image, caption) {
  lastFocusedElement = document.activeElement;
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = caption;
  lightbox.hidden = false;
  document.body.classList.add("no-scroll");
  lightboxClose.focus();
  log("openLightbox ->", caption);
}

function closeLightbox() {
  if (lightbox.hidden) return;
  lightbox.hidden = true;
  lightboxImage.src = "";
  document.body.classList.remove("no-scroll");
  if (lastFocusedElement) lastFocusedElement.focus();
  log("closeLightbox");
}

document.querySelectorAll(".lightbox-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const image = trigger.querySelector("img");
    const caption = trigger.closest("figure").querySelector("figcaption").textContent;
    openLightbox(image, caption);
  });
});

lightboxClose.addEventListener("click", closeLightbox);

// Close when clicking the dark background around the image
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  // Keep keyboard focus inside the lightbox
  if (event.key === "Tab") {
    event.preventDefault();
    lightboxClose.focus();
  }
});

/* ---------------------------------------------------------
   Step 5: Contact form validation with real-time feedback
   --------------------------------------------------------- */
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validators = {
  name(value) {
    if (value === "") return "Please enter your name.";
    if (value.length < 2) return "Your name must have at least 2 characters.";
    return "";
  },
  email(value) {
    if (value === "") return "Please enter your email address.";
    if (!emailPattern.test(value)) return "Please enter a valid email address, e.g. name@example.com.";
    return "";
  },
  message(value) {
    if (value === "") return "Please write a message.";
    if (value.length < 10) return `Your message is too short (${value.length}/10 characters).`;
    return "";
  },
};

function validateField(field) {
  const errorMessage = validators[field.name](field.value.trim());
  const errorElement = document.getElementById(`${field.name}-error`);

  errorElement.textContent = errorMessage;
  field.setAttribute("aria-invalid", errorMessage !== "");
  field.classList.toggle("valid", errorMessage === "");
  return errorMessage === "";
}

function validateForm() {
  const fields = [...contactForm.querySelectorAll("input, textarea")];
  const results = fields.map(validateField);
  const firstInvalidField = fields[results.indexOf(false)];
  log("validateForm ->", results.every(Boolean) ? "valid" : "invalid", results);
  return firstInvalidField || null;
}

contactForm.querySelectorAll("input, textarea").forEach((field) => {
  // Real-time feedback: check while typing once the user has left the field once
  field.addEventListener("blur", () => {
    field.dataset.touched = "true";
    validateField(field);
  });
  field.addEventListener("input", () => {
    if (field.dataset.touched) validateField(field);
    formStatus.textContent = "";
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const firstInvalidField = validateForm();

  if (firstInvalidField) {
    formStatus.textContent = "Please fix the highlighted fields before sending.";
    formStatus.className = "form-status error";
    firstInvalidField.focus();
    return;
  }

  formStatus.textContent = "Thank you! Your message has been sent.";
  formStatus.className = "form-status success";
  contactForm.reset();
  contactForm.querySelectorAll("input, textarea").forEach((field) => {
    field.removeAttribute("aria-invalid");
    field.classList.remove("valid");
    delete field.dataset.touched;
  });
});

/* ---------------------------------------------------------
   Footer year
   --------------------------------------------------------- */
document.getElementById("year").textContent = new Date().getFullYear();

log("Scripts loaded without errors");
