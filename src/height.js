import { nearest } from './paths.js';
export const extent = 18432;
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = seedRandom(17177),
  table = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    i1 = (i + 1) & 255,
    i0 = i & 255,
    j0 = (j & 255) << 8,
    j1 = ((j + 1) & 255) << 8;
  let a = x - i,
    b = z - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  return (
    ((1 - a) * table[j0 + i0] + a * table[j0 + i1]) * (1 - b) +
    ((1 - a) * table[j1 + i0] + a * table[j1 + i1]) * b
  );
}
export function createHeight(buffer) {
  const data = new Int16Array(buffer),
    size = 1537;
  if (data.length !== size * size) throw Error('高程文件不完整');
  function raw(x, z) {
    const a = clamp(x / 24 + 768, 0, 1535.99999),
      b = clamp(z / 24 + 768, 0, 1535.99999);
    const i = a | 0,
      j = b | 0,
      p = j * size + i,
      u = a - i,
      v = b - j;
    return (
      0.25 *
      ((data[p] * (1 - u) + data[p + 1] * u) * (1 - v) +
        (data[p + size] * (1 - u) + data[p + size + 1] * u) * v)
    );
  }
  function height(x, z) {
    let h = raw(x, z);
    const r = Math.max(Math.abs(x), Math.abs(z));
    if (r > 5300) return h;
    h +=
      (noise(x * 0.027, z * 0.024) * 3.1 +
        noise(x * 0.091, z * 0.099) * 1.4 +
        noise(x * 0.35, z * 0.25) * 0.44) *
      (1 - smooth(3600, 5300, r));
    if (x > -95 && x < 204 && z > -164 && z < 169) {
      // GLO-30 averages across both sides of the slot. Recut the west wall,
      // then add the projecting beds as independent surfaces in cliff.js.
      const valley = (1 - smooth(51, 130, Math.abs(z))) * smooth(-78, -22, x) * (1 - smooth(111, 193, x));
      const bank = 2.2 + noise(x * 0.17, z * 0.13) * 0.36 + noise(x * 0.039, z * 0.04) * 0.95;
      const shelf = 26 - 0.22 * z + 2.64 * noise(x * 0.09, z * 0.128) + 1.03 * noise(x * 0.5, z * 0.46);
      const floor = bank + Math.max(1, shelf - bank) * (1 - smooth(7, 26, x));
      const scarp = 140 + 17 * noise(x * 0.041, z * 0.025) + 22 * noise(x * 0.07, z * 0.053);
      const crag =
        3.8 * noise(z * 0.41, x * 0.28) + 1.8 * noise(z * 0.25, x * 0.47) + 0.74 * noise(z * 1.1, x * 0.53);
      const wall =
        floor +
        (scarp - floor) * (1 - smooth(-14, -10, x)) +
        crag * (1 - smooth(17, 37, x)) * smooth(0, 27, floor);
      h += (wall - h) * valley;
      const d = pondDistance(x, z);
      if (d < 9) h += (-1.4 + 0.26 * Math.max(0, d) - h) * (1 - smooth(-1, 7, d));
    }
    if (x > 1350 && x < 1620 && z > -1370 && z < -700) {
      // Cut terraces into the steep south slope at the temple and summit.
      const terrace = (cx, cz, w, d, y, pad) => {
        const outside = Math.max(Math.abs(x - cx) - w, Math.abs(z - cz) - d);
        h += (y - h) * (1 - smooth(0, pad, outside));
      };
      terrace(1500, -895.5, 17.2, 12.8, 539.76, 13);
      terrace(1500, -941, 24, 14.6, 560.37, 12);
      terrace(1450, -1016, 12.8, 7.4, 601.86, 7);
      terrace(1421, -1175, 13, 10.7, 732.4, 10);
      const crest = Math.hypot((x - 1536) * 0.85, z + 1321) + 1.24 * noise(x * 0.42, z * 0.38);
      h += (815.81 - h) * (1 - smooth(7.1, 19.7, crest));
      h += 0.82 * noise(x * 0.35, z * 0.48) * smooth(3.6, 8.7, crest) * (1 - smooth(13, 22, crest));
      if (Math.abs(x - 1500) < 19 && z < -905 && z > -928) {
        const y = 539.57 + clamp(-906 - z, 0, 20.6);
        h += (y - h) * (1 - smooth(4, 18, Math.abs(x - 1500)));
      }
    }
    if (x > -0.1 && x < 16 && z > 20 && z < 46) {
      const s = smooth(0.1, 5, x) * (1 - smooth(8, 16, x)) * smooth(20, 32, z) * (1 - smooth(36, 46, z));
      h += (28.46 - h) * s;
    }
    const q = nearest(x, z);
    if (q && !q.p.hanging) {
      const { d, p } = q;
      const y = p.y - 0.47;
      const w = 1 - smooth(p.w + 0.56, 7.5, d);
      h += (y - h) * w;
    }
    return h;
  }
  return { height, raw };
}
export function pondDistance(x, z) {
  return (Math.hypot((x - 78) / 25, (z + 6) / 36) - 1) * 26 + 1.4 * noise(x * 0.073, z * 0.085);
}
