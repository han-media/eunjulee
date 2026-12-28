// Written by the Website Editor: draws the category tabs and the art list
// Editor category colors: {"Featured": "#A46C24", "Landscapes": "#447B51", "Portraits": "#855A91", "Still Life": "#AA5650", "Other": "#277E87"}
var artCategories = ["Featured", "Landscapes", "Portraits", "Still Life", "Other"];

document.addEventListener("DOMContentLoaded", function () {
  if (typeof artStories === "undefined") return;
  var featured = "Featured";
  var chosen = new URLSearchParams(location.search).get("category");
  var used = artCategories.filter(function (c) {
    return c !== featured && artStories.some(function (a) { return a.category === c; });
  });
  if (used.indexOf(chosen) < 0) chosen = featured;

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
  var header = document.querySelector(".gallery-header");
  if (header) {
    header.appendChild(tabs);
  } else {
    var page = document.querySelector(".story-page");
    page.parentNode.insertBefore(tabs, page);
  }
  function showActiveTab() {
    var active = tabs.querySelector('[aria-current="page"]');
    if (!active) return;
    var row = tabs.getBoundingClientRect();
    var link = active.getBoundingClientRect();
    if (link.left < row.left || link.right > row.right) {
      tabs.scrollLeft += (link.left + link.right - row.left - row.right) / 2;
    }
  }
  requestAnimationFrame(showActiveTab);
  window.addEventListener("resize", showActiveTab);

  var shown = artStories.filter(function (a) { return a.category === chosen; });
  if (!shown.length) {
    document.getElementById("story-guide").hidden = true;
    var message = document.createElement("p");
    message.textContent = "No featured artwork yet.";
    document.getElementById("story-list").appendChild(message);
    return;
  }
  var list = document.getElementById("story-list");
  var queue = window.GalleryImageOrder && window.GalleryImageOrder.prepareStories(shown);
  renderStoryList("story-list", "story-guide", queue ? queue.stories : shown, { guideLabel: "Jump to a piece" });
  if (queue) queue.load(list, chosen === featured);
  if (window.GalleryLightbox) {
    window.GalleryLightbox.attachStories(list, shown);
  }
});
