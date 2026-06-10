const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navLinks = [...document.querySelectorAll(".main-nav a, .mobile-tabbar a")];
const revealItems = [...document.querySelectorAll("[data-reveal]")];
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const galleryItems = [...document.querySelectorAll(".gallery-item")];
const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-image]");
const lightboxTitle = document.querySelector("[data-lightbox-title]");
const lightboxCaption = document.querySelector("[data-lightbox-caption]");
const lightboxClose = document.querySelector("[data-lightbox-close]");
const lightboxPrev = document.querySelector("[data-lightbox-prev]");
const lightboxNext = document.querySelector("[data-lightbox-next]");
const bookingForm = document.querySelector("[data-booking-form]");
const cursorDot = document.querySelector("[data-cursor-dot]");
const cursorRing = document.querySelector("[data-cursor-ring]");

let activeGallery = galleryItems;
let activeIndex = 0;
let cursorX = 0;
let cursorY = 0;
let ringX = 0;
let ringY = 0;

const updateScrollProgress = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
  document.body.style.setProperty("--scroll-progress", progress.toFixed(4));
};

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

setHeaderState();
updateScrollProgress();
window.addEventListener("scroll", () => {
  setHeaderState();
  updateScrollProgress();
}, { passive: true });
window.addEventListener("resize", updateScrollProgress);

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (finePointer && cursorDot && cursorRing) {
  document.body.classList.add("has-custom-cursor");

  const renderCursor = () => {
    ringX += (cursorX - ringX) * 0.18;
    ringY += (cursorY - ringY) * 0.18;
    cursorDot.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
    cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(renderCursor);
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    cursorX = event.clientX;
    cursorY = event.clientY;
    document.body.classList.add("is-cursor-ready");
    document.body.style.setProperty("--cursor-x", `${event.clientX}px`);
    document.body.style.setProperty("--cursor-y", `${event.clientY}px`);
  }, { passive: true });

  document.addEventListener("pointerover", (event) => {
    if (event.target.closest("a, button, input, textarea, select, .gallery-item")) {
      document.body.classList.add("is-cursor-active");
    }
  });

  document.addEventListener("pointerout", (event) => {
    if (event.target.closest("a, button, input, textarea, select, .gallery-item")) {
      document.body.classList.remove("is-cursor-active");
    }
  });

  document.addEventListener("pointerdown", () => document.body.classList.add("is-cursor-pressed"));
  document.addEventListener("pointerup", () => document.body.classList.remove("is-cursor-pressed"));
  document.addEventListener("mouseleave", () => document.body.classList.remove("is-cursor-ready"));

  renderCursor();
}

galleryItems.forEach((item) => {
  item.addEventListener("pointermove", (event) => {
    const rect = item.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    item.style.setProperty("--shine-x", `${x}%`);
    item.style.setProperty("--shine-y", `${y}%`);
  }, { passive: true });
});

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    nav.classList.toggle("is-open", !isOpen);
    header.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("is-menu-open", !isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      header.classList.remove("is-open");
      document.body.classList.remove("is-menu-open");
    });
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-45% 0px -48% 0px" });

  sections.forEach((section) => navObserver.observe(section));
}

const updateGallerySet = () => {
  activeGallery = galleryItems.filter((item) => !item.classList.contains("is-hidden"));
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-selected", String(isActive));
    });

    galleryItems.forEach((item) => {
      const shouldShow = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("is-hidden", !shouldShow);
    });

    updateGallerySet();
  });
});

const openLightbox = (item) => {
  activeIndex = activeGallery.indexOf(item);
  if (activeIndex < 0) activeIndex = 0;
  renderLightbox();

  if (typeof lightbox.showModal === "function") {
    lightbox.showModal();
  } else {
    lightbox.setAttribute("open", "");
  }
};

const renderLightbox = () => {
  const item = activeGallery[activeIndex];
  if (!item) return;

  const img = item.querySelector("img");
  lightboxImage.src = item.dataset.image;
  lightboxImage.alt = img ? img.alt : item.dataset.title;
  lightboxTitle.textContent = item.dataset.title;
  lightboxCaption.textContent = item.dataset.caption;
};

const stepLightbox = (direction) => {
  if (!activeGallery.length) return;
  activeIndex = (activeIndex + direction + activeGallery.length) % activeGallery.length;
  renderLightbox();
};

galleryItems.forEach((item) => {
  item.addEventListener("click", () => openLightbox(item));
});

if (lightbox) {
  lightboxClose.addEventListener("click", () => lightbox.close());
  lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  lightboxNext.addEventListener("click", () => stepLightbox(1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.open) return;
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });
}

if (bookingForm) {
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(bookingForm);
    const name = data.get("name") || "";
    const email = data.get("email") || "";
    const session = data.get("session") || "";
    const date = data.get("date") || "Flexible";
    const message = data.get("message") || "";

    const subject = `Booking request from ${name}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Session type: ${session}`,
      `Event date: ${date}`,
      "",
      message
    ].join("\n");

    window.location.href = `mailto:spectravisuals.media@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

updateGallerySet();
