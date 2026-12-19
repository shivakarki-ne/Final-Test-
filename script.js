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

  // Multi-image project gallery with browser Back / Forward support.
  const modal = $("#projectModal");
  const modalImage = $("#modalImage");
  const modalTitle = $("#modalTitle");
  const modalType = $("#modalType");
  const modalClose = $(".modal-close", modal);
  const previousButton = $(".gallery-prev", modal);
  const nextButton = $(".gallery-next", modal);
  const galleryCounter = $("#galleryCounter");
  const thumbnails = $("#galleryThumbnails");

  // Each project has its own image collection. Keep image paths relative to the site root.
  const projectImages = {
    "Creative Poster": [
      { src: "assets/Projects/1.png", alt: "Mango ice cream promotional poster" },
      { src: "assets/Projects/2.jpg", alt: "Burger promotional poster" },
      { src: "assets/Projects/3.jpg", alt: "Fast food menu promotional poster" },
      { src: "assets/Projects/4.jpg", alt: "Coffee promotional poster" },
      { src: "assets/Projects/5.png", alt: "Blueberry ice cream poster" }
    ],
    "Social Content Set": [
      { src: "assets/Projects/7.jpg", alt: "S-Eternal College admission social media design" }
      { src: "assets/Projects/6.png", alt: "Education Sector media design" }
    ],
    "Image Manipulation": [
      { src: "assets/Projects/8.jpg", alt: "Red car photo manipulation poster" }
    ],
    "Professional Document": [
      { src: "assets/Projects/16.png", alt: "Professional documentation project cover" }
    ],
    "Data & Spreadsheet": [
      { src: "assets/Projects/15.png", alt: "1-3-7-15-30 Excel memory revision tracker" }
    ],
    "Video Thumbnail": [
      { src: "assets/Projects/9.png", alt: "YouTube thumbnail about the shooting" },
      { src: "assets/Projects/10.png", alt: "YouTube thumbnail about medical fees" },
      { src: "assets/Projects/11.jpg", alt: "YouTube thumbnail about a cable car controversy" },
      { src: "assets/Projects/12.jpg", alt: "YouTube thumbnail about Kulman Kanda" }
    ],
    "News Design": [
      { src: "assets/Projects/13.jpg", alt: "Breaking news graphic about power outages" },
      { src: "assets/Projects/14.jpg", alt: "Breaking news graphic about fuel prices" }
    ]
  };

  let lastFocusedElement = null;
  let activeGallery = null;
  let activeIndex = 0;
  const HISTORY_KEY = "projectImageModal";

  const renderGallery = (data, trigger = null) => {
    if (!modal || !modalImage || !modalTitle || !modalType || !data?.images?.length) return;
    if (trigger) lastFocusedElement = trigger;

    activeGallery = data;
    activeIndex = Math.max(0, Math.min(data.index || 0, data.images.length - 1));
    const current = data.images[activeIndex];

    modalImage.src = current.src;
    modalImage.alt = current.alt || data.title;
    modalTitle.textContent = data.title;
    modalType.textContent = data.category;
    if (galleryCounter) galleryCounter.textContent = `${activeIndex + 1} / ${data.images.length}`;

    const hasMultiple = data.images.length > 1;
    previousButton?.classList.toggle("is-hidden", !hasMultiple);
    nextButton?.classList.toggle("is-hidden", !hasMultiple);

    if (thumbnails) {
      thumbnails.replaceChildren();
      data.images.forEach((item, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "gallery-thumb" + (index === activeIndex ? " active" : "");
        button.setAttribute("aria-label", `Show image ${index + 1}`);
        button.setAttribute("aria-pressed", String(index === activeIndex));
        const image = document.createElement("img");
        image.src = item.src;
        image.alt = "";
        image.loading = "lazy";
        button.append(image);
        button.addEventListener("click", () => changeGalleryImage(index));
        thumbnails.append(button);
      });
      const activeThumb = $(".gallery-thumb.active", thumbnails);
      activeThumb?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
  };

  const saveGalleryHistory = () => {
    if (!activeGallery || !history.state?.[HISTORY_KEY]) return;
    history.replaceState(
      { ...history.state, [HISTORY_KEY]: { ...activeGallery, index: activeIndex } },
      "",
      location.href
    );
  };

  const changeGalleryImage = (nextIndex) => {
    if (!activeGallery?.images?.length) return;
    activeIndex = (nextIndex + activeGallery.images.length) % activeGallery.images.length;
    renderGallery({ ...activeGallery, index: activeIndex });
    saveGalleryHistory();
  };

  const hideModal = () => {
    if (!modal?.classList.contains("show")) return;
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    if (modalImage) {
      modalImage.removeAttribute("src");
      modalImage.alt = "";
    }
    activeGallery = null;
    lastFocusedElement?.focus({ preventScroll: true });
  };

  closeModal = () => {
    if (!modal?.classList.contains("show")) return;
    if (history.state?.[HISTORY_KEY]) history.back();
    else hideModal();
  };

  const openProjectGallery = (card, trigger) => {
    const title = $("h3", card)?.textContent?.trim() || "Project preview";
    const image = $(".work-image img", card);
    const images = projectImages[title] || (image?.getAttribute("src")
      ? [{ src: image.getAttribute("src"), alt: image.alt || title }]
      : []);
    if (!images.length) return;

    const data = {
      images,
      index: 0,
      title,
      category: $(".work-info > p", card)?.textContent?.trim() || "Portfolio project"
    };
    lastFocusedElement = trigger || document.activeElement;

    if (modal?.classList.contains("show")) {
      history.replaceState({ ...history.state, [HISTORY_KEY]: data }, "", location.href);
      renderGallery(data);
      return;
    }

    history.pushState({ ...history.state, [HISTORY_KEY]: data }, "", location.href);
    renderGallery(data);
    modalClose?.focus({ preventScroll: true });
  };

  previousButton?.addEventListener("click", () => changeGalleryImage(activeIndex - 1));
  nextButton?.addEventListener("click", () => changeGalleryImage(activeIndex + 1));

  // Browser Back closes the gallery; Forward restores the selected project and image.
  window.addEventListener("popstate", event => {
    const data = event.state?.[HISTORY_KEY];
    if (data) renderGallery(data);
    else hideModal();
  });

  // Keyboard navigation while the gallery is open.
  document.addEventListener("keydown", event => {
    if (!modal?.classList.contains("show")) return;
    if (event.key === "ArrowLeft" && activeGallery?.images?.length > 1) {
      event.preventDefault();
      changeGalleryImage(activeIndex - 1);
    } else if (event.key === "ArrowRight" && activeGallery?.images?.length > 1) {
      event.preventDefault();
      changeGalleryImage(activeIndex + 1);
    }
  });

  // Make project images and View Project buttons open their own gallery.
  $$(".work-card").forEach(card => {
    const photo = $(".work-image", card);
    if (photo) {
      photo.classList.add("zoomable-project");
      photo.setAttribute("role", "button");
      photo.setAttribute("tabindex", "0");
      photo.setAttribute("aria-label", `View ${$("h3", card)?.textContent?.trim() || "project"} gallery`);
      photo.addEventListener("click", () => openProjectGallery(card, photo));
      photo.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openProjectGallery(card, photo);
        }
      });
    }
    $(".view-btn", card)?.addEventListener("click", event => {
      openProjectGallery(card, event.currentTarget);
    });
  });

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
