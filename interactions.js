// Each drawing works in its own SVG coordinates, including the cropped lake on phones.
(() => {
  const art = document.querySelector("svg[data-gesture]");
  const hint = document.querySelector(".gesture-hint");
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
  const scene = { wave: strings, lake, orbit: planets }[art.dataset.gesture]();
  let active = false, drag = null;
  let frame = 0, previous = 0;

  // Idle scenes run entirely in CSS. Only a gesture or its follow-through requests frames.
  function wake() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    const dt = clamp(now - previous, 1, 34);
    previous = now;
    if (scene.step(dt)) wake();
  }

  function release() {
    if (!drag) return;
    if (art.hasPointerCapture(drag.id)) art.releasePointerCapture(drag.id);
    drag = null;
    art.removeAttribute("data-dragging");
  }
  function sync() {
    active = !reduced.matches && root.dataset.paused !== "true" && !document.hidden;
    hint.hidden = !active;
    if (active) {
      art.removeAttribute("aria-hidden");
      art.setAttribute("role", "button");
      art.setAttribute("tabindex", "0");
      art.setAttribute("aria-label", scene.label);
      art.setAttribute("aria-keyshortcuts", "Enter Space ArrowLeft ArrowRight");
      wake();
    } else {
      release();
      cancelAnimationFrame(frame);
      frame = 0;
      art.setAttribute("aria-hidden", "true");
      for (const attr of ["tabindex", "role", "aria-label", "aria-keyshortcuts"]) art.removeAttribute(attr);
      scene.leave();
      if (reduced.matches) scene.reset();
    }
  }

  function point(event) {
    const position = new DOMPoint(event.clientX, event.clientY);
    return position.matrixTransform(art.getScreenCTM().inverse());
  }
  art.addEventListener("pointerdown", event => {
    if (!active || !event.isPrimary || event.button !== 0 || drag) return;
    const p = point(event);
    drag = { id: event.pointerId, origin: p, last: p, time: event.timeStamp, moved: false };
    art.setPointerCapture(event.pointerId);
    art.setAttribute("data-dragging", "");
    scene.move(p, true, 0, 0);
    wake();
  });
  art.addEventListener("pointermove", event => {
    if (!active || !event.isPrimary || (drag && drag.id !== event.pointerId)) return;
    const p = point(event);
    if (drag) {
      const dx = p.x - drag.last.x;
      const dt = Math.max(8, event.timeStamp - drag.time);
      drag.moved ||= Math.hypot(p.x - drag.origin.x, p.y - drag.origin.y) > 6;
      scene.move(p, true, dx, dt);
      drag.last = p;
      drag.time = event.timeStamp;
    } else if (event.pointerType !== "touch") {
      scene.move(p, false);
    }
    wake();
  });
  art.addEventListener("pointerup", event => {
    if (drag?.id !== event.pointerId) return;
    scene.finish(point(event), !drag.moved);
    release();
    art.setAttribute("data-used", "");
    if (event.pointerType === "touch") scene.leave();
    wake();
  });
  art.addEventListener("pointerleave", () => {
    if (!active || drag) return;
    scene.leave();
    wake();
  });
  function cancel(event) {
    if (drag?.id !== event.pointerId) return;
    release();
    scene.leave();
    wake();
  }
  art.addEventListener("pointercancel", cancel);
  art.addEventListener("lostpointercapture", cancel);

  function playKey(direction) {
    scene.playKey(direction);
    art.setAttribute("data-used", "");
    wake();
  }
  art.addEventListener("keydown", event => {
    if (!active || event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = { ArrowLeft: -1, ArrowRight: 1, Enter: 0, " ": 0 }[event.key];
    if (direction === undefined) return;
    event.preventDefault();
    playKey(direction);
  });
  art.addEventListener("click", event => {
    if (active && event.detail === 0) playKey(0);
  });
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-paused"] });
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();

  function strings() {
    const pin = art.querySelector(".pluck");
    // Sample the original Béziers once. Every deformation starts from these resting positions.
    const paths = [...art.querySelectorAll("path")].map(path => {
      const length = path.getTotalLength();
      const points = Array.from({ length: 61 }, (_, i) => path.getPointAtLength(i * length / 60));
      return { path, points, original: path.getAttribute("d") };
    });
    let x = 300, y = 44, targetX = x, targetY = y, tension = 0, pull = 0;
    let strike = null;
    function move(p, held) {
      targetX = clamp(p.x, 18, 582);
      targetY = clamp(p.y, 6, 82);
      if (tension < .01) { x = targetX; y = targetY; }
      pull = held ? 1 : .86;
    }
    function finish(p) {
      strike = { x: clamp(p.x, 0, 600), age: 0, direction: p.y > 44 ? -1 : 1 };
      pull = 0;
    }
    function reset() {
      for (const { path, original } of paths) path.setAttribute("d", original);
      pin.setAttribute("opacity", "0");
      tension = pull = 0;
      strike = null;
    }
    function step(dt) {
      if (tension === 0 && !pull && !strike) return false;
      const follow = 1 - Math.exp(-dt / 38);
      x += (targetX - x) * follow;
      y += (targetY - y) * follow;
      tension += (pull - tension) * (1 - Math.exp(-dt / (pull ? 46 : 110)));
      if (strike && (strike.age += dt) > 1150) strike = null;
      if (!pull && tension < .003 && !strike) { reset(); return false; }
      for (const { path, points } of paths) {
        let d = "";
        for (const p of points) {
          const distance = (p.x - x) / 67;
          let height = p.y + (y - p.y) * tension * Math.exp(-distance * distance);
          if (strike) {
            const front = (Math.abs(p.x - strike.x) - strike.age * .5) / 42;
            height += strike.direction * 23 * Math.cos(front * 2.6)
              * Math.exp(-front * front * .53 - strike.age / 360);
          }
          d += (d ? "L" : "M") + p.x.toFixed(1) + " " + clamp(height, 1, 87).toFixed(1);
        }
        path.setAttribute("d", d);
      }
      pin.setAttribute("transform", "translate(" + x + " " + y + ")");
      pin.setAttribute("opacity", tension);
      return !!strike || Math.abs(tension - pull) > .002 || Math.hypot(targetX - x, targetY - y) > .2;
    }

    document.querySelector(".project-list").addEventListener("pointermove", event => {
      const row = event.target.closest(".project");
      if (!active || !row || event.pointerType === "touch") return;
      const rect = row.getBoundingClientRect();
      row.style.setProperty("--spot", (event.clientX - rect.left) + "px " + (event.clientY - rect.top) + "px");
    });
    return {
      label: "拨动波形。左右键选择拨弦位置，回车键拨动。",
      move, finish, step, reset,
      leave() { pull = 0; },
      playKey(direction) {
        targetX = clamp(targetX + 90 * direction, 38, 562);
        finish({ x: targetX, y: 44 });
      }
    };
  }

  function lake() {
    const hull = art.querySelector(".skiff");
    const water = art.querySelector(".splashes");
    const ns = art.namespaceURI;
    const boat = { x: 632, y: 327 };
    let goal = { ...boat }, lastDrop = 0;

    function splash(p, small = false) {
      const group = document.createElementNS(ns, "g");
      const x = clamp(p.x, 0, 1200), y = clamp(p.y, 300, 418);
      group.setAttribute("transform", "translate(" + x + " " + y + ")");
      const count = small ? 1 : 3;
      for (let i = 0; i < count; i++) {
        const ring = document.createElementNS(ns, "ellipse");
        ring.setAttribute("rx", small ? 54 : 147 - i * 20);
        ring.setAttribute("ry", small ? 8 : 23 - i * 3);
        if (i === 1) ring.setAttribute("stroke", "#d59860");
        group.append(ring);
      }
      group.lastChild.addEventListener("animationend", () => group.remove(), { once: true });
      if (water.childElementCount >= 9) water.firstChild.remove();
      water.append(group);
      lastDrop = performance.now();
    }
    function steer(p) {
      // Leave room for the bow and the gentle idle drift on a cropped phone viewport.
      const half = Math.min(600, 220 * art.clientWidth / art.clientHeight);
      const edge = Math.max(0, half - 96);
      goal = { x: clamp(p.x, 600 - edge, 600 + edge), y: clamp(p.y, 319, 389) };
    }
    function move(p, held, dx, dt) {
      const offset = clamp((p.x - 600) / 600, -1, 1);
      art.style.setProperty("--sun-offset", offset * 55 + "px");
      art.style.setProperty("--bank-offset", -offset * 26 + "px");
      if (held && dt) steer(p);
      if ((p.y >= 286 || held) && performance.now() - lastDrop > 135) splash(p, true);
    }
    function finish(p) {
      steer(p);
      splash(p.y >= 286 ? p : goal);
    }
    function step(dt) {
      const dx = goal.x - boat.x, dy = goal.y - boat.y;
      const distance = Math.hypot(dx, dy);
      if (distance < .12) return false;
      const fraction = Math.min(1 - Math.exp(-dt / 350), dt * .32 / distance);
      boat.x += dx * fraction;
      boat.y += dy * fraction;
      hull.setAttribute("transform", "translate(" + boat.x + " " + boat.y + ")");
      if (distance > 35 && performance.now() - lastDrop > 195) splash(boat, true);
      return true;
    }
    function leave() {
      art.style.removeProperty("--sun-offset");
      art.style.removeProperty("--bank-offset");
    }
    function reset() {
      water.replaceChildren();
      goal = { x: 632, y: 327 };
      Object.assign(boat, goal);
      hull.setAttribute("transform", "translate(632 327)");
    }
    window.addEventListener("resize", () => { steer(goal); wake(); });
    return {
      label: "轻点湖面，让纸船驶来。用左右键掌舵，回车键驶向对岸。",
      move, finish, leave, reset, step,
      playKey(direction) {
        const x = direction ? goal.x + 114 * direction : (goal.x > 600 ? 355 : 845);
        steer({ x, y: 352 });
        splash(goal);
      }
    };
  }

  function planets() {
    const system = art.querySelector(".system");
    const polish = art.querySelector(".polish");
    const rings = [...art.querySelectorAll(".orbit")].map(ring => ({
      ring, period: 2000 * parseFloat(getComputedStyle(ring).getPropertyValue("--half"))
    }));
    let phase = 0, speed = 0, lastMove = 0;

    // Offset both axes by the same time so each satellite stays on its original ellipse.
    function spin(delta) {
      phase += delta;
      for (const { ring, period } of rings) {
        const offset = (phase % period + period) % period;
        ring.style.setProperty("--phase", offset + "ms");
      }
    }
    function move(p, held, dx, dt) {
      const x = clamp((p.x - 400) / 400, -1, 1), y = clamp((p.y - 205) / 205, -1, 1);
      system.style.transform = "translate(400px,205px) rotate(" + (x * 10) + "deg) scaleY(" + (1 + y * .06) + ")";
      polish.style.transform = "translate(" + (x * 48) + "px," + (y * 37 - 14) + "px)";
      if (!held) return;
      if (!dt) { speed = 0; return; }
      spin(dx * 26);
      speed = clamp(speed * .55 + dx / dt * 12, -14, 14);
      lastMove = performance.now();
    }
    function finish(p, tap) {
      if (tap) speed = p.x < 400 ? -11 : 11;
      else speed *= Math.exp(-Math.max(0, performance.now() - lastMove - 45) / 110);
    }
    function step(dt) {
      if (drag || Math.abs(speed) < .05) return false;
      spin(speed * dt);
      speed *= Math.exp(-dt / 380);
      return true;
    }
    function leave() {
      system.style.removeProperty("transform");
      polish.style.removeProperty("transform");
    }
    return {
      label: "拖动或轻点星轨。左右键控制旋转方向，回车键加速。",
      move, finish, leave, step,
      reset() {
        phase = speed = 0;
        for (const { ring } of rings) ring.style.removeProperty("--phase");
      },
      playKey(direction) { speed = (direction || 1) * 11; }
    };
  }
})();
