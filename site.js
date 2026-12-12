// Read preferences before the first paint. A storage-restricted browser stays usable.
(() => {
  const root = document.documentElement;
  const darkMode = matchMedia("(prefers-color-scheme: dark)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  function read(key) {
    try { return localStorage.getItem("scallion7." + key); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem("scallion7." + key, value); } catch { /* session only */ }
  }

  let theme = read("theme");
  const themeButton = document.createElement("button");
  themeButton.type = "button";
  themeButton.className = "theme-toggle";
  themeButton.innerHTML = `
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path class="moon" d="M20.9 13.2a9 9 0 0 1-10.1-10.1 9 9 0 1 0 10.1 10.1Z"/>
      <g class="sun">
        <circle cx="12" cy="12" r="4.2"/>
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19"/>
      </g>
    </svg>`;
  function applyTheme() {
    const dark = theme ? theme === "dark" : darkMode.matches;
    root.dataset.theme = dark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeMeta.content = dark ? "#0e1e17" : "#fafbf6";
  }
  root.classList.add("js");
  applyTheme();
  darkMode.addEventListener("change", applyTheme);

  themeButton.addEventListener("click", () => {
    theme = root.dataset.theme === "dark" ? "light" : "dark";
    save("theme", theme);
    if (reduced.matches || !document.startViewTransition) {
      applyTheme();
      return;
    }
    const rect = themeButton.getBoundingClientRect();
    root.style.setProperty("--origin", (rect.x + rect.width / 2) + "px " + (rect.y + rect.height / 2) + "px");
    document.startViewTransition(applyTheme);
  });

  function setupHome() {
    const motion = document.querySelector(".motion-toggle");
    const art = document.querySelector(".hero-art");
    const glint = art.querySelector(".glint");
    const languages = document.querySelectorAll("[data-lang]");
    const links = document.querySelectorAll("[data-en]");
    for (const link of links) link.dataset.zh = link.textContent;

    const updateMotion = () => {
      const paused = root.dataset.paused === "true";
      const label = root.lang === "en"
        ? (paused ? "Play reflections" : "Pause reflections")
        : (paused ? "播放光影" : "暂停光影");
      motion.setAttribute("aria-label", label);
      motion.title = label;
    };
    function setLanguage(lang) {
      const en = lang === "en";
      root.lang = en ? "en" : "zh-CN";
      for (const button of languages) {
        button.setAttribute("aria-pressed", String(button.dataset.lang === root.lang));
      }
      for (const link of links) link.textContent = en ? link.dataset.en : link.dataset.zh;
      document.querySelector(".main-nav").setAttribute("aria-label", en ? "Navigation" : "主导航");
      document.querySelector(".brand").setAttribute("aria-label", en ? "scallion7 Home" : "scallion7 首页");
      document.querySelector(".skip-link").textContent = en ? "Skip to content" : "跳到主要内容";
      themeButton.setAttribute("aria-label", en ? "Dark mode" : "深色模式");
      updateMotion();
    }
    root.dataset.paused = String(read("paused") === "true");
    setLanguage(read("language"));
    for (const button of languages) {
      button.addEventListener("click", () => {
        if (root.lang === button.dataset.lang) return;
        document.querySelector(".bio").classList.add("switched");
        setLanguage(button.dataset.lang);
        save("language", root.lang);
      });
    }
    motion.addEventListener("click", () => {
      root.dataset.paused = String(root.dataset.paused !== "true");
      save("paused", root.dataset.paused);
      updateMotion();
    });

    // Map the pointer to the artwork only. No animation loop runs in JavaScript.
    function illuminate(event) {
      if (reduced.matches || root.dataset.paused === "true") return;
      const rect = art.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      glint.style.transform = "translate(" + x * 100 + "%," + y * 100 + "%)";
      glint.style.opacity = "1";
    }
    art.addEventListener("pointerdown", illuminate);
    art.addEventListener("pointermove", illuminate);
    for (const type of ["pointerleave", "pointercancel", "pointerup"]) {
      art.addEventListener(type, event => {
        glint.style.opacity = "0";
        if (type === "pointerup" && event.pointerType === "touch" &&
            !reduced.matches && root.dataset.paused !== "true") {
          glint.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 700, easing: "ease-out" });
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    themeButton.setAttribute("aria-label", "深色模式");
    document.querySelector(".site-tools").append(themeButton);
    if (document.body.classList.contains("home")) setupHome();
  });
})();
