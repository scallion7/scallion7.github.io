// The three glass tips share a foot and an interwoven stem. Coordinates are in
// the cover's original 1448 × 1086 space, also used by the SVG reflections.
(() => {
  const art = document.querySelector(".hero-art");
  const image = art.querySelector("img");
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const width = 1448, height = 1086;
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  function smooth(t) {
    const u = clamp(t, 0, 1);
    return u * u * (3 - 2 * u);
  }

  // Paired rails around each ribbon. Adjacent meshes share their entire first
  // edge with the stem. The projected photograph supplies the material details.
  const stem = [
    [0,375,873,375], [0,523,873,523], [0,610,760,610],
    [0,746,760,746], [0,800,760,800]
  ];
  const blades = [
    { // Broad leaf
      rails: [[873,375,873,523], [948,324,985,489], [1059,244,1091,457],
        [1180,195,1225,392], [1270,166,1328,282], [1338,161,1373,219]],
      axis: 0, length: 475, depth: 228, frequency: 11, yaw: .18, pitch: .26
    },
    { // Tall leaf
      rails: [[674,375,873,375], [727,285,921,322], [818,228,961,250],
        [877,184,1020,204], [920,125,1085,180], [997,74,1100,135], [1050,57,1110,82]],
      axis: 1, length: -285, depth: 285, frequency: 9, yaw: .24, pitch: .135
    },
    { // Low leaf
      rails: [[760,610,760,746], [863,573,865,725], [953,517,996,706],
        [1031,487,1090,665], [1126,486,1163,579], [1166,488,1185,528]],
      axis: 0, length: 402, depth: 210, frequency: 13, yaw: .31, pitch: .25
    }
  ];

  function spring(frequency) {
    return { x: 0, y: 0, vx: 0, vy: 0, frequency };
  }
  const stalk = spring(10);
  for (const blade of blades) blade.spring = spring(blade.frequency);
  const springs = [stalk, ...blades.map(blade => blade.spring)];

  function rotate(yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    return (x, y, z) => [x * cy + z * sy, y * cp + (z * cy - x * sy) * sp, (z * cy - x * sy) * cp - y * sp];
  }

  // Two joints per leaf distribute the bend down its length. Keep the original
  // depth of the tip and twist the cross section as the ribbon folds over.
  function pose() {
    const angle = .022 * stalk.x + .014 * stalk.y;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const blade of blades) {
      const { x, y } = blade.spring;
      blade.base = rotate(.68 * blade.yaw * x, .68 * blade.pitch * y);
      blade.tip = rotate(.64 * blade.yaw * x, .64 * blade.pitch * y);
    }
    return (p, blade) => {
      let [x, y] = p, z = 0;
      if (y >= 800) {
        // The caustic moves along the ground, with no movement at the foot.
        const distance = smooth((x - 490) / 750) * smooth((y - 800) / 70) * smooth((width - x) / 210);
        return [x + 22 * stalk.x * distance, y + 13 * stalk.y * distance];
      }
      if (blade) {
        const { axis, length, rails, depth } = blade;
        const t = (p[axis] - rails[0][axis]) / length;
        if (t > 0) {
          const bx = (rails[0][0] + rails[0][2]) / 2;
          const by = (rails[0][1] + rails[0][3]) / 2;
          const mx = (rails[2][0] + rails[2][2]) / 2 - bx;
          const my = (rails[2][1] + rails[2][3]) / 2 - by;
          const mz = depth * (axis === 0 ? mx : my) / length;
          const across = axis === 0 ? y - by + (x - bx) * .37 : x - bx + (y - by) * .91;
          z = depth * t + Math.sin(t * Math.PI * 2) * across * .32;
          const d = blade.tip(x - bx - mx, y - by - my, z - mz);
          const flex = smooth((t - .32) / .3);
          const v = blade.base(x - bx + (d[0] + mx - x + bx) * flex,
            y - by + (d[1] + my - y + by) * flex, z + (d[2] + mz - z) * flex);
          const weight = smooth(t * 5);
          x += (v[0] + bx - x) * weight;
          y += (v[1] + by - y) * weight;
        }
      }
      const w = smooth((800 - p[1]) / 175);
      return [x + w * ((c - 1) * (x - 352) - s * (y - 800)),
              y + w * (s * (x - 352) + (c - 1) * (y - 800))];
    };
  }

  function geometry(fine) {
    const points = [], indices = [];
    function strip(rails, columns, subdivisions, blade) {
      for (let i = 0; i <= (rails.length - 1) * subdivisions; i++) {
        const row = Math.min(Math.floor(i / subdivisions), rails.length - 2);
        const line = rails[row].map((v, k) => v + (rails[row + 1][k] - v) * (i / subdivisions - row));
        for (let j = 0; j <= columns; j++) {
          const u = j / columns;
          const p = [line[0] + (line[2] - line[0]) * u, line[1] + (line[3] - line[1]) * u];
          const idx = points.length;
          points.push({ p, blade, u });
          if (!i || !j) continue;
          const above = idx - columns - 1;
          indices.push(above - 1, above, idx, above - 1, idx, idx - 1);
        }
      }
    }
    strip([[0,800,width,800], [0,880,width,880], [0,height,width,height]], fine ? 18 : 6, fine ? 4 : 1);
    strip(stem, fine ? 12 : 4, fine ? 8 : 2);
    for (const blade of blades) strip(blade.rails, fine ? 8 : 2, fine ? 4 : 1, blade);
    return { points, indices };
  }

  // If WebGL is unavailable, render the same rig with fewer triangles. Each
  // triangle maps its three material coordinates to three projected vertices.
  function canvasRenderer(canvas) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return null;
    canvas.className = "software";
    const { points, indices } = geometry(false);
    return project => {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, width, height);
      const screen = points.map(({ p, blade }) => project(p, blade));
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i], b = indices[i + 1], c = indices[i + 2];
        const [u, v] = points[a].p, [x, y] = screen[a];
        const du = points[b].p[0] - u, dv = points[b].p[1] - v;
        const eu = points[c].p[0] - u, ev = points[c].p[1] - v;
        const det = du * ev - dv * eu;
        const dx = screen[b][0] - x, dy = screen[b][1] - y;
        const ex = screen[c][0] - x, ey = screen[c][1] - y;
        ctx.save();
        ctx.beginPath();
        // Slightly overlap neighbouring faces to cover sub-pixel seams.
        for (const [px, py] of [screen[a], screen[b], screen[c]]) {
          const rx = px - x - (dx + ex) / 3, ry = py - y - (dy + ey) / 3;
          const pad = 2 / Math.hypot(rx, ry);
          ctx.lineTo(px + rx * pad, py + ry * pad);
        }
        ctx.clip();
        ctx.transform((dx * ev - ex * dv) / det, (dy * ev - ey * dv) / det,
          (ex * du - dx * eu) / det, (ey * du - dy * eu) / det, x, y);
        ctx.drawImage(image, -u, -v, width, height);
        ctx.restore();
      }
    };
  }

  // Upload indexed strips with a fixed texture coordinate per vertex. The
  // orthographic camera only needs the projected x and y for each new pose.
  function glass(canvas) {
    const gl = canvas.getContext("webgl", { alpha: false, depth: false, antialias: true });
    if (!gl) return canvasRenderer(canvas);
    const program = gl.createProgram();
    function shader(type, code) {
      const part = gl.createShader(type);
      gl.shaderSource(part, code);
      gl.compileShader(part);
      gl.attachShader(program, part);
      gl.deleteShader(part);
    }
    shader(gl.VERTEX_SHADER, `
      attribute vec2 position, uv;
      attribute float light;
      varying vec2 tex;
      varying float sheen;
      void main() {
        gl_Position = vec4(position / vec2(724., -543.) + vec2(-1., 1.), 0., 1.);
        tex = uv;
        sheen = light;
      }`);
    shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform sampler2D cover;
      varying vec2 tex;
      varying float sheen;
      void main() {
        vec3 color = texture2D(cover, tex).rgb;
        // Fade the neutral studio backdrop to white for the page's blend modes.
        float glass = smoothstep(.06, .16, color.g - color.r);
        float sky = (1. - smoothstep(.26, .5, tex.y)) * smoothstep(.37, .53, color.g);
        color += max(vec3(.64) - color, 0.) * sky * (1. - glass);
        color += vec3(.65, 1., .78) * glass * sheen;
        gl_FragColor = vec4(color, 1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    let source;
    gl.clearColor(1, 1, 1, 1);

    const { points, indices } = geometry(true);
    const data = new Float32Array(points.length * 5);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    function attribute(name, size, offset) {
      const slot = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 20, offset * 4);
    }
    attribute("position", 2, 0);
    attribute("uv", 2, 2);
    attribute("light", 1, 4);

    return project => {
      // A viewport change can select a different resolution from the image's srcset.
      if (image.complete && image.naturalWidth && source !== image.currentSrc) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        source = image.currentSrc;
      }
      let i = 0;
      for (const { p, blade, u } of points) {
        const [x, y] = project(p, blade);
        data[i++] = x;
        data[i++] = y;
        data[i++] = p[0] / width;
        data[i++] = p[1] / height;
        data[i++] = blade ? (u - .5) * (blade.spring.x * .1 + blade.spring.y * .055) : 0;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };
  }

  // A single small optical map for all sizes. Red and green encode the
  // horizontal and vertical pull toward the centre of the droplet.
  function makeLens() {
    if (!CSS.supports("backdrop-filter", 'url("#dew-lens")')) return;
    const map = document.createElement("canvas");
    const size = map.width = map.height = 128;
    const ctx = map.getContext("2d");
    if (!ctx) return;
    const field = ctx.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      const x = (i % size + .5) / size * 2 - 1;
      const y = (Math.floor(i / size) + .5) / size * 2 - 1;
      const depth = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      const bend = 127 * (1 - .48 * depth);
      field.data[4 * i] = 128 - x * bend;
      field.data[4 * i + 1] = 128 - y * bend;
      field.data[4 * i + 3] = 255;
    }
    ctx.putImageData(field, 0, 0);
    art.querySelector("#dew-lens feImage").setAttribute("href", map.toDataURL());
    art.style.setProperty("--lens", 'url("#dew-lens")');
  }

  function dew(x, y, diameter, blade) {
    const drop = document.createElement("span");
    drop.className = "dew";
    drop.setAttribute("aria-hidden", "true");
    drop.style.width = diameter / width * 100 + "%";
    art.append(drop);
    const p = [x, y];
    function place(project) {
      const [px, py] = project ? project(p, blade) : p;
      drop.style.left = px / width * 100 + "%";
      drop.style.top = py / height * 100 + "%";
    }
    place();
    return place;
  }
  const droplets = [
    dew(1055, 348, 168, blades[0]),
    dew(936, 641, 83, blades[2]),
    dew(605, 370, 58)
  ];
  makeLens();

  // The highlights and droplets follow the same joints as the leaf mesh.
  function reflections() {
    const contours = [...art.querySelectorAll("#blades path, .rim")].map((path, i) => {
      const length = path.getTotalLength();
      const count = Math.ceil(length / 14);
      const points = Array.from({ length: count + 1 }, (_, n) => {
        const p = path.getPointAtLength(n * length / count);
        return [p.x, p.y];
      });
      return { path, points, blade: blades[i % 3], original: path.getAttribute("d") };
    });
    return project => {
      for (const place of droplets) place(project);
      for (const { path, points, blade, original } of contours) {
        if (!project) { path.setAttribute("d", original); continue; }
        let d = "";
        for (const p of points) {
          const [x, y] = project(p, blade);
          d += (d ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
        }
        path.setAttribute("d", d);
      }
    };
  }

  let renderer, relight, frame = 0, last = 0;
  let aimX = 0, aimY = 0, held = null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute("aria-hidden", "true");
  canvas.hidden = true;
  const allowed = () => !document.hidden && !reduced.matches && root.dataset.paused !== "true";
  function show(visible) {
    if (visible === !canvas.hidden) return;
    art.classList.toggle("is-rendered", visible);
    canvas.hidden = !visible;
  }
  function wake() {
    if (!frame && renderer && allowed()) frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (!allowed()) return;
    const dt = clamp((now - last) / 1000, .001, .032);
    last = now;
    let moving = false;
    for (const b of springs) {
      const k = b.frequency;
      const drag = 1.17 * k;
      b.vx += ((aimX - b.x) * k * k - b.vx * drag) * dt;
      b.vy += ((aimY - b.y) * k * k - b.vy * drag) * dt;
      b.x = clamp(b.x + b.vx * dt, -1.13, 1.13);
      b.y = clamp(b.y + b.vy * dt, -1, 1.13);
      if (Math.hypot(b.x - aimX, b.y - aimY, b.vx / k, b.vy / k) > .002) moving = true;
    }
    const project = pose();
    renderer(project);
    relight(project);
    show(true);
    // At rest the source image and mesh coincide. Prefer the image for page snapshots.
    art.toggleAttribute("data-resting", !moving && !aimX && !aimY);
    if (moving) wake();
  }
  function steer(event) {
    if (!allowed() || !event.isPrimary) return;
    const bounds = art.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const gain = held === null ? 1 : 1.3;
    aimX = clamp((x - .56) * 2.2 * gain, -1, 1);
    aimY = clamp((y - .46) * 2.4 * gain, -.87, 1);
    wake();
  }
  function relax() {
    aimX = aimY = 0;
    wake();
  }
  function nudge(x, y) {
    for (const b of springs) {
      const limit = 1.7 * b.frequency;
      b.vx = clamp(b.vx + x * b.frequency, -limit, limit);
      b.vy = clamp(b.vy + y * b.frequency, -limit, limit);
    }
    wake();
  }
  art.addEventListener("pointermove", steer);
  art.addEventListener("pointerdown", event => {
    if (!allowed() || !event.isPrimary || event.button !== 0) return;
    held = event.pointerId;
    art.setPointerCapture(held);
    steer(event);
    const impulse = event.pointerType === "touch" ? 1.2 : .65;
    nudge(aimX * impulse, (aimY < -.1 ? -1 : 1) * impulse);
  });
  art.addEventListener("pointerleave", () => { if (held === null) relax(); });
  art.addEventListener("click", event => {
    if (allowed() && event.detail === 0) nudge(-1.35, .85);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    art.addEventListener(type, event => {
      if (event.pointerId !== held) return;
      held = null;
      relax();
    });
  }
  art.addEventListener("keydown", event => {
    if (!allowed() || event.altKey || event.metaKey || event.ctrlKey) return;
    const impulse = { ArrowLeft: [-1.65,0], ArrowRight: [1.65,0], ArrowUp: [0,-1.65],
      ArrowDown: [0,1.65], Enter: [-1.35,.85], " ": [-1.35,.85] }[event.key];
    if (!impulse) return;
    event.preventDefault();
    if (!event.repeat) nudge(...impulse);
  });
  function sync() {
    const active = !!renderer && allowed();
    art.toggleAttribute("data-ready", active);
    if (active) {
      art.setAttribute("tabindex", "0");
      art.setAttribute("role", "button");
      art.setAttribute("aria-label", root.lang === "en"
        ? "Sway the three green glass leaves with the arrow keys or Enter"
        : "用方向键或回车键拨动三片绿色玻璃叶");
    } else {
      for (const attr of ["role", "tabindex", "aria-label"]) art.removeAttribute(attr);
      cancelAnimationFrame(frame);
      frame = 0;
      held = null;
      aimX = aimY = 0;
      if (renderer && !reduced.matches && !canvas.hidden) {
        art.setAttribute("role", "img");
        art.setAttribute("aria-label", root.lang === "en" ? "Three translucent green glass leaves" : image.alt);
      }
    }
    if (!renderer || reduced.matches) {
      show(false);
      if (relight) relight(null);
      for (const b of springs) b.x = b.y = b.vx = b.vy = 0;
    } else if (active) wake();
  }
  function start() {
    if (!image.naturalWidth || reduced.matches) return;
    renderer = glass(canvas);
    if (!renderer) return;
    if (!relight) relight = reflections();
    if (!canvas.isConnected) image.after(canvas);
    sync();
  }
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    renderer = null;
    sync();
  });
  canvas.addEventListener("webglcontextrestored", start);
  image.addEventListener("load", () => { if (renderer) wake(); else start(); });
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-paused", "lang"] });
  reduced.addEventListener("change", () => { if (!renderer && !reduced.matches) start(); else sync(); });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("blur", relax);
  if (image.complete) start();
})();
