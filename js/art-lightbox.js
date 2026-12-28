// Written by the Website Editor: photo previews for Home and My Art.
(() => {
  let dialog;
  let trigger;
  let photos = [];
  let index = 0;

  function makeDialog() {
    const element = document.createElement("dialog");
    element.className = "gallery-lightbox";
    element.setAttribute("aria-label", "Artwork photo preview");
    element.innerHTML = `
      <div class="gallery-lightbox__body">
        <button type="button" data-prev aria-label="Previous photo">←</button>
        <img class="gallery-lightbox__image" alt="">
        <button type="button" data-next aria-label="Next photo">→</button>
        <button type="button" class="gallery-lightbox__close" aria-label="Close photo preview" autofocus>×</button>
      </div>`;
    document.body.appendChild(element);
    element.querySelector("[data-prev]").addEventListener("click", () => show(index - 1));
    element.querySelector("[data-next]").addEventListener("click", () => show(index + 1));
    element.querySelector(".gallery-lightbox__close").addEventListener("click", () => element.close());
    element.addEventListener("click", event => {
      if (event.target !== element) return;
      const { left, right, top, bottom } = element.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
        element.close();
      }
    });
    element.addEventListener("keydown", event => {
      if (photos.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      show(index + (event.key === "ArrowLeft" ? -1 : 1));
    });
    element.addEventListener("close", () => {
      document.documentElement.classList.remove("gallery-lightbox-open");
      if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
    });
    return element;
  }

  function show(position) {
    index = (position + photos.length) % photos.length;
    const { source, artwork } = photos[index];
    const image = dialog.querySelector("img");
    image.src = source;
    image.alt = artwork.alt || artwork.title || "Artwork photo";
  }

  function open(opener, entries, start) {
    if (!entries.length || !("showModal" in document.createElement("dialog"))) return;
    if (!dialog) dialog = makeDialog();
    if (dialog.open) return;
    trigger = opener;
    photos = entries;
    for (const selector of ["[data-prev]", "[data-next]"]) {
      dialog.querySelector(selector).hidden = photos.length < 2;
    }
    show(start);
    dialog.showModal();
    document.documentElement.classList.add("gallery-lightbox-open");
  }

  function paths(artwork) {
    return artwork.images || (artwork.image ? [artwork.image] : []);
  }

  function entries(artwork) {
    return paths(artwork).map(source => ({ source, artwork }));
  }

  function absolute(source) {
    return source ? new URL(source, document.baseURI).href : "";
  }

  function attachStories(list, artworks) {
    const sectionPhotos = artworks.flatMap(entries);
    const bySource = new Map();
    sectionPhotos.forEach(({source, artwork}, position) => {
      const url = absolute(source);
      if (!bySource.has(url)) bySource.set(url, []);
      bySource.get(url).push({ artwork, position });
    });

    function findPhoto(image) {
      for (const source of [image.currentSrc, image.getAttribute("src"), image.dataset.src]) {
        const matches = bySource.get(absolute(source));
        if (!matches) continue;
        const title = image.closest("article")?.querySelector("h2, h3")?.textContent.trim();
        return matches.find(match => title && match.artwork.title === title)
          || matches.find(match => image.alt && [match.artwork.title, match.artwork.alt].includes(image.alt))
          || matches[0];
      }
    }

    for (const image of list.querySelectorAll("img")) {
      const photo = findPhoto(image);
      if (!photo) continue;
      image.classList.add("gallery-zoomable");
      if (!image.closest("button, a[href]")) {
        image.tabIndex = 0;
        image.setAttribute("role", "button");
        image.setAttribute("aria-label", `Enlarge photo of ${photo.artwork.title || "artwork"}`);
      }
    }

    function activate(event) {
      const control = event.target.closest("button, a[href]");
      let image = event.target.closest("img") || control?.querySelector("img");
      if (image && event.type === "click" && event.detail && Number(getComputedStyle(image).opacity) < 0.5) {
        image = document.elementsFromPoint(event.clientX, event.clientY).find(candidate =>
          candidate.matches("img") && list.contains(candidate) && Number(getComputedStyle(candidate).opacity) >= 0.5
        ) || image;
      }
      const photo = image && findPhoto(image);
      if (!photo) return;
      event.preventDefault();
      open(control || image, sectionPhotos, photo.position);
    }
    list.addEventListener("click", activate);
    list.addEventListener("keydown", event => {
      if (event.target.matches("img[role=button]") && ["Enter", " "].includes(event.key)) activate(event);
    });
  }

  window.GalleryLightbox = { attachStories };

  const featured = document.querySelector("[data-lightbox-artworks]");
  if (featured) {
    const artworks = JSON.parse(featured.dataset.lightboxArtworks);
    const slides = artworks.map(entries);
    const allPhotos = slides.flat();
    featured.addEventListener("click", event => {
      const opener = event.target.closest("[data-lightbox-slide]");
      if (!opener) return;
      const start = slides.slice(0, Number(opener.dataset.lightboxSlide)).flat().length;
      open(opener, allPhotos, start);
    });
  }
})();
