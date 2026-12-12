// Every symbol is the same kit of parts: star points, white hairlines, one ember line.
// Coordinates are on a -50..50 grid, y up.
const rot = (pts, deg, dx = 0, dy = 0) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), o = [];
  for (let i = 0; i < pts.length; i += 2) o.push(pts[i] * c - pts[i + 1] * s + dx, pts[i] * s + pts[i + 1] * c + dy);
  return o;
};
const arc = (cx, cy, r, a0, a1, n = 28) => {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    o.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  return o;
};
const polar = (cx, cy, r, deg) => [cx + Math.cos((deg * Math.PI) / 180) * r, cy + Math.sin((deg * Math.PI) / 180) * r];

export const PIVOT = [0, -14];
const R = 40;
export const needle = (deg) => [[...PIVOT, ...polar(...PIVOT, 31, deg)]];
const ticks = [];
for (let a = 15; a < 180; a += 15) if (a !== 90) ticks.push([...polar(...PIVOT, R - 4, a), ...polar(...PIVOT, R - (a % 45 ? 6.5 : 9), a)]);

const card = [-15, 23, 15, 23, 15, -23, -15, -23, -15, 23];
const cardA = rot(card, 14, -13, 1), cardB = rot(card, -10, 12, -1);
const corners = (p) => [0, 2, 4, 6].map((i) => [p[i], p[i + 1], 0.8]);

export const G = {
  dial: {
    stars: [[-R, -14, 1.25], [0, R - 14, 1.5], [R, -14, 1.25], [...PIVOT, 1.1]],
    lines: [arc(...PIVOT, R, 180, 0, 36), ...ticks],
    ember: needle(52), dial: true,
  },
  prompt: {
    stars: [[-36, 22, 1], [-10, 0, 1.2], [-36, -22, 1], [4, -22, 0.8], [38, -22, 0.8], [24, 18, 2.1]],
    lines: [[-36, 22, -10, 0, -36, -22], [24, 18, -10, 0]],
    ember: [[4, -22, 38, -22]],
  },
  code: {
    stars: [[-18, 27, 1], [-42, 0, 1.4], [-18, -27, 1], [18, 27, 1], [42, 0, 1.4], [18, -27, 1]],
    lines: [[-18, 27, -42, 0, -18, -27], [18, 27, 42, 0, 18, -27]],
    ember: [[9, 34, -9, -34]],
  },
  quiz: {
    stars: [[-20, 16, 1], [0, 39, 1.2], [20, 18, 1.2], [0, -4, 0.9], [0, -34, 1.9]],
    lines: [[-20, 16, -15, 31, 0, 39, 15, 33, 20, 18, 13, 5, 0, -4]],
    ember: [[0, -4, 0, -19]],
  },
  guess: {
    stars: [[-38, 30, 1], [38, 30, 1.2], [38, -12, 1], [-22, -34, 1.4], [-38, -12, 1]],
    lines: [[-38, 30, 38, 30, 38, -12, -4, -12, -22, -34, -22, -12, -38, -12, -38, 30]],
    ember: [[-24, 6, -12, 6], [-6, 6, 6, 6], [12, 6, 24, 6]],
  },
  paper: {
    stars: [[-28, 40, 1], [12, 40, 1], [28, 24, 1.3], [28, -40, 1], [-28, -40, 1.2]],
    lines: [[-28, 40, 12, 40, 28, 24, 28, -40, -28, -40, -28, 40], [12, 40, 12, 24, 28, 24], [-16, 10, 14, 10], [-16, 2, 6, 2]],
    ember: [[-16, -26, -6, -14, 3, -21, 16, -8]],
  },
  hunt: {
    stars: [[-42, 24, 1], [-14, 33, 1.1], [14, 24, 1], [42, 33, 1.2], [42, -24, 1], [14, -33, 1.1], [-14, -24, 1], [-42, -33, 1], [-30, -12, 0.8]],
    lines: [[-42, 24, -14, 33, 14, 24, 42, 33, 42, -24, 14, -33, -14, -24, -42, -33, -42, 24], [-14, 33, -14, -24], [14, 24, 14, -33], [-30, -12, -22, -4], [-18, 1, -8, 6], [-3, 8, 6, 6], [11, 5, 18, 5]],
    ember: [[23, 11, 34, -1], [34, 11, 23, -1]],
  },
  uno: {
    stars: [...corners(cardA).slice(0, 1), ...corners(cardA).slice(3), ...corners(cardB)].map((s) => [s[0], s[1], 1]),
    lines: [cardA, cardB],
    ember: [rot(arc(0, 0, 11, 0, 360, 24), -10, 12, -1)],
  },
  chess: {
    stars: [[-26, -40, 1], [26, -40, 1], [-33, 1, 1.1], [-6, 42, 1.4], [25, -4, 1.1], [-9, 17, 1.3], [1, 0, 0.7]],
    lines: [[-18, -29, -12, -13, 1, 0, -14, -2, -26, -8, -33, 1, -23, 17, -11, 28, -6, 42, 4, 31, 18, 19, 25, -4, 20, -29, -18, -29], [-18, -29, -26, -40, 26, -40, 20, -29]],
    ember: [[4, 31, 13, 8, 10, -18]],
  },
  twin: {
    stars: [[-44, 0, 1.2], [-15, 29, 1], [-15, -29, 1], [44, 0, 1.2], [15, 29, 1], [15, -29, 1]],
    lines: [[-44, 0, -15, 29, 14, 0, -15, -29, -44, 0], [44, 0, 15, 29, -14, 0, 15, -29, 44, 0]],
    ember: [[0, 14, 14, 0, 0, -14, -14, 0, 0, 14]],
  },
  wizard: {
    stars: [[-44, -24, 1], [44, -24, 1], [17, 37, 1.7], [-8, 17, 0.8], [0, -34, 0.9]],
    lines: [[-25, -20, -8, 17, 17, 37, 11, 13, 25, -20], [-44, -24, -25, -20, 0, -18, 25, -20, 44, -24, 24, -31, 0, -34, -24, -31, -44, -24]],
    ember: [[-21, -11, 0, -8, 21, -11]],
  },
  rack: {
    stars: [[-30, 13, 1], [-10, 13, 1], [10, 13, 1], [30, 13, 1], [-30, -33, 1.2], [30, -33, 1.2]],
    lines: [[-41, 25, 41, 25, 41, -15, -41, -15, -41, 25], [-20, 25, -20, -15], [0, 25, 0, -15], [20, 25, 20, -15], [-35, 0, -25, 0], [-15, 0, -5, 0], [5, 0, 15, 0], [25, 0, 35, 0]],
    ember: [[-30, -15, -30, -33, 30, -33, 30, -15], [-10, -15, -10, -33], [10, -15, 10, -33]],
  },
  arm: {
    stars: [[-24, -12, 1.3], [-8, 27, 1.5], [24, 17, 1.2], [-38, -38, 0.9], [-10, -38, 0.9]],
    lines: [[-38, -38, -10, -38], [-24, -38, -24, -12, -8, 27, 24, 17], [17, 4, 24, 17, 33, 6], [4, -24, 46, -24]],
    ember: [[16, -24, 16, -8, 34, -8, 34, -24]],
  },
};

// Resample a set of polylines into exactly n segments so any symbol can morph into any other.
export function segments(polys, n) {
  const segs = [];
  let total = 0;
  for (const p of polys) for (let i = 0; i + 3 < p.length; i += 2) {
    const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
    segs.push([p[i], p[i + 1], p[i + 2], p[i + 3], l]);
    total += l;
  }
  const counts = segs.map((s) => Math.max(1, Math.round((s[4] / total) * n)));
  let diff = n - counts.reduce((a, b) => a + b, 0);
  while (diff) {
    let k = 0, best = -1;
    segs.forEach((s, i) => {
      if (diff < 0 && counts[i] < 2) return;
      const v = diff > 0 ? s[4] / counts[i] : counts[i] / (s[4] + 0.01);
      if (v > best) (best = v), (k = i);
    });
    counts[k] += Math.sign(diff);
    diff -= Math.sign(diff);
  }
  const out = new Float32Array(n * 4);
  let o = 0;
  segs.forEach(([x0, y0, x1, y1], i) => {
    for (let j = 0; j < counts[i]; j++) {
      const a = j / counts[i], b = (j + 1) / counts[i];
      out.set([x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b], o);
      o += 4;
    }
  });
  return out;
}

const starPath = (x, y, r) => {
  const k = r * 0.1;
  return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
};
export function svg(g, { star = 4.6, lit = 99, cls = '' } = {}) {
  const d = (ps) => ps.map((p) => 'M' + p.reduce((s, v, i) => s + (i % 2 ? `${+(-v).toFixed(2)}L` : `${+v.toFixed(2)} `), '').slice(0, -1)).join('');
  return `<svg class="glyph ${cls}" viewBox="-52 -52 104 104" aria-hidden="true"><path class="g-line" pathLength="1" d="${d(g.lines)}"/><path class="g-ember" d="${d(g.ember)}"/>${g.stars
    .map((s, i) => `<path class="g-star${i < lit ? '' : ' off'}" d="${starPath(s[0], -s[1], star * s[2])}"/>`).join('')}</svg>`;
}
