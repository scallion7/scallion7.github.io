// The archive stays readable with just the native <details> controls.
(() => {
  const list = document.querySelector(".essay-list");
  const entries = list.querySelectorAll("details");
  const toggle = document.querySelector(".toggle-list");

  function sync() {
    toggle.textContent = list.querySelector("details[open]") ? "全部收起" : "全部展开";
  }

  function showLinkedEssay() {
    // On a fresh load the browser can apply :target after deferred scripts run.
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !list.contains(target) || !target.matches("details")) return;
    target.open = true;
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }

  for (const entry of entries) {
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "收起 ↑";
    close.addEventListener("click", () => {
      entry.open = false;
      entry.querySelector("summary").focus({ preventScroll: true });
      entry.scrollIntoView({ block: "start" });
    });
    entry.querySelector(".essay-links").append(close);
    entry.addEventListener("toggle", () => {
      if (!entry.open && location.hash === "#" + entry.id) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
      sync();
    });
  }
  toggle.addEventListener("click", () => {
    const expand = !list.querySelector("details[open]");
    for (const entry of entries) entry.open = expand;
    if (!expand) list.scrollIntoView({ block: "start" });
  });
  toggle.hidden = false;
  window.addEventListener("hashchange", showLinkedEssay);
  showLinkedEssay();
  sync();
})();
