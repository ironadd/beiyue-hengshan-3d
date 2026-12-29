import { sides } from './geometry.js';

// The local facade faces +Z. Rotate its frame to make both towers face east.
// The upper gable springs from the shoulders of a four-sided hipped skirt.
export function joinery(g, m) {
  const { at, box, panel, pillar, sheet, tube, oval, turn } = g;
  const pi = Math.PI;
  function roof(y, w, d, h, tiles = m.tile, ornate = true) {
    const a = w / 2,
      b = d / 2,
      s = Math.min(a * 0.6, b * 0.72),
      hip = 0.61;
    const cap = tiles === m.tile ? m.cap : tiles;
    function point(u, t) {
      const r = a - s * Math.min(1, t / hip);
      const lift = Math.min(0.66, h * 0.27) * Math.abs(u) ** 6 * (1 - t) ** 3;
      return [r * u, y + h * (0.34 * t + 0.66 * t * t) + lift, b * (1 - t)];
    }
    for (const front of [0, pi]) {
      at(0, 0, 0, front, () => {
        const cols = Math.max(10, Math.round(w / 0.153));
        sheet(
          tiles,
          cols * 3,
          10,
          (u, t, i) => {
            const p = point(u * 2 - 1, t);
            p[1] += i % 3 === 1 ? 0.033 : 0;
            return p;
          },
          w / 2,
          d / 4,
        );
        // The painted fascia is a continuous strip underneath the tile ends.
        sheet(
          m.lacquer,
          36,
          1,
          (u, t) => {
            const p = point(2 * u - 1, 0);
            p[1] -= 0.17 * (1 - t);
            return p;
          },
          4,
          0.4,
        );
        for (let i = 0; i < cols; i++) {
          const [x, py, z] = point(((i + 0.5) * 2) / cols - 1, 0);
          box(m.verdigris, x, py - 0.107, z + 0.003, (w / cols) * 0.77, 0.068, 0.075);
          if (ornate) box(cap, x, py - 0.016, z + 0.024, (w / cols) * 0.66, 0.056, 0.116);
        }
        for (const side of sides) {
          const arr = Array.from({ length: 12 }, (_, i) => point(side, i / 11));
          const e = point(side, 0);
          arr.unshift([e[0] + 0.19 * side, e[1] + 0.27, e[2] + 0.16]);
          tube(cap, arr, Math.min(0.121, 0.06 * h + 0.019), 7);
          if (ornate) {
            for (let k = 0; k < 3; k++) {
              const p = point(side, 0.055 + k * 0.048);
              oval(m.brass, p[0], p[1] + 0.133, p[2], 0.048, 0.087, 0.052, 0, 6, 3);
            }
            tube(
              m.iron,
              [
                [e[0], e[1], e[2]],
                [e[0], e[1] - 0.21, e[2]],
              ],
              0.014,
              4,
            );
            at(e[0], e[1] - 0.215, e[2], 0, () =>
              turn(
                m.brass,
                [
                  [0.015, 0.02],
                  [0.064, -0.05],
                  [0.077, -0.116],
                  [0.09, -0.128],
                  [0.015, -0.129],
                ],
                6,
              ),
            );
          }
        }
        // Side skirt and the white gable infill beneath the ridge.
        sheet(tiles, 28, 7, (u, v) => {
          const sign = u * 2 - 1,
            t = v * hip;
          const p = point(1, t);
          return [
            p[0],
            p[1] - Math.min(0.66, h * 0.27) * (1 - Math.abs(sign) ** 6) * (1 - t) ** 3,
            p[2] * sign,
          ];
        });
        sheet(m.plaster, 2, 6, (u, v) => {
          const t = hip + 0.3899 * v;
          return [a - s - 0.036, point(0, t)[1] - 0.068, b * (1 - t) * (u * 2 - 1)];
        });
        box(m.lacquer, a - s - 0.019, y + h * 0.454, 0, 0.146, 0.14, b * 0.85);
      });
    }
    const L = a - s;
    box(cap, 0, y + h + 0.052, 0, L * 2 + 0.17, 0.164, 0.204);
    for (const side of sides) {
      tube(
        cap,
        [
          [side * (L - 0.48), y + h + 0.09, 0],
          [side * L, y + h + 0.19, 0],
          [side * (L + 0.185), y + h + 0.46, 0],
          [side * (L + 0.12), y + h + 0.58, 0],
        ],
        [0.155, 0.172, 0.088, 0.03],
        8,
      );
      oval(m.brass, side * L, y + h + 0.273, 0, 0.081, 0.13, 0.115, 0, 7, 4);
    }
  }
  function bracket(x, y, z, k = 1) {
    at(
      x,
      y,
      z,
      0,
      () => {
        box(m.ochre, 0, -0.18, 0, 0.28, 0.19, 0.29);
        for (let n = 0; n < 3; n++) {
          const q = 0.06 * n;
          box(
            n === 1 ? m.paint : m.verdigris,
            0,
            -0.077 + n * 0.087,
            q,
            0.48 + 0.18 * n,
            0.088,
            0.145 + 0.094 * n,
          );
          for (const a of sides)
            box(m.ochre, a * (0.17 + q), -0.058 + n * 0.087, q + 0.096, 0.102, 0.126, 0.146, 0.21 * a);
        }
      },
      k,
    );
  }
  function lamp(x, y, z, k = 1) {
    at(
      x,
      y,
      z,
      0,
      () => {
        pillar(m.iron, 0, -0.093, 0, 0.016, 0.016, 0.19, 5);
        turn(
          m.lamp,
          [
            [0.098, -0.19],
            [0.183, -0.26],
            [0.205, -0.403],
            [0.172, -0.53],
            [0.094, -0.577],
          ],
          12,
        );
        for (const yy of [-0.19, -0.577]) pillar(m.brass, 0, yy, 0, 0.112, 0.112, 0.061, 10);
        pillar(m.paint, 0, -0.731, 0, 0.019, 0.029, 0.27, 6);
      },
      k,
    );
  }
  function windowBay(x, z, w, h, door = false, simple = false) {
    const sill = door ? 0.155 : h * 0.255;
    const top = h - 0.425,
      cy = (sill + top) * 0.5;
    box(m.dark, x, cy, z, w, top - sill, 0.101);
    const divisions = door ? 2 : 3;
    for (let i = 0; i < divisions; i++) {
      const cx = x + w * ((i + 0.5) / divisions - 0.5),
        step = w / divisions;
      const bottom = door ? Math.min(1.32, h * 0.38) : sill;
      box(m.frame, cx, cy, z + 0.079, step - 0.038, top - sill - 0.046, 0.1);
      box(m.light, cx, (bottom + top) * 0.5, z + 0.137, step * 0.85, top - bottom - 0.116, 0.02);
      const bars = simple ? 3 : 5;
      for (let j = 0; j < bars; j++)
        box(
          m.timber,
          cx + ((j + 0.5) / bars - 0.5) * step * 0.87,
          (bottom + top) * 0.5,
          z + 0.158,
          0.027,
          top - bottom - 0.09,
          0.034,
        );
      for (const frac of [0.14, 0.52, 0.86])
        box(m.timber, cx, bottom + (top - bottom) * frac, z + 0.171, step * 0.86, 0.026, 0.043);
      if (!simple) {
        const r = Math.min(0.142, step * 0.244);
        for (const sign of sides)
          for (const topSign of sides)
            box(
              m.brass,
              cx + sign * r * 0.5,
              (bottom + top) * 0.5 + topSign * r * 0.5,
              z + 0.198,
              1.414 * r,
              0.022,
              0.03,
              -sign * topSign * 0.7854,
            );
      }
      if (door) {
        box(m.lacquer, cx, 0.5 * (sill + bottom), z + 0.139, step * 0.81, bottom - sill - 0.078, 0.063);
        oval(
          m.brass,
          cx + (i === 0 ? 1 : -1) * step * 0.31,
          bottom - 0.128,
          z + 0.211,
          0.059,
          0.078,
          0.058,
          0,
          6,
          4,
        );
      }
    }
  }
  function story(w, d, h, bays, label, { simple = false, open = false, lanterns = true } = {}) {
    const a = w / 2,
      b = d / 2;
    const r = Math.min(0.229, h * 0.041);
    if (!open) {
      box(m.lacquer, 0, h * 0.46, -0.13, w - 0.12, h * 0.92, d - 0.59);
      box(m.dark, 0, h * 0.61, b - 0.378, w - 0.24, h * 0.59, 0.072);
      for (let i = 0; i < bays; i++)
        windowBay(
          w * ((i + 0.5) / bays - 0.5),
          b - 0.317,
          w / bays - 0.15,
          h,
          i === Math.floor(bays / 2),
          simple,
        );
      for (const s of sides)
        at(s * (a - 0.056), 0, -0.138, (s * pi) / 2, () => {
          windowBay(0, 0, d * 0.77, h, false, true);
        });
    }
    box(m.timber, 0, h - 0.083, 0, w + 0.6, 0.179, d + 0.79);
    for (const sign of sides) box(m.ochre, 0, h - 0.238, sign * b, w + 0.31, 0.25, 0.21);
    box(m.verdigris, 0, h - 0.22, b + 0.114, w + 0.28, 0.116, 0.074);
    box(m.paint, 0, h - 0.135, b + 0.122, w + 0.29, 0.034, 0.081);
    for (let i = 0; i <= bays; i++) {
      const x = w * (i / bays - 0.5);
      for (const s of sides) {
        pillar(m.lacquer, x, h * 0.5, s * b, r, r * 0.933, h, 9);
        pillar(m.stoneRail, x, 0.123, s * b, r * 1.53, r * 1.19, 0.246, 8);
        if (s > 0) bracket(x, h - 0.18, b, Math.min(1.3, h / 3));
      }
      if (i < bays) bracket(x + w / (2 * bays), h - 0.18, b, 0.77);
    }
    if (label) {
      const l = Math.min(w * 0.48, 3.85),
        hh = Math.min(0.82, h * 0.213);
      box(m.paint, 0, h - 0.43, b + 0.331, l + 0.14, hh + 0.113, 0.102);
      panel(m.lettering(label, 'plaque'), 0, h - 0.43, b + 0.386, l, hh);
    }
    if (lanterns)
      for (const sign of sides) lamp(sign * (a - 0.31), h - 0.204, b + 0.457, Math.min(1.36, h * 0.31));
  }
  function hall(x, y, z, w, d, h, bays, label, tiles = m.tile, opts = {}) {
    at(x, y, z, 0, () => {
      box(m.base, 0, 0.09, 0, w + 0.94, 0.18, d + 1.06);
      box(m.stoneRail, 0, 0.217, 0, w + 0.67, 0.11, d + 0.76);
      at(0, 0.272, 0, 0, () => story(w, d, h, bays, label, opts));
      const eave = Math.min(2.9, h * 0.69);
      roof(h + 0.32, w + eave, d + eave * 0.78, Math.min(d * 0.39, h * 0.71), tiles, !opts.simple);
    });
  }
  function balcony(w, d, z = 0) {
    const q = z + d / 2;
    box(m.timber, 0, -0.13, z, w, 0.26, d);
    for (const h of [0.187, 0.667, 0.96]) box(h > 0.9 ? m.frame : m.lacquer, 0, h, q, w, 0.066, 0.074);
    const n = Math.ceil(w / 0.317);
    for (let i = 0; i <= n; i++) {
      const x = w * (i / n - 0.5);
      box(m.ochre, x, 0.532, q, 0.061, 0.937, 0.067);
      if (i % 4 === 0) box(m.paint, x, 0.986, q, 0.085, 0.055, 0.092);
    }
  }
  return { roof, hall, story, bracket, balcony, lamp };
}
