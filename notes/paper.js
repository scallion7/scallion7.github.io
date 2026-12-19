// Replaying the CSS cycle works with a tap, Enter or Space.
(() => {
  const button = document.querySelector(".paper-art");
  const art = button.querySelector("svg");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function sync() {
    button.disabled = reduced.matches || document.documentElement.dataset.paused === "true"
      || !art.getAnimations?.({ subtree: true }).length;
    button.title = button.disabled ? "" : button.getAttribute("aria-label");
  }
  button.addEventListener("click", () => {
    for (const animation of art.getAnimations({ subtree: true })) animation.currentTime = 0;
  });
  new MutationObserver(sync).observe(document.documentElement, { attributeFilter: ["data-paused"] });
  reduced.addEventListener("change", sync);
  sync();
})();
