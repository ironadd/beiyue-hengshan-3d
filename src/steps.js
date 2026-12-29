import { tracks } from './paths.js';
import { levelAt } from './terrain.js';
import { seedRandom } from './height.js';
import { sides } from './geometry.js';

export function buildSteps(g, m, height, obstacles) {
  const random = seedRandom(130);
  const { box, pillar, quad, oval, tube, flush } = g;
  function edge(p, s, h = 0, inset = 0) {
    const r = (p.w - inset) * s;
    return [p.x + p.dz * r, p.y + h, p.z - p.dx * r];
  }
  const names = ['金龙峡 · 登临悬空寺', '北岳庙 · 果老岭与朝殿石阶', '天峰岭 · 登顶山径'];
  for (const [id, { stations }] of tracks.entries()) {
    for (let j = 0; j < stations.length - 1; j++) {
      const p = stations[j],
        q = stations[j + 1];
      const A = edge(p, -1),
        B = edge(p, 1),
        C = edge(q, -1, p.y - q.y),
        D = edge(q, 1, p.y - q.y);
      const deep = p.hanging ? 0.22 : 0.82;
      const below = ([x, y, z]) => [x, y - deep, z];
      const offset = 0.0011;
      for (const t of [C, D]) {
        t[0] -= q.dx * offset;
        t[2] -= q.dz * offset;
      }
      const slab = p.hanging ? (j % 4 === 0 ? m.frame : m.timber) : m.paving[Math.floor(random() * 4)];
      quad(slab, A, C, D, B, 1, 1);
      quad(p.hanging ? m.frame : m.base, below(A), A, B, below(B));
      quad(slab, below(A), below(C), C, A);
      quad(slab, B, D, below(D), below(B));
      if (p.hanging) quad(m.timber, below(B), below(D), below(C), below(A));
    }
    for (const s of sides) {
      const points = [];
      let last = 0;
      for (let j = 0; j < stations.length; j++) {
        const p = stations[j],
          isLast = j === stations.length - 1;
        // The two mountain walks meet at a shared, unobstructed landing.
        if (s === 1 && ((id === 1 && p.z < -935.5) || (id === 2 && p.x > 1497.5))) continue;
        const wood = p.hanging,
          palatial = id === 1 && p.part >= 14,
          coarse = !wood && !palatial;
        const spacing = wood ? 0.91 : palatial ? 1.37 : 2.34;
        const [x, y, z] = edge(p, s, 0, 0.082);
        const a = stations[last];
        if (
          j &&
          !isLast &&
          Math.hypot(x - a.x, z - a.z) < Math.hypot(p.w, spacing) &&
          j - last < (coarse ? 9 : 4)
        )
          continue;
        last = j;
        const post = wood ? m.lacquer : palatial ? m.stoneRail : m.base;
        if (palatial) {
          box(post, x, y + 0.463, z, 0.205, 1.21, 0.205);
          box(post, x, y + 0.94, z, 0.257, 0.142, 0.257);
          oval(post, x, y + 1.137, z, 0.105, 0.133, 0.105, 0, 6, 3);
        } else if (wood) {
          box(post, x, y + 0.41, z, 0.102, 1.36, 0.112);
          box(m.paint, x, y + 1.032, z, 0.128, 0.044, 0.131);
          pillar(m.brass, x, y + 1.114, z, 0.043, 0.012, 0.092, 6);
        } else {
          pillar(post, x, y + 0.39, z, 0.106, 0.089, 1.37, 6);
          pillar(m.edge, x, y + 1.038, z, 0.119, 0.119, 0.128, 6);
        }
        obstacles.push([x - 0.12, z - 0.12, x + 0.12, z + 0.12, y + 1.15]);
        const prior = points.at(-1);
        const h = wood ? 1.014 : 0.987;
        const tip = [x, y + h, z];
        if (prior) {
          const mat = wood ? m.ochre : palatial ? m.stoneRail : m.iron;
          const low = ([x, y, z], o) => [x, y - o, z];
          const mid = (f, y) => [
            prior[0] + f * (x - prior[0]),
            prior[1] + f * (tip[1] - prior[1]) + y,
            prior[2] + f * (z - prior[2]),
          ];
          tube(mat, [prior, tip], wood ? 0.054 : palatial ? 0.085 : 0.048, 6);
          if (wood || palatial) {
            tube(mat, [low(prior, 0.645), low(tip, 0.645)], 0.044, 5);
            tube(wood ? m.frame : m.stoneRail, [low(prior, 0.24), low(tip, 0.24)], 0.037, 5);
            for (let k = 1; k < 4; k++)
              tube(wood ? m.lacquer : m.stoneRail, [mid(k / 4, -0.65), mid(k / 4, -0.23)], 0.026, 4);
          } else {
            tube(m.iron, [low(prior, 0.433), mid(0.5, -0.552), low(tip, 0.433)], 0.023, 4);
            if (id > 0 && random() < 0.084) {
              const [rx, ry, rz] = mid(0.12, -0.018);
              const w = 0.085 + random() * 0.07;
              const L = 0.36 + random() * 0.46;
              g.sheet(m.ochre, 1, 6, (u, v) => [
                rx + (u - 0.5) * w + Math.sin(v * 8) * 0.024,
                ry + 0.017 - v * L,
                rz + 0.043 * Math.cos(11 * v),
              ]);
            }
          }
        }
        points.push(tip);
      }
    }
    // Masonry footings at the transition from the rock path to cantilever.
    if (id === 0)
      for (const p of stations.filter((p, j) => p.part === 8 && j % 2 === 0)) {
        const low = Math.min(levelAt(p.x, p.z, height), 9);
        box(m.base, p.x, (p.y + low - 0.13) * 0.5, p.z, 2.62, p.y - low - 0.13, 0.81);
      }
    flush(names[id]);
  }
}
