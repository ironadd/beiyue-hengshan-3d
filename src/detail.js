import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { seedRandom, noise } from './height.js';
import { levelAt } from './terrain.js';
import { nearest } from './paths.js';
import { sides } from './geometry.js';
import { joinery } from './architecture.js';

// Split limestone blocks follow the local bedding. Place the centre slightly
// below a rendered triangle for rock-to-slope contact even at steep grades.
export function talus(scene, m, height) {
  const random = seedRandom(19073),
    base = new T.IcosahedronGeometry(1, 1);
  base.deleteAttribute('normal');
  base.deleteAttribute('uv');
  const geo = mergeVertices(base),
    p = geo.attributes.position;
  const uv = new T.BufferAttribute(new Float32Array(p.count * 2), 2);
  geo.setAttribute('uv', uv);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      r = 1 + 0.164 * Math.sin(25 * x + 18 * z - 12 * y);
    const sq = (v) => Math.sign(v) * Math.abs(v) ** 0.7;
    uv.setXY(i, 0.54 * x + 0.32 * y, 0.51 * z - 0.11 * x + 0.39 * y);
    p.setXYZ(i, r * sq(x) + 0.1 * y, r * sq(y) + 0.14 * x, r * sq(z) - 0.12 * x);
  }
  geo.computeVertexNormals();
  const mat = m.weathered.clone();
  mat.name = '崩积层 · 浅灰岩';
  const stores = new Map(),
    dummy = new T.Object3D();
  function slab(x, z, w, h, d, tilt = 0.2, phase = 0) {
    const hit = nearest(x, z, 1.4 * Math.max(w, d) + 2.2);
    if (hit && !hit.p.hanging) return;
    const y = levelAt(x, z, height);
    if (y < 1.06) return;
    if (hit?.p.hanging && y + 1.18 * h > hit.p.y - 0.52) return;
    const k = Math.floor(x / 180) + 128 * Math.floor(z / 180);
    if (!stores.has(k)) stores.set(k, []);
    dummy.position.set(x, y - h * 0.24, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(
      (random() - 0.5) * 0.15,
      phase + random() * 0.35 - 0.17,
      tilt + 0.19 * random() - 0.09,
      'YXZ',
    );
    dummy.updateMatrix();
    const c = new T.Color(random() < 0.085 ? 0x9b975d : 0xfff2dd).multiplyScalar(0.61 + 0.45 * random());
    stores.get(k).push([dummy.matrix.clone(), c]);
  }
  for (let i = 0; i < 960; i++) {
    const x = 7.8 + random() * 16.7,
      z = -47 + 90 * random();
    if (Math.hypot(x - 22.3, z - 4.6) < 4.6 || (x < 10.1 && z > 13)) continue;
    const r = 0.19 + random() ** 1.65 * 1.89;
    slab(x, z, r * 1.68, r * (0.39 + random() * 0.47), r * 0.924, 0.225, Math.PI / 2);
  }
  for (let i = 0; i < 620; i++) {
    const x = 4.2 + random() * 10.4,
      z = -28 + random() * 76;
    if (z > 9.1 && z < 32) continue;
    const r = 0.29 + random() ** 1.3 * 1.88;
    slab(x, z, r * 1.44, r * (0.38 + 0.44 * random()), r * (0.52 + 0.63 * random()), 0.21, Math.PI / 2);
  }
  for (let i = 0; i < 475; i++) {
    const a = random() * Math.PI * 2,
      r = 6 + random() * 9;
    const x = 1536 + Math.sin(a) * r,
      z = -1321.7 + Math.cos(a) * r;
    if (Math.abs(x - 1536) < 4.8 && z > -1324.8) continue;
    const b = 0.2 + random() ** 3 * 1.54;
    slab(x, z, b * 1.42, b * 0.61, b, random() * 0.49, random() * 3.14);
  }
  for (let i = 0; i < 810; i++) {
    const z = random() * 192 - 99,
      x = 2 + random() * 47;
    if (z < 39 && z > -43) continue;
    const r = 0.21 + random() ** 2 * 3.21;
    slab(x, z, 1.34 * r, r * 0.65, r, 0.14, 1.12);
  }
  for (let i = 0; i < 524; i++) {
    const j = i % 2 ? -1 : 1;
    const x = 1500 + j * (4.9 + random() * 14),
      z = -906.2 - random() * 19.7;
    const r = 0.49 + random() ** 2 * 1.77;
    slab(x, z, r * 1.13, r * (0.52 + 0.49 * random()), r, 0.12);
  }
  for (const [cx, cz, r, h, num] of [
    [1500, -962, 22, 8, 225],
    [1450, -1021, 12, 3, 79],
    [1421, -1183, 11, 5, 94],
  ]) {
    for (let i = 0; i < num; i++) {
      const x = cx + (random() - 0.5) * r * 2,
        z = cz - random() * h;
      const scale = 1.3 + random() ** 2 * 3.45;
      slab(x, z, scale * 1.48, scale * (0.76 + random()), scale * 0.81, 0.12);
    }
  }
  for (const [k, list] of stores) {
    const mesh = new T.InstancedMesh(geo, mat, list.length);
    mesh.name = '崩积层 · 岩台 ' + k;
    list.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color);
    });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.grounded = true;
    scene.add(mesh);
  }
}

// A raised flagstone forecourt, screen walls, lanterns and stone corner finials.
export function courtyard(g, m) {
  const { at, box, pillar, oval, tube, flush } = g;
  const { lamp } = joinery(g, m);
  const random = seedRandom(205);
  function paving(cx, cz, y, w, d) {
    const nx = Math.ceil(w / 1.86),
      nz = Math.ceil(d / 1.13);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = cx + w * ((i + 0.5) / nx - 0.5),
          z = cz + d * ((j + 0.5) / nz - 0.5);
        if (nearest(x, z, 2.18)) continue;
        box(m.paving[Math.floor(random() * 4)], x, y - 0.164, z, w / nx - 0.013, 0.318, d / nz - 0.016);
      }
  }
  paving(1500, -941, 560.565, 46.3, 28);
  paving(1500, -895.7, 539.93, 34, 20.9);
  paving(1450, -1014.4, 601.984, 21, 9.6);
  paving(1421, -1172, 732.47, 22, 12.7);
  paving(1536, -1321, 816.03, 12, 10);
  for (let j = 0; j <= 15; j++) {
    const a = -0.56 * Math.PI + j * 0.0746 * Math.PI,
      x = 1536 + Math.sin(a) * 6.25,
      z = -1320.3 - 6.25 * Math.cos(a);
    const y = 815.97;
    pillar(m.stoneRail, x, y + 0.41, z, 0.119, 0.094, 1.31, 8);
    oval(m.stoneRail, x, y + 1.08, z, 0.132, 0.117, 0.132);
    if (j) {
      const b = a - 0.0746 * Math.PI;
      for (const k of [0.51, 0.89]) {
        const p = [1536 + Math.sin(b) * 6.25, y + k, -1320.3 - 6.25 * Math.cos(b)];
        tube(m.iron, [p, [(p[0] + x) / 2, y + k - 0.155, (p[2] + z) / 2], [x, y + k, z]], 0.024);
        if (k > 0.7) {
          for (let n = 0; n < 4; n++) {
            const u = random(),
              L = 0.18 + 0.28 * random(),
              vx = p[0] + u * (x - p[0]),
              vz = p[2] + u * (z - p[2]);
            const top = y + k - 0.31 * Math.min(u, 1 - u);
            g.sheet(m.lacquer, 1, 6, (s, t) => [
              vx + (s - 0.5) * 0.058 + 0.044 * Math.sin(4 * t),
              top - L * t,
              vz + 0.14 * t + 0.026 * Math.cos(8 * t),
            ]);
          }
        }
      }
    }
  }
  for (const sign of sides) {
    box(m.wall, 1500 + sign * 16.82, 557.11, -926.8, 13.05, 7.86, 0.59);
    box(m.cap, 1500 + sign * 16.82, 561.12, -926.8, 13.22, 0.21, 0.83);
    for (let i = 0; i < 8; i++) {
      const x = 1500 + sign * (7.48 + i * 2);
      box(m.lacquer, x, 561.34, -927, 0.132, 1.54, 0.123);
      box(m.paint, x, 562.115, -927, 0.146, 0.097, 0.156);
    }
    for (const h of [0.45, 0.91, 1.25])
      box(m.lacquer, 1500 + sign * 14.54, 560.61 + h, -927, 14.16, 0.108, 0.121);
    for (const x of [6.01, 8.65]) {
      const a = 1500 + sign * x;
      pillar(m.lacquer, a, 562.16, -940.7, 0.092, 0.086, 3.74);
      box(m.frame, a, 563.98, -940.7, 1.09, 0.091, 0.081);
      for (let i = 0; i < 4; i++) lamp(a - sign * 0.408, 563.96 - i * 0.674, -940.68, 1.11);
    }
    // Sloping red retaining walls flank the 103 steps.
    for (let i = 0; i < 12; i++) {
      const x = 1500 + sign * (4.1 + i * 1.31);
      box(m.wall, x, 555.82, -925.88, 1.316, 9.17, 0.81);
    }
    for (const [cx, cz, y] of [
      [1450, -1016, 602],
      [1421, -1175, 732.53],
    ]) {
      box(m.wall, cx + sign * 7.69, y + 0.61, cz, 4.13, 1.62, 0.39);
      box(m.tile, cx + sign * 7.69, y + 1.46, cz, 4.27, 0.145, 0.57);
      at(cx + sign * 6.32, y, cz + 0.42, 0, () => {
        pillar(m.stoneRail, 0, 0.24, 0, 0.453, 0.368, 0.5, 8);
        pillar(m.pine, 0, 2.1, 0, 0.122, 0.078, 3.71, 8);
        box(m.timber, 0, 3.91, 0, 1.35, 0.082, 0.07);
        for (let j = 0; j < 4; j++) lamp(0.42, 3.97 - j * 0.68, 0, 1.1);
      });
    }
  }
  // The rear cliff follows the courtyard retaining wall with a deep overhang.
  for (let j = 0; j < 135; j++) {
    const x = 1476 + random() * 48,
      z = -955.64 - random() * 3.13;
    const y = 560.32 + random() * 13;
    const r = 0.58 + random() * 1.6;
    const c = random() < 0.46 ? m.edge : m.weathered;
    const dx = 1.03 + r * 1.28;
    box(c, x, y, z, dx, r, 1.6, (random() - 0.32) * 0.27);
  }
  box(m.weathered, 1500, 565.8, -957.62, 44.53, 16.48, 4.07);
  flush('恒山庙群 · 石院与灯笼');
}
