// Written by the Website Editor: request gallery photos in reading order.
(() => {
  const placeholder = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#photo-";

  function loadPhoto(image, source, signal) {
    return new Promise(resolve => {
      let expected = "";
      function done(event) {
        if (expected && event?.type === "load" && image.currentSrc !== expected) return;
        image.removeEventListener("load", done);
        image.removeEventListener("error", done);
        signal?.removeEventListener("abort", done);
        resolve();
      }
      if (signal?.aborted) {
        resolve();
        return;
      }
      image.addEventListener("load", done);
      image.addEventListener("error", done);
      signal?.addEventListener("abort", done);
      if (source) {
        image.loading = "eager";
        image.src = source;
        expected = image.src;
        if (image.complete && image.currentSrc === expected) done();
      } else if (image.complete) {
        done();
      }
    });
  }

  async function loadInOrder(images) {
    for (const image of images) {
      await loadPhoto(image, image.dataset.orderedSrc);
    }
  }

  function prepareStories(artworks) {
    const sources = new Map();
    const stories = artworks.map(artwork => {
      const photos = artwork.images || (artwork.image ? [artwork.image] : []);
      const images = photos.map(source => {
        const key = placeholder + sources.size;
        sources.set(key, source);
        return key;
      });
      return { ...artwork, images, image: images[0] };
    });

    function load(list, prioritize) {
      const pending = [];
      const jobs = new WeakMap();
      let draining;

      async function drain() {
        while (pending.length) {
          const job = pending.shift();
          const { image, source, key, controller } = job;
          if (!image.isConnected || controller.signal.aborted) continue;
          job.started = true;
          if (image.dataset.src === key) delete image.dataset.src;
          await loadPhoto(image, source, controller.signal);
          if (jobs.get(image) === job) jobs.delete(image);
        }
      }

      function enqueue() {
        for (const image of list.querySelectorAll("img")) {
          const src = image.getAttribute("src");
          const key = sources.has(src) ? src : image.dataset.src;
          const source = sources.get(key);
          const previous = jobs.get(image);
          if (!source || (previous?.key === key && !(previous.started && src === key))) continue;
          previous?.controller.abort();
          const job = { image, source, key, controller: new AbortController() };
          jobs.set(image, job);
          image.dataset.orderedSrc = source;
          image.decoding = "async";
          image.removeAttribute("srcset");
          if (prioritize) {
            image.setAttribute("fetchpriority", "high");
            prioritize = false;
          }
          pending.push(job);
        }
        if (!draining && pending.length) draining = drain().finally(() => {
          draining = null;
          if (pending.length) enqueue();
        });
        return draining;
      }

      // Some gallery carousels reuse an image element when the active photo changes.
      new MutationObserver(enqueue).observe(list, {
        subtree: true, childList: true, attributes: true, attributeFilter: ["src", "data-src"]
      });
      return enqueue();
    }

    return { stories, load };
  }

  window.GalleryImageOrder = { prepareStories };
  const pagePhotos = document.querySelectorAll(".home-feature img, .page-photos img[data-ordered-src]");
  loadInOrder(pagePhotos);
})();
