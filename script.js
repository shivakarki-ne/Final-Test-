const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

document.addEventListener("DOMContentLoaded", () => {
  // Loading screen
  const loader = $("#loader");
  const hideLoader = () => setTimeout(() => loader?.classList.add("loaded"), 450);
  if (document.readyState === "complete") hideLoader();
  else window.addEventListener("load", hideLoader, { once: true });

  // Navigation and accessible mobile menu
  const nav = $(".navbar");
  const menuBtn = $(".menu-btn");
  const menu = $(".navbar nav");

  const closeMenu = () => {
    menu?.classList.remove("open");
    menuBtn?.setAttribute("aria-expanded", "false");
    menuBtn?.setAttribute("aria-label", "Open menu");
  };

  menuBtn?.addEventListener("click", () => {
    const open = menu?.classList.toggle("open") ?? false;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  $$(".navbar nav a").forEach(link => link.addEventListener("click", closeMenu));

  document.addEventListener("click", event => {
    if (menu?.classList.contains("open") && nav && !nav.contains(event.target)) {
      closeMenu();
    }
  });

  let closeModal = () => {};
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
      closeModal();
    }
  });

  // Navbar and scroll progress
  const progress = $(".scroll-progress .progress");
  const updateScroll = () => {
    nav?.classList.toggle("scrolled", window.scrollY > 30);
    if (progress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
      progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    }
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", updateScroll);
  updateScroll();

  // Reveal-on-scroll
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(element => observer.observe(element));
  } else {
    $$(".reveal").forEach(element => element.classList.add("visible"));
  }

  // Portfolio filters
  $$(".filter").forEach(button => {
    button.setAttribute("aria-pressed", button.classList.contains("active") ? "true" : "false");
    button.addEventListener("click", () => {
      $$(".filter").forEach(item => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
      const filter = button.dataset.filter || "all";
      $$(".work-card").forEach(card => {
        card.classList.toggle("hide", filter !== "all" && card.dataset.category !== filter);
      });
    });
  });

  // Project image lightbox: open from either the project photo or View Project.
 
  // Project image lightbox with browser Back / Forward support.
  const modal = $("#projectModal");
  const modalImage = $("#modalImage");
  const modalTitle = $("#modalTitle");
  const modalType = $("#modalType");
  const modalClose = $(".modal-close", modal);

  let lastFocusedElement = null;
  const HISTORY_KEY = "projectImageModal";

  const showModal = (data, trigger = null) => {
    if (!modal || !modalImage || !modalTitle || !modalType) return;

    if (trigger) lastFocusedElement = trigger;

    modalImage.src = data.src;
    modalImage.alt = data.alt || data.title;
    modalTitle.textContent = data.title;
    modalType.textContent = data.category;

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    modalClose?.focus({ preventScroll: true });
  };

  const hideModal = () => {
    if (!modal?.classList.contains("show")) return;

    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");

    if (modalImage) {
      modalImage.removeAttribute("src");
      modalImage.alt = "";
    }

    lastFocusedElement?.focus({ preventScroll: true });
  };

  // Close popup using browser history when possible.
  closeModal = () => {
    if (!modal?.classList.contains("show")) return;

    if (history.state?.[HISTORY_KEY]) {
      history.back();
    } else {
      hideModal();
    }
  };

  const openProjectImage = (card, trigger) => {
    const image = $(".work-image img", card);
    if (!image || !image.complete || !image.naturalWidth) return;

    const data = {
      src: image.currentSrc || image.src,
      alt: image.alt || "Project preview",
      title: $("h3", card)?.textContent?.trim() || "Project preview",
      category: $(".work-info > p", card)?.textContent?.trim() || "Portfolio project"
    };

    lastFocusedElement = trigger || document.activeElement;

    // If a popup is already open, update its current history entry.
    if (modal?.classList.contains("show")) {
      history.replaceState(
        { ...history.state, [HISTORY_KEY]: data },
        "",
        location.href
      );
      showModal(data);
      return;
    }

    // Create a separate browser history entry for the popup.
    history.pushState(
      { ...history.state, [HISTORY_KEY]: data },
      "",
      location.href
    );

    showModal(data);
  };

  // Browser Back closes the popup; Forward can reopen it.
  window.addEventListener("popstate", event => {
    const modalData = event.state?.[HISTORY_KEY];

    if (modalData) {
      showModal(modalData);
    } else {
      hideModal();
    }
  });

  // Make project images and View Project buttons clickable.
  $$(".work-card").forEach(card => {
    const photo = $(".work-image", card);

    if (photo) {
      photo.classList.add("zoomable-project");
      photo.setAttribute("role", "button");
      photo.setAttribute("tabindex", "0");
      photo.setAttribute(
        "aria-label",
        `View ${$("h3", card)?.textContent?.trim() || "project"} image`
      );

      photo.addEventListener("click", () => {
        openProjectImage(card, photo);
      });

      photo.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openProjectImage(card, photo);
        }
      });
    }

    $(".view-btn", card)?.addEventListener("click", event => {
      openProjectImage(card, event.currentTarget);
    });
  });

  // Close button and outside click.
  modalClose?.addEventListener("click", closeModal);

  modal?.addEventListener("click", event => {
    if (event.target === modal) closeModal();
  });

  // Only activate real YouTube video IDs (11 characters).
  $$(".video-link").forEach(link => {
    const videoId = (link.dataset.video || "").trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      link.href = `https://www.youtube.com/watch?v=${videoId}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.removeAttribute("aria-disabled");
    } else {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.classList.add("unavailable");
      link.addEventListener("click", event => event.preventDefault());
    }
  });

  // Automatic copyright year
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Decorative floating cards only on fine-pointer devices
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("mousemove", event => {
      const x = (event.clientX / window.innerWidth - 0.5) * 8;
      const y = (event.clientY / window.innerHeight - 0.5) * 8;
      $$(".floating-card").forEach((card, index) => {
        card.style.transform = `translate(${x * (index + 1)}px, ${y * (index + 1)}px)`;
      });
    }, { passive: true });
  }
});
