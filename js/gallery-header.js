// Reserve space for the fixed site header and category row.
(() => {
  const header = document.querySelector(".gallery-header");
  if (!header) return;
  const root = document.documentElement;
  let previousHeight;
  function updateOffset() {
    const height = Math.ceil(header.getBoundingClientRect().height);
    if (!height || height === previousHeight) return;
    previousHeight = height;
    root.style.setProperty("--gallery-header-height", height + "px");
  }
  updateOffset();
  if (window.ResizeObserver) new ResizeObserver(updateOffset).observe(header);
  document.addEventListener("DOMContentLoaded", updateOffset);
  window.addEventListener("resize", updateOffset);
  window.addEventListener("pageshow", updateOffset);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", updateOffset);
})();
