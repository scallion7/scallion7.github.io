document.addEventListener("DOMContentLoaded", () => {
  const scene = document.querySelector(".panorama");
  const art = scene.querySelector(".paper-art");
  const buildings = art.querySelectorAll(".hq");
  const name = art.querySelector(".bank-name");
  const shortName = art.querySelector(".bank-short");
  const timer = scene.querySelector(".timer");
  let current = 0;

  function show(index) {
    buildings[current].classList.remove("active");
    current = (index + buildings.length) % buildings.length;
    const building = buildings[current];
    building.classList.add("active");
    name.textContent = building.dataset.name;
    shortName.textContent = building.dataset.short;
    art.setAttribute("aria-label", building.dataset.name + "总行，切换至下一座");
  }

  // The site's progress ring already honors pause, visibility and reduced motion.
  timer?.addEventListener("animationiteration", () => show(current + 1));
  function step(direction) {
    show(current + direction);
    const clock = timer?.getAnimations?.()[0];
    if (clock) {
      // Seeking to the first cycle would fire another animationiteration.
      const { currentIteration, duration } = clock.effect.getComputedTiming();
      clock.currentTime = currentIteration * duration;
    }
  }
  art.addEventListener("click", () => step(1));
  art.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  });

  show(0);
  art.title = "点击切换总行插画，也可使用左右方向键";
  art.disabled = false;
});
