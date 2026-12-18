/**
 * Galería minimalista — optimizada para carga y scroll fluido
 */

(function () {
  "use strict";

  const FALLBACK_PHOTOS = [];

  const galleryEl = document.getElementById("gallery");
  const countEl = document.getElementById("photo-count");
  const sortSelect = document.getElementById("gallery-sort");
  const lightbox = document.getElementById("lightbox");
  const lightboxContent = document.getElementById("lightbox-content");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const btnClose = lightbox.querySelector(".lightbox-close");
  const btnPrev = lightbox.querySelector(".lightbox-prev");
  const btnNext = lightbox.querySelector(".lightbox-next");
  const yearEl = document.getElementById("year");

  const zoomInBtn = document.getElementById("zoom-in");
  const zoomOutBtn = document.getElementById("zoom-out");
  const zoomResetBtn = document.getElementById("zoom-reset");
  const zoomLevelLabel = document.getElementById("zoom-level");

  let originalPhotos = [];
  let photos = [];
  let currentIndex = 0;

  let scale = 1;
  let translateX = 0;
  let translateY = 0;
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let rafId = null;

  let touchStartX = 0;
  let touchEndX = 0;

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function resolveSrc(rawSrc) {
    return rawSrc.startsWith("http") || rawSrc.startsWith("images/")
      ? rawSrc
      : `images/${rawSrc}`;
  }

  function applyZoom() {
    if (scale <= 1) {
      translateX = 0;
      translateY = 0;
      lightboxImg.style.transform = "translate3d(0px, 0px, 0) scale(1)";
      lightboxImg.classList.remove("is-zoomed", "is-dragging");
    } else {
      lightboxImg.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
      lightboxImg.classList.add("is-zoomed");
    }

    if (zoomLevelLabel) {
      zoomLevelLabel.textContent = `${Math.round(scale * 100)}%`;
    }
  }

  function setZoom(newScale) {
    scale = Math.min(4, Math.max(1, Number(newScale.toFixed(2))));
    applyZoom();
  }

  function resetZoom() {
    scale = 1;
    translateX = 0;
    translateY = 0;
    isDragging = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    applyZoom();
  }

  function getPhotoTimestamp(photo) {
    if (photo.date) {
      const parsed = Date.parse(photo.date);
      if (!Number.isNaN(parsed)) return parsed;
    }
    return null;
  }

  function getSortedPhotos(mode) {
    const list = [...originalPhotos];

    if (mode === "newest" || mode === "oldest") {
      const isNewest = mode === "newest";
      return list.sort((a, b) => {
        const timeA = getPhotoTimestamp(a);
        const timeB = getPhotoTimestamp(b);
        if (timeA !== null && timeB !== null) {
          return isNewest ? timeB - timeA : timeA - timeB;
        }
        if (timeA !== null) return -1;
        if (timeB !== null) return 1;
        return isNewest
          ? b._originalIndex - a._originalIndex
          : a._originalIndex - b._originalIndex;
      });
    }

    if (mode === "name-asc" || mode === "name-desc") {
      const dir = mode === "name-asc" ? 1 : -1;
      return list.sort((a, b) => {
        const labelA = (a.alt || a.src || "").toLowerCase();
        const labelB = (b.alt || b.src || "").toLowerCase();
        return labelA.localeCompare(labelB, "es") * dir;
      });
    }

    return list.sort((a, b) => a._originalIndex - b._originalIndex);
  }

  function applySort(mode) {
    photos = getSortedPhotos(mode);
    renderGallery();
  }

  async function loadPhotos() {
    try {
      const res = await fetch("data/photos.json", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        originalPhotos = data.map((item, idx) => {
          const base = typeof item === "string" ? { src: item, alt: "" } : { ...item };
          return { ...base, _originalIndex: idx };
        });
      } else {
        throw new Error("JSON no encontrado");
      }
    } catch (_) {
      originalPhotos = FALLBACK_PHOTOS.map((name, idx) => ({
        src: name,
        alt: name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
        _originalIndex: idx,
      }));
    }

    applySort(sortSelect ? sortSelect.value : "default");
  }

  function markLoaded(item, img) {
    img.classList.add("loaded");
    item.classList.add("is-loaded");
  }

  function renderGallery() {
    galleryEl.innerHTML = "";

    if (photos.length === 0) {
      galleryEl.innerHTML = `
        <div class="gallery-empty">
          <p>Aún no hay fotografías.</p>
          <p style="margin-top: 1rem; font-size: 0.9em;">
            Coloca tus imágenes en la carpeta <code>images/</code><br>
            y ejecuta <code>python generate.py</code><br>
            o edita el array <code>FALLBACK_PHOTOS</code> en <code>js/gallery.js</code>.
          </p>
        </div>
      `;
      if (countEl) countEl.textContent = "";
      return;
    }

    if (countEl) {
      countEl.textContent = `${photos.length} ${photos.length === 1 ? "foto" : "fotos"}`;
    }

    const fragment = document.createDocumentFragment();

    photos.forEach((photo, index) => {
      const item = document.createElement("div");
      item.className = "gallery-item";
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
      item.setAttribute("aria-label", photo.alt || `Ver foto ${index + 1}`);

      const img = document.createElement("img");
      img.src = resolveSrc(photo.src);
      img.alt = photo.alt || `Fotografía ${index + 1}`;
      img.loading = index < 4 ? "eager" : "lazy";
      img.decoding = "async";

      img.addEventListener("load", () => markLoaded(item, img), { once: true });
      if (img.complete) markLoaded(item, img);

      item.appendChild(img);

      item.addEventListener("click", () => openLightbox(index));
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(index);
        }
      });

      fragment.appendChild(item);
    });

    galleryEl.appendChild(fragment);
  }

  function openLightbox(index) {
    currentIndex = index;
    resetZoom();
    updateLightbox();
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    btnClose.focus();
  }

  function closeLightbox() {
    resetZoom();
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function updateLightbox() {
    const photo = photos[currentIndex];
    lightboxImg.src = resolveSrc(photo.src);
    lightboxImg.alt = photo.alt || `Fotografía ${currentIndex + 1}`;
    if (lightboxCaption) {
      lightboxCaption.textContent = photo.alt || "";
    }
    lightboxCounter.textContent = `${currentIndex + 1} / ${photos.length}`;
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + photos.length) % photos.length;
    resetZoom();
    updateLightbox();
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % photos.length;
    resetZoom();
    updateLightbox();
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => applySort(e.target.value));
  }

  btnClose.addEventListener("click", closeLightbox);
  btnPrev.addEventListener("click", showPrev);
  btnNext.addEventListener("click", showNext);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target === lightboxContent) {
      closeLightbox();
    }
  });

  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setZoom(scale + 0.5);
    });
  }

  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setZoom(scale - 0.5);
    });
  }

  if (zoomResetBtn) {
    zoomResetBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      resetZoom();
    });
  }

  lightboxImg.addEventListener("dblclick", (e) => {
    e.stopPropagation();
    if (scale > 1) resetZoom();
    else setZoom(2);
  });

  lightboxImg.addEventListener(
    "wheel",
    (e) => {
      if (lightbox.hidden) return;
      e.preventDefault();
      e.stopPropagation();
      setZoom(scale + (e.deltaY < 0 ? 0.25 : -0.25));
    },
    { passive: false }
  );

  lightboxImg.addEventListener("mousedown", (e) => {
    if (scale <= 1) return;
    e.preventDefault();
    isDragging = true;
    startX = e.clientX - translateX;
    startY = e.clientY - translateY;
    lightboxImg.classList.add("is-dragging");
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    translateX = e.clientX - startX;
    translateY = e.clientY - startY;
    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        lightboxImg.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
        rafId = null;
      });
    }
  });

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    lightboxImg.classList.remove("is-dragging");
  });

  lightboxImg.addEventListener(
    "touchstart",
    (e) => {
      if (scale > 1 || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchEndX = touchStartX;
    },
    { passive: true }
  );

  lightboxImg.addEventListener(
    "touchmove",
    (e) => {
      if (scale > 1 || e.touches.length !== 1) return;
      touchEndX = e.touches[0].clientX;
    },
    { passive: true }
  );

  lightboxImg.addEventListener(
    "touchend",
    () => {
      if (scale > 1) return;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) showNext();
        else showPrev();
      }
    },
    { passive: true }
  );

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPrev();
    if (e.key === "ArrowRight") showNext();
    if (e.key === "+" || e.key === "=") setZoom(scale + 0.5);
    if (e.key === "-") setZoom(scale - 0.5);
    if (e.key === "0") resetZoom();
  });

  loadPhotos();
})();
