// Without dialog support every photo remains a normal link to the full-size file.
(() => {
  const viewer = document.createElement("dialog");
  if (!viewer.showModal) return;
  // Set the grid before first layout so hidden previews never enter the viewport.
  document.documentElement.classList.add("has-gallery");
  viewer.className = "viewer";
  viewer.setAttribute("aria-labelledby", "viewer-title");
  viewer.innerHTML = `
    <header>
      <span id="viewer-title"></span>
      <span class="viewer-index" aria-live="polite"></span>
      <a class="viewer-source" target="_blank" rel="noopener">大图 ↗</a>
      <button class="viewer-close" aria-label="关闭图集" autofocus>×</button>
    </header>
    <div class="viewer-stage">
      <button class="viewer-zoom" aria-label="放大图片" aria-pressed="false"></button>
    </div>
    <div class="viewer-nav">
      <button class="viewer-prev" aria-label="上一张"></button>
      <div class="viewer-strip"></div>
      <button class="viewer-next" aria-label="下一张"></button>
    </div>`;

  const stage = viewer.querySelector(".viewer-stage");
  const zoom = viewer.querySelector(".viewer-zoom");
  const strip = viewer.querySelector(".viewer-strip");
  const nav = viewer.querySelector(".viewer-nav");
  const source = viewer.querySelector(".viewer-source");
  const counter = viewer.querySelector(".viewer-index");
  let photos = [];
  let index = 0;

  function magnify(on) {
    zoom.setAttribute("aria-pressed", String(on));
    zoom.setAttribute("aria-label", on ? "缩小图片" : "放大图片");
    stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
  }

  function show(i) {
    index = (i + photos.length) % photos.length;
    const link = photos[index];
    const preview = link.querySelector("img");
    // Keep the preview visible on slow connections, even while paging quickly.
    const current = preview.cloneNode();
    current.loading = "eager";
    current.draggable = false;
    zoom.style.setProperty("--ratio", preview.getAttribute("width") / preview.getAttribute("height"));
    zoom.setAttribute("aria-description", preview.alt);
    zoom.replaceChildren(current);
    const image = new Image();
    image.alt = preview.alt;
    image.draggable = false;
    image.onload = () => current.replaceWith(image);
    image.onerror = () => {
      if (zoom.contains(current)) counter.textContent += " · 预览";
    };
    image.src = link.href;
    source.href = link.href;
    counter.textContent = (index + 1) + " / " + photos.length;
    magnify(false);
    if (nav.hidden) return;
    strip.querySelector("[aria-current]")?.removeAttribute("aria-current");
    const active = strip.children[index];
    active.setAttribute("aria-current", "true");
    strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.clientWidth) / 2;
  }

  function open(album, link) {
    photos = [...album.querySelectorAll("a")];
    strip.replaceChildren();
    viewer.querySelector("#viewer-title").textContent =
      album.closest("details").querySelector(".essay-title").textContent;
    nav.hidden = photos.length === 1;
    if (!nav.hidden) {
      photos.forEach((photo, i) => {
        const button = document.createElement("button");
        const thumb = photo.querySelector("img").cloneNode();
        button.setAttribute("aria-label", "第 " + (i + 1) + " 张，" + thumb.alt);
        thumb.alt = "";
        button.append(thumb);
        button.addEventListener("click", () => show(i));
        strip.append(button);
      });
    }
    viewer.showModal();
    show(photos.indexOf(link));
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.body.append(viewer);
    for (const album of document.querySelectorAll(".album")) {
      for (const link of album.querySelectorAll("a")) link.setAttribute("aria-haspopup", "dialog");
      album.addEventListener("click", event => {
        const link = event.target.closest("a");
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(album, link);
      });
    }
  });

  viewer.querySelector(".viewer-close").onclick = () => viewer.close();
  viewer.querySelector(".viewer-prev").onclick = () => show(index - 1);
  viewer.querySelector(".viewer-next").onclick = () => show(index + 1);
  viewer.addEventListener("close", () => {
    if (viewer.open) return;
    strip.replaceChildren();
    zoom.replaceChildren();
    photos = [];
  });
  const enlarged = () => zoom.getAttribute("aria-pressed") === "true";
  zoom.onclick = () => magnify(!enlarged());
  viewer.addEventListener("keydown", event => {
    if (enlarged() || nav.hidden || event.altKey || event.metaKey || event.ctrlKey) return;
    const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: photos.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    show(keys[event.key]);
  });

  // Keep pinch zoom and panning available when reading tall images.
  let start;
  stage.addEventListener("touchstart", event => {
    start = !enlarged() && !nav.hidden && event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener("touchcancel", () => { start = null; });
  stage.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (event.cancelable) event.preventDefault();
    show(index + (dx < 0 ? 1 : -1));
  });
})();
