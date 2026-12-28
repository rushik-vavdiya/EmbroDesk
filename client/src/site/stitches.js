// Draws embroidery designs one thread at a time on a canvas. The designs live in a square from -100 to 100.
// Every design is a list of "stitches" in the order a needle would sew them.

const GOLD = ["#a16207", "#fde68a"];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, t) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
// The same "random" number every time, so a design never changes between visits
const noise = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const at = (deg, r, [cx, cy] = [0, 0]) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
const cubic = (p0, p1, p2, p3, t) => [0, 1].map((k) => (1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * p1[k] + 3 * (1 - t) * t ** 2 * p2[k] + t ** 3 * p3[k]);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function sheet() {
  const list = [];
  let seed = 0;
  const thread = (a, b, color, width = 1.2, bend = 0) => {
    const mid = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend];
    const shade = noise(++seed) - 0.5;
    list.push({ a, b, mid, width, color: mix(color, shade > 0 ? "#ffffff" : "#000000", Math.abs(shade) * 0.28) });
  };
  const knot = ([x, y], r, color) => list.push({ knot: true, b: [x, y], r, color });
  const sequin = ([x, y], r, color = "#fbbf24") => list.push({ sequin: true, b: [x, y], r, color });
  // A twisted metal cord: short slanting stitches along a path
  const cord = (point, length, width = 1.5, colors = GOLD) => {
    const steps = Math.max(4, Math.round(length / (width * 0.9)));
    for (let i = 0; i < steps; i++) thread(point(i / steps), point(Math.min(1, (i + 1.5) / steps)), mix(colors[0], colors[1], i % 2 ? 0.75 : 0.3), width, 0.18);
  };
  // A leaf or petal from base to tip: threads run from the middle vein out to the edge, shading from `from` to `to`
  const petal = (base, tip, w, from, to, { outline = true, vein = false } = {}) => {
    const dx = tip[0] - base[0], dy = tip[1] - base[1], len = Math.hypot(dx, dy) || 1, side = [-dy / len, dx / len];
    const place = (along, across) => [base[0] + dx * along + side[0] * across * w, base[1] + dy * along + side[1] * across * w];
    const edge = (s, sign) => cubic(place(0, 0), place(0.18, sign * 1.15), place(0.78, sign * 0.95), place(1, 0), s);
    list.push({ shape: [0, 1].flatMap((k) => Array.from({ length: 17 }, (_, i) => (k ? edge(1 - i / 16, -1) : edge(i / 16, 1)))), color: mix(from, "#000000", 0.45) });
    const count = Math.max(7, Math.round((len + w) / 1.7));
    for (let i = 1; i <= count; i++) {
      const s = i / (count + 0.4), color = mix(from, to, s ** 1.2);
      [1, -1].forEach((sign) => thread(place(Math.max(0, s - 0.2), sign * 0.03), edge(s, sign), color, 1.35, sign * 0.1));
    }
    if (vein) thread(place(0.05, 0), place(0.8, 0), mix(to, "#ffffff", 0.35), 0.7, 0.04);
    if (outline) [1, -1].forEach((sign) => cord((s) => edge(s, sign), len * 1.1, 1.25));
  };
  // A padded round: threads run from the centre outwards
  const disc = (centre, r, inner, outer) => {
    list.push({ shape: Array.from({ length: 24 }, (_, i) => at(i * 15, r, centre)), color: mix(outer, "#000000", 0.4) });
    const count = Math.max(10, Math.round(r * 5));
    for (let i = 0; i < count; i++) thread(at((i * 360) / count, r * 0.12, centre), at((i * 360) / count + 8, r, centre), mix(inner, outer, (i % 3) / 3), 1.1);
    for (let i = 0; i < count / 2; i++) thread(centre, at((i * 720) / count, r * 0.55, centre), inner, 1);
  };
  const ring = (centre, r, width = 1.4, colors = GOLD) => cord((t) => at(t * 360, r, centre), 2 * Math.PI * r, width, colors);
  const shape = (points, color) => list.push({ shape: points, color });
  return { list, thread, knot, sequin, cord, petal, disc, ring, shape };
}

// Half the width of the body and neck at each height, from the throat down
const WIDTHS = [[-18, 5.6], [-8, 4.6], [4, 5.2], [16, 7.8], [28, 13.5], [40, 16], [52, 11.5], [63, 0.5]];
function half(y) {
  const i = Math.max(1, WIDTHS.findIndex(([at]) => at >= y)), [y0, w0] = WIDTHS[i - 1], [y1, w1] = WIDTHS[i];
  const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
  return w0 + (w1 - w0) * t * t * (3 - 2 * t);
}
const outline = (grow, k) => (t) => { const y = -18 + 81 * t; return [k * (half(y) + grow), y]; };

// The peacock itself: body, neck, and a head turned to the side
function bird(s) {
  const head = [0, -24], R = 10, night = "#0a1033";
  // a dark edge lifts the bird away from the feathers behind it
  s.shape([...Array.from({ length: 41 }, (_, i) => outline(2.6, 1)(i / 40)), ...Array.from({ length: 41 }, (_, i) => outline(2.6, -1)(1 - i / 40))], night);
  s.shape(Array.from({ length: 32 }, (_, i) => at(i * 11.25, R + 2.6, head)), night);
  // feathered chevrons, deep blue below and bright at the throat
  for (let y = 61; y >= -18; y -= 1.55) {
    const color = y > 20 ? mix("#2563eb", "#172554", (y - 20) / 42) : mix("#2563eb", "#06b6d4", (20 - y) / 38);
    [-1, 1].forEach((k) => s.thread([0, y - 3], [k * half(y), y], color, 1.75, -0.12 * k));
  }
  for (let y = 22; y < 52; y += 5.5) for (let x = -half(y) + 5; x <= half(y) - 5; x += 6) s.thread([x - 2.4, y], [x + 2.4, y], "#7dd3fc", 0.8, 0.45);
  [-1, 1].forEach((k) => s.cord(outline(0, k), 90, 1.3));
  // the head
  s.shape(Array.from({ length: 32 }, (_, i) => at(i * 11.25, R, head)), "#172554");
  for (let dy = -R + 0.8; dy < R; dy += 1.25) { const x = Math.sqrt(R * R - dy * dy); s.thread([-x, head[1] + dy], [x, head[1] + dy], mix("#38bdf8", "#1d4ed8", (dy + R) / (2 * R)), 1.6, 0.08); }
  s.cord((t) => at(95 + t * 260, R, head), 2 * Math.PI * R * 0.72, 1.1);
  // crest
  [[-13, -41], [-7, -45.5], [0, -47], [7, -45.5], [13, -41]].forEach(([x, y]) => { s.thread([x * 0.15, head[1] - R + 1], [x, y], "#fbbf24", 0.8, x * 0.004); s.petal([x, y + 1.5], [x * 1.12, y - 4.5], 2.4, "#1d4ed8", "#67e8f9", { outline: false }); s.knot([x * 1.07, y - 2.4], 1, "#fde047"); });
  // the white marks, the eye and the beak
  s.thread([-3.5, -28.5], [7.5, -28], "#f8fafc", 1.8, -0.3);
  s.thread([-1.5, -21], [7, -22], "#f8fafc", 2, 0.28);
  s.knot([2.6, -25], 2.9, "#f8fafc");
  s.knot([3, -24.9], 1.9, "#111827");
  s.knot([2.4, -25.7], 0.65, "#ffffff");
  s.shape([[8, -27.5], [14, -26.5], [21.5, -21.5], [14, -22.5], [8.6, -22.5]], "#f59e0b");
  s.shape([[8.6, -22.3], [16, -21.8], [9, -19.5]], "#b45309");
  s.cord((t) => cubic([8, -27.5], [13, -28], [18, -25], [21.5, -21.5], t), 17, 1, ["#d97706", "#fef9c3"]);
  s.thread([9, -22.4], [20, -21.6], "#78350f", 0.7);
}

function peacock() {
  const s = sheet(), base = [0, 16];
  // the tail: a long feather, its barbs, and the "eye" near the tip
  const feather = (deg, r, dark, light, eye) => {
    const spine = (t) => { const p = at(deg, r * t, base), bow = Math.sin(t * Math.PI) * Math.cos((deg * Math.PI) / 180) * 5; return [p[0], p[1] + bow]; };
    for (let i = 0; i < 22; i++) {
      const t = 0.22 + i * 0.031, root = spine(t), reach = 4 + Math.sin(Math.min(1, t) * Math.PI * 0.82) * 9;
      [-1, 1].forEach((sign) => s.thread(root, at(deg + sign * 46, reach, root), mix(dark, light, t), 1, sign * 0.16));
    }
    s.cord(spine, r * 0.95, 0.9);
    const c = spine(0.86);
    s.disc(c, eye, "#fde68a", "#d97706");
    s.disc(lerp(c, base, 0.02), eye * 0.68, "#5eead4", "#0f766e");
    s.disc(lerp(c, base, 0.05), eye * 0.38, "#3b82f6", "#1e1b4b");
    s.knot(at(-130, eye * 0.18, c), eye * 0.12, "#e0f2fe");
  };
  for (let i = 0; i < 13; i++) feather(-196 + i * (212 / 12), 82, "#064e3b", "#34d399", 7.2);
  for (let i = 0; i < 12; i++) if (Math.abs(-187 + i * (194 / 11) + 90) > 20) feather(-187 + i * (194 / 11), 56, "#134e4a", "#2dd4bf", 5);
  for (let i = 0; i < 24; i++) s.sequin(at(-190 + i * (200 / 23), i % 2 ? 62 : 68, base), 1.3);
  // the vine it stands on
  const vine = (t) => cubic([-62, 58], [-26, 80], [26, 80], [62, 58], t);
  s.cord(vine, 140, 2);
  [0.04, 0.17, 0.3, 0.7, 0.83, 0.96].forEach((t, i) => { const p = vine(t); s.petal(p, [p[0] + (t < 0.5 ? -9 : 9), p[1] + (i % 2 ? 11 : -11)], 4.6, "#14532d", "#86efac", { vein: true }); });
  // wings behind the body
  [-1, 1].forEach((k) => s.petal([8 * k, 20], [32 * k, 52], 9.5, "#115e59", "#99f6e4", { vein: true }));
  bird(s);
  [-1, 1].forEach((k) => [[9, 74], [3, 77], [13, 70]].forEach(([x, y]) => s.thread([6 * k, 60], [x * k, y], "#f59e0b", 1.8, 0.1 * k)));
  return s.list;
}

function lotus() {
  const s = sheet(), base = [0, 34];
  for (let i = 0; i < 36; i++) s.sequin(at(i * 10, 80), i % 3 ? 1.2 : 2.2);
  s.ring([0, 0], 74, 1.3);
  [[-168, 62], [-12, 62], [152, 50], [28, 50]].forEach(([d, r]) => s.petal(base, at(d, r, base), 17, "#052e16", "#4ade80", { vein: true }));
  [[[-160, -20], 66, 13, "#4c1d95", "#c4b5fd"], [[-140, -114, -66, -40], 76, 14, "#831843", "#f9a8d4"], [[-90], 88, 16, "#881337", "#fda4af"],
    [[-124, -56], 62, 14, "#9d174d", "#fbcfe8"], [[-154, -26], 48, 12, "#9f1239", "#fecdd3"], [[-100, -80], 56, 12, "#be123c", "#ffe4e6"], [[-90], 44, 13, "#b45309", "#fef9c3"]]
    .forEach(([degs, r, w, from, to]) => degs.forEach((d) => s.petal(base, at(d, r, base), w, from, to, { vein: true })));
  for (let i = 0; i < 9; i++) { const d = -150 + i * 15, tip = at(d, 24, base); s.thread(base, tip, "#fbbf24", 0.9, 0.05); s.knot(tip, 1.9, "#fde047"); }
  [[44, 40, "#0e7490"], [52, 32, "#0284c7"], [60, 22, "#0e7490"]].forEach(([y, w, c]) => s.cord((t) => [-w + 2 * w * t, y + Math.sin(t * Math.PI * 4) * 3], w * 2.4, 1.8, [c, "#a5f3fc"]));
  [[-44, -44], [0, -63], [44, -44]].forEach((p) => { for (let i = 0; i < 8; i++) s.thread(p, at(i * 45, i % 2 ? 4 : 8, p), "#fde68a", 0.9); s.sequin(p, 2.2); });
  return s.list;
}

function mandala() {
  const s = sheet();
  const round = (count, from, to, w, c1, c2, turn = 0) => { for (let i = 0; i < count; i++) { const d = (i * 360) / count + turn - 90; s.petal(at(d, from), at(d, to), w, c1, c2, { vein: true }); } };
  s.ring([0, 0], 83, 1.8);
  for (let i = 0; i < 48; i++) s.knot(at(i * 7.5, 78.5), 1.5, i % 2 ? "#fef3c7" : "#fbbf24");
  round(16, 46, 74, 8.5, "#134e4a", "#5eead4", 11.25);
  round(8, 26, 70, 14, "#701a75", "#f0abfc");
  round(8, 24, 56, 11, "#9a3412", "#fdba74", 22.5);
  for (let i = 0; i < 16; i++) s.sequin(at(i * 22.5 - 90, 62), i % 2 ? 2.4 : 1.6);
  s.ring([0, 0], 29, 1.8);
  round(12, 8, 27, 6.5, "#9f1239", "#fda4af", 15);
  round(8, 3, 19, 5.5, "#1e3a8a", "#7dd3fc");
  s.disc([0, 0], 8, "#fef08a", "#d97706");
  s.sequin([0, 0], 3.4);
  return s.list;
}

const MAKERS = { peacock, lotus, mandala }, made = {};
export const design = (name) => (made[name] ||= MAKERS[name]());

const curve = (ctx, a, mid, b, dx, dy) => { ctx.beginPath(); ctx.moveTo(a[0] + dx, a[1] + dy); ctx.quadraticCurveTo(mid[0] + dx, mid[1] + dy, b[0] + dx, b[1] + dy); ctx.stroke(); };
const dot = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };

// One stitch: its shadow on the cloth, the thread, and the shine along its top
export function sew(ctx, s) {
  ctx.lineCap = "round";
  if (s.shape) {
    ctx.fillStyle = s.color;
    ctx.beginPath();
    s.shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.fill();
  } else if (s.knot || s.sequin) {
    const [x, y] = s.b;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    dot(ctx, x + 0.7, y + 0.9, s.r);
    const shine = ctx.createRadialGradient(x - s.r * 0.35, y - s.r * 0.35, s.r * 0.1, x, y, s.r);
    shine.addColorStop(0, "#ffffff");
    shine.addColorStop(0.45, s.color);
    shine.addColorStop(1, mix(s.color, "#000000", 0.45));
    ctx.fillStyle = shine;
    dot(ctx, x, y, s.r);
    if (s.sequin) { ctx.fillStyle = "rgba(0,0,0,0.5)"; dot(ctx, x, y, s.r * 0.22); }
  } else {
    ctx.strokeStyle = "rgba(0,0,0,0.38)";
    ctx.lineWidth = s.width;
    curve(ctx, s.a, s.mid, s.b, 0.55, 0.75);
    ctx.strokeStyle = s.color;
    curve(ctx, s.a, s.mid, s.b, 0, 0);
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = s.width * 0.34;
    curve(ctx, s.a, s.mid, s.b, -0.18, -0.22);
  }
}
