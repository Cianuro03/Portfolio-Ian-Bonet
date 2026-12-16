/**
 * Galería minimalista
 * Carga fotos desde data/photos.json (generado por el script)
 * o desde el array de respaldo si el JSON no existe.
 */

(function () {
  "use strict";

  // ========== CONFIGURACIÓN ==========
  // Si no usas el script generate.py, edita este array manualmente.
  // Solo pon el nombre del archivo (debe estar en /images/)
  const FALLBACK_PHOTOS = [
    // Ejemplo:
    // "foto-01.jpg",
    // "atardecer.jpg",
    // "calle-tokio.jpg",
  ];

  // ========== ELEMENTOS ==========
  const galleryEl = document.getElementById("gallery");
  const countEl = document.getElementById("photo-count");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const btnClose = lightbox.querySelector(".lightbox-close");
  const btnPrev = lightbox.querySelector(".lightbox-prev");
  const btnNext = lightbox.querySelector(".lightbox-next");
  const yearEl = document.getElementById("year");

  // Controles de zoom
  const zoomInBtn = document.getElementById("zoom-in");
  const zoomOutBtn = document.getElementById("zoom-out");
  const zoomResetBtn = document.getElementById("zoom-reset");
  const zoomLevelLabel = document.getElementById("zoom-level");

  let photos = [];
  let currentIndex = 0;

  // Estado del zoom
  let scale = 1;
  let translateX = 0;
  let translateY = 0;
  let isDragging = false;
  let startX = 0;
  let startY = 0;

  // Año en el footer
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ========== ZOOM ==========
  function applyZoom() {
    if (scale <= 1) {
      translateX = 0;
      translateY = 0;
      lightboxImg.style.transform = "translate(0px, 0px) scale(1)";
      lightboxImg.classList.remove("is-zoomed", "is-dragging");
    } else {
      lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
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
    applyZoom();
  }

  // ========== CARGA DE FOTOS ==========
  async function loadPhotos() {
    try {
      const res = await fetch("data/photos.json", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        // Acepta tanto array de strings como array de objetos {src, alt?}
        photos = data.map((item) =>
          typeof item === "string" ? { src: item, alt: "" } : item
        );
      } else {
        throw new Error("JSON no encontrado");
      }
    } catch (err) {
      // Fallback al array hardcodeado
      photos = FALLBACK_PHOTOS.map((name) => ({
        src: name,
        alt: name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
      }));
    }

    renderGallery();
  }

  // ========== RENDER ==========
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

    photos.forEach((photo, index) => {
      const item = document.createElement("div");
      item.className = "gallery-item";
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
      item.setAttribute("aria-label", `Ver foto ${index + 1}`);

      const img = document.createElement("img");
      // Las rutas vienen solo con el nombre → las prefijamos
      const src =
        photo.src.startsWith("http") || photo.src.startsWith("images/")
          ? photo.src
          : `images/${photo.src}`;
      img.src = src;
      img.alt = photo.alt || `Fotografía ${index + 1}`;
      img.loading = index < 6 ? "eager" : "lazy";
      img.decoding = "async";

      img.addEventListener("load", () => {
        img.classList.add("loaded");
      });

      // Si ya está en caché
      if (img.complete) img.classList.add("loaded");

      item.appendChild(img);

      item.addEventListener("click", () => openLightbox(index));
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(index);
        }
      });

      galleryEl.appendChild(item);
    });
  }

  // ========== LIGHTBOX ==========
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
    const src =
      photo.src.startsWith("http") || photo.src.startsWith("images/")
        ? photo.src
        : `images/${photo.src}`;
    lightboxImg.src = src;
    lightboxImg.alt = photo.alt || `Fotografía ${currentIndex + 1}`;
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

  // ========== EVENTOS LIGHTBOX ==========
  btnClose.addEventListener("click", closeLightbox);
  btnPrev.addEventListener("click", showPrev);
  btnNext.addEventListener("click", showNext);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Botones de zoom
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

  // Doble clic en la imagen para hacer zoom o restablecer
  lightboxImg.addEventListener("dblclick", (e) => {
    e.stopPropagation();
    if (scale > 1) {
      resetZoom();
    } else {
      setZoom(2);
    }
  });

  // Zoom con la rueda del ratón
  lightboxImg.addEventListener(
    "wheel",
    (e) => {
      if (lightbox.hidden) return;
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      setZoom(scale + delta);
    },
    { passive: false }
  );

  // Arrastrar imagen cuando tiene zoom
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
    lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
  });

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    lightboxImg.classList.remove("is-dragging");
  });

  // Atajos de teclado
  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPrev();
    if (e.key === "ArrowRight") showNext();
    if (e.key === "+" || e.key === "=") setZoom(scale + 0.5);
    if (e.key === "-") setZoom(scale - 0.5);
    if (e.key === "0") resetZoom();
  });

  // ========== INICIO ==========
  loadPhotos();
})();