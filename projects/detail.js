(() => {
  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.append(progress);
  function showPosition() {
    const length = document.documentElement.scrollHeight - innerHeight;
    const ratio = length > 0 ? Math.max(0, Math.min(1, scrollY / length)) : 0;
    progress.style.transform = "scaleX(" + ratio + ")";
  }
  for (const type of ["scroll", "resize", "load", "pageshow"]) {
    window.addEventListener(type, showPosition, { passive: true });
  }
  showPosition();

  // Keep the original link and its full-size view available on every device.
  const preview = document.querySelector(".case-image > a");
  if (!preview) return;
  // A standalone image cannot participate in a cross-document view transition.
  window.addEventListener("pageswap", event => {
    if (event.activation?.entry?.url === preview.href) event.viewTransition?.skipTransition();
  });
  const image = preview.querySelector("img");
  preview.style.setProperty("--preview", 'url("' + image.src + '")');
  preview.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    const rect = image.getBoundingClientRect();
    preview.style.setProperty("--lens-x", (event.clientX - rect.left) / rect.width * 100 + "%");
    preview.style.setProperty("--lens-y", (event.clientY - rect.top) / rect.height * 100 + "%");
    preview.setAttribute("data-inspecting", "");
  });
  preview.addEventListener("pointerleave", () => preview.removeAttribute("data-inspecting"));
})();
