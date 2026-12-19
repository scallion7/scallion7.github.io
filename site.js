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
    const paper = getComputedStyle(root).getPropertyValue("--paper").trim();
    if (paper) themeMeta.content = paper;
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
    root.classList.add("theme-switching");
    document.startViewTransition(applyTheme).finished.finally(() => {
      root.classList.remove("theme-switching");
    });
  });

  // A pause belongs to this visit. Returning via the back/forward cache is a new visit.
  function setupMotion(scene) {
    const motion = document.createElement("button");
    motion.className = "motion-toggle";
    motion.type = "button";
    motion.innerHTML = `
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="21" cy="21" r="19" opacity=".22"/>
        <circle class="timer" cx="21" cy="21" r="19" pathLength="100" transform="rotate(-90 21 21)"/>
        <path class="pause" d="M18 16v10m6-10v10" stroke-width="2"/>
        <path class="play" d="M18 15l9 6-9 6z" fill="currentColor"/>
      </svg>`;
    scene.append(motion);

    function setPaused(paused) {
      root.dataset.paused = String(paused);
      const label = root.lang === "en"
        ? (paused ? "Play animation" : "Pause animation")
        : (paused ? "播放动画" : "暂停动画");
      motion.setAttribute("aria-label", label);
      motion.title = label;
    }
    setPaused(false);
    motion.addEventListener("click", () => setPaused(root.dataset.paused !== "true"));
    window.addEventListener("pageshow", event => {
      if (event.persisted) setPaused(false);
    });
    const syncVisibility = () => root.toggleAttribute("data-background", document.hidden);
    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    return () => setPaused(root.dataset.paused === "true");
  }

  function setupHome(updateMotion) {
    const art = document.querySelector(".hero-art");
    const glint = art.querySelector(".glint");
    const languages = document.querySelectorAll("[data-lang]");
    const links = document.querySelectorAll("[data-en]");
    for (const link of links) link.dataset.zh = link.textContent;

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
    setLanguage(read("language"));
    for (const button of languages) {
      button.addEventListener("click", () => {
        if (root.lang === button.dataset.lang) return;
        document.querySelector(".bio").classList.add("switched");
        setLanguage(button.dataset.lang);
        save("language", root.lang);
      });
    }

    // Map the pointer to the artwork only. No animation loop runs in JavaScript.
    function illuminate(event) {
      if (reduced.matches || root.dataset.paused === "true") return;
      const rect = art.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      glint.style.transform = "translate(" + x * 100 + "%," + y * 100 + "%)";
      glint.style.opacity = "1";
      art.style.setProperty("--spark-x", (x - .5) * 26 + "%");
      art.style.setProperty("--spark-y", (y - .5) * 24 + "%");
    }
    art.addEventListener("pointerdown", illuminate);
    art.addEventListener("pointermove", illuminate);
    for (const type of ["pointerleave", "pointercancel", "pointerup"]) {
      art.addEventListener(type, event => {
        glint.style.opacity = "0";
        art.style.removeProperty("--spark-x");
        art.style.removeProperty("--spark-y");
        if (type === "pointerup" && event.pointerType === "touch" &&
            !reduced.matches && root.dataset.paused !== "true") {
          glint.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 700, easing: "ease-out" });
        }
      });
    }
  }

  // The glint belongs to the control the pointer is over, even on touch.
  function lightGlass(surface) {
    function follow(event) {
      if (reduced.matches) return;
      const box = surface.getBoundingClientRect();
      surface.style.setProperty("--light-at", (event.clientX - box.left) + "px " + (event.clientY - box.top) + "px");
    }
    surface.addEventListener("pointerdown", follow);
    surface.addEventListener("pointermove", follow);
    surface.addEventListener("pointerleave", () => surface.style.removeProperty("--light-at"));
  }

  document.addEventListener("DOMContentLoaded", () => {
    themeButton.setAttribute("aria-label", "深色模式");
    document.querySelector(".site-tools").append(themeButton);
    const scene = document.querySelector("[data-ambient]");
    if (scene) {
      const updateMotion = setupMotion(scene);
      if (document.body.classList.contains("home")) setupHome(updateMotion);
    }
    document.querySelectorAll(".masthead, .hero-actions a, .motion-toggle").forEach(lightGlass);
    if (document.querySelector(".project-list")) revealProjects();
  });

  function revealProjects() {
    if (reduced.matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.style.setProperty("--delay", 75 * order++ + "ms");
        entry.target.classList.add("arrive");
      }
    });
    for (const project of document.querySelectorAll(".project")) observer.observe(project);
    document.querySelector(".project-list").addEventListener("focusin", event => {
      const project = event.target.closest(".project");
      if (!project) return;
      observer.unobserve(project);
      project.classList.remove("arrive");
    });
  }

  // Only the clicked project's title travels between the list and the case page.
  function shareTitle(transition, otherUrl) {
    if (!transition || !otherUrl || reduced.matches) return;
    const path = new URL(otherUrl).pathname;
    const title = path === "/projects/"
      ? document.querySelector(".case-head h1")
      : [...document.querySelectorAll(".project h2 a")].find(a => a.pathname === path)?.parentElement;
    if (!title) return;
    // Keep the normal entrance from restarting after the transition ends.
    title.closest(".project, h1").classList.add("shared");
    title.classList.add("travel");
    transition.finished.finally(() => title.classList.remove("travel"));
  }
  window.addEventListener("pageswap", e => shareTitle(e.viewTransition, e.activation?.entry?.url));
  window.addEventListener("pagereveal", e => {
    // Keep the incoming navigation clickable while the previous page fades.
    e.viewTransition?.types?.add("arrival");
    shareTitle(e.viewTransition, window.navigation?.activation?.from?.url);
  });
})();
