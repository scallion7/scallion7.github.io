// Binary exact-match example from Appendix A.2, with a fixed 10-point true gap.
(() => {
  const rate = document.querySelector("#noise-rate");
  const display = document.querySelector("#rate-value");
  const gap = document.querySelector("#gap");
  const explanation = document.querySelector("#interpretation");

  function update() {
    const percent = rate.valueAsNumber;
    const observed = 10 * (1 - 2 * percent / 100);
    display.textContent = percent + "%";
    rate.setAttribute("aria-valuetext", display.textContent);
    gap.textContent = (observed > 0 ? "+" : "") + Number(observed.toFixed(1)) + " 分";
    if (percent === 50) {
      explanation.textContent = "两版的期望得分相同。仅凭这份反馈，分不出谁更好。";
    } else if (percent > 50) {
      explanation.textContent = "错误标签占了多数，观测结果反过来偏向了当前版。";
    } else {
      explanation.textContent = percent === 0
        ? "标签全部正确，能看到试用版完整的 10 分优势。"
        : "试用版仍然领先，但误标抵消了它的一部分优势。";
    }
  }

  rate.addEventListener("input", update);
  update();
  rate.closest("figure").hidden = false;
})();
