// Written by the Website Editor: draws the category tabs and the art list
var artCategories = ["Featured", "Landscapes", "Portraits", "Still Life", "Other"];

document.addEventListener("DOMContentLoaded", function () {
  if (typeof artStories === "undefined") return;
  var featured = "Featured";
  var chosen = new URLSearchParams(location.search).get("category");
  var used = artCategories.filter(function (c) {
    return c !== featured && artStories.some(function (a) { return a.category === c; });
  });
  if (used.indexOf(chosen) < 0) chosen = featured;

  var style = document.createElement("style");
  style.textContent = ".art-tabs{max-width:var(--content-max);margin:0 auto 48px;padding:0 var(--gutter);display:flex;flex-wrap:wrap;gap:24px}" +
    ".art-tabs a{color:var(--color-text-muted);border-bottom:2px solid transparent;padding:6px 0}" +
    ".art-tabs a[aria-current]{color:var(--color-text);border-color:var(--color-accent)}";
  document.head.appendChild(style);
  var tabs = document.createElement("nav");
  tabs.className = "art-tabs";
  tabs.setAttribute("aria-label", "Art categories");
  [featured].concat(used).forEach(function (c) {
    var a = document.createElement("a");
    a.textContent = c;
    a.href = "my-art.html" + (c === featured ? "" : "?category=" + encodeURIComponent(c));
    if (c === chosen) a.setAttribute("aria-current", "page");
    tabs.appendChild(a);
  });
  var page = document.querySelector(".story-page");
  page.parentNode.insertBefore(tabs, page);

  var shown = artStories.filter(function (a) { return a.category === chosen; });
  if (!shown.length) {
    document.getElementById("story-guide").hidden = true;
    var message = document.createElement("p");
    message.textContent = "No featured artwork yet.";
    document.getElementById("story-list").appendChild(message);
    return;
  }
  renderStoryList("story-list", "story-guide", shown, { guideLabel: "Jump to a piece" });
  if (window.GalleryLightbox) {
    window.GalleryLightbox.attachStories(document.getElementById("story-list"), shown);
  }
});
