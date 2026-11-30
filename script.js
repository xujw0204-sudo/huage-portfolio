const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxClose = lightbox.querySelector(".lightbox-close");
const lightboxPrev = lightbox.querySelector(".lightbox-prev");
const lightboxNext = lightbox.querySelector(".lightbox-next");
const lightboxCount = lightbox.querySelector(".lightbox-count");
const lightboxNote = lightbox.querySelector(".lightbox-note");
const triggers = [...document.querySelectorAll(".image-trigger:not(.lowres)")];
let activeIndex = 0;
let lastFocus = null;

const showImage = () => {
  const image = triggers[activeIndex].querySelector("img");
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  lightboxCount.textContent = `${activeIndex + 1} / ${triggers.length}`;
  const archive = triggers[activeIndex].classList.contains("archive-shot");
  if (lightboxNote) {
    lightboxNote.hidden = !archive;
  }
};

const openLightbox = (trigger) => {
  activeIndex = triggers.indexOf(trigger);
  if (activeIndex < 0) return;
  lastFocus = trigger;
  showImage();
  lightbox.hidden = false;
  document.body.classList.add("no-scroll");
  lightboxClose.focus();
};

const moveLightbox = (step) => {
  activeIndex = (activeIndex + step + triggers.length) % triggers.length;
  showImage();
};

const closeLightbox = () => {
  if (lightbox.hidden) return;
  lightbox.hidden = true;
  lightboxImage.removeAttribute("src");
  document.body.classList.remove("no-scroll");
  if (lastFocus) lastFocus.focus();
};

triggers.forEach((trigger) => {
  trigger.addEventListener("click", () => openLightbox(trigger));
});

lightboxClose.addEventListener("click", closeLightbox);
lightboxPrev.addEventListener("click", () => moveLightbox(-1));
lightboxNext.addEventListener("click", () => moveLightbox(1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

const lightboxFocusables = [lightboxPrev, lightboxClose, lightboxNext];
lightbox.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const current = lightboxFocusables.indexOf(document.activeElement);
  const next = event.shiftKey
    ? (current <= 0 ? lightboxFocusables.length - 1 : current - 1)
    : (current === lightboxFocusables.length - 1 || current < 0 ? 0 : current + 1);
  event.preventDefault();
  lightboxFocusables[next].focus();
});

document.addEventListener("keydown", (event) => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") moveLightbox(-1);
  if (event.key === "ArrowRight") moveLightbox(1);
});

window.addEventListener("beforeprint", closeLightbox);

const filterButtons = [...document.querySelectorAll(".filters [data-filter]")];
const lines = [...document.querySelectorAll("[data-line]")];

const applyFilter = (name) => {
  lines.forEach((item) => {
    const show = name === "all" || item.dataset.line === name;
    item.hidden = !show;
  });
  filterButtons.forEach((button) => {
    const on = button.dataset.filter === name;
    button.classList.toggle("is-on", on);
    button.setAttribute("aria-pressed", String(on));
  });
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => applyFilter(button.dataset.filter));
});

nav?.querySelectorAll("a[href^='#']").forEach((link) => {
  link.addEventListener("click", () => {
    const id = link.getAttribute("href").slice(1);
    if (id === "huage" || id === "xiaoshang") applyFilter(id);
    if (id === "method" || id === "data") applyFilter("all");
  });
});

const sectionLinks = [...nav.querySelectorAll("a[href^='#']")];
const watched = sectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const markCurrent = (id) => {
  sectionLinks.forEach((link) => {
    const on = link.getAttribute("href") === `#${id}`;
    if (on) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
};

if (watched.length && "IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) markCurrent(visible.target.id);
  }, { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.4] });
  watched.forEach((section) => sectionObserver.observe(section));
}

const reveals = [...document.querySelectorAll(".reveal")];
if (!reduceMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (entry.boundingClientRect.top > 64) entry.target.classList.add("rise");
      entry.target.classList.add("is-in");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  reveals.forEach((item) => revealObserver.observe(item));
}
