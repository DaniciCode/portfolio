// Mobile navigation menu
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.getElementById("nav-menu");

menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

// Close the menu after choosing a section
navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", false);
    menuToggle.setAttribute("aria-label", "Open menu");
  });
});

// Contact form validation
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let firstInvalidField = null;

  contactForm.querySelectorAll("input, textarea").forEach((field) => {
    const isValid = field.checkValidity() && field.value.trim() !== "";
    field.setAttribute("aria-invalid", !isValid);
    if (!isValid && !firstInvalidField) firstInvalidField = field;
  });

  if (firstInvalidField) {
    formStatus.textContent = "Please fill in all fields and enter a valid email address.";
    formStatus.className = "form-status error";
    firstInvalidField.focus();
    return;
  }

  formStatus.textContent = "Thank you! Your message has been sent.";
  formStatus.className = "form-status success";
  contactForm.reset();
});

// Current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();
