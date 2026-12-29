import * as T from 'three';
import { noise, seedRandom, smooth, clamp } from './height.js';
import { levelAt } from './terrain.js';

// Upper beds overhang a recess. Height fields alone cannot express the
// negative slope above the monastery, so this second surface folds back
// inside the surrounding terrain on all four edges.
function bed(u, y) {
  const s = y - u * 0.217 + noise(u * 0.033, y * 0.023) * 1.6 + 0.13 * noise(u * 0.29, y * 0.52);
  const v = u + y * 0.164 + 1.73 * noise(u * 0.036, s * 0.03) + 0.26 * noise(u * 0.35, y * 0.18);
  const joint = Math.abs(noise(v * 0.184, s * 0.036));
  const fault = Math.abs(noise(v * 0.018, s * 0.33));
  const ledge = noise(v * 0.046, s * 0.158);
  const cuts = 0.91 * smooth(0.024, 0.182, joint) + 1.29 * smooth(0.014, 0.227, fault);
  const flake = noise(v * 0.22, s * 0.914) * 0.31 + 0.15 * noise(v * 1.43, s * 0.346);
  const broken = 2.38 * noise(v * 0.072, s * 0.043) + 1.26 * ledge + cuts + flake;
  const shelter = smooth(23, 30, s) * (1 - smooth(48, 54, s));
  const lip = smooth(48, 56, s) * (1 - smooth(65, 92, s));
  const overhang = 3.38 * noise(u * 0.032, s * 0.03) + 8.6 * lip - 1.7;
  const outer = overhang + broken + 1.35 * noise(u * 0.35, s * 0.22);
  const recessed = -1.46 + 0.57 * broken + 0.26 * ledge;
  const turn = Math.max(smooth(51, 91, Math.abs(u)), smooth(97, 147, y));
  const face = outer * (1 - shelter) + recessed * shelter;
  const x = face - 57 * turn;
  const tone =
    (0.68 + 0.157 * cuts + 0.099 * ledge + 0.14 * flake + 0.093 * noise(u * 0.16, y * 0.059)) *
    (1 - 0.22 * shelter);
  return { x, tone, s };
}
export function cliffFace(z, y) {
  return bed(-z, y).x;
}
export function canyon(scene, g, m, height, obstacles) {
  const random = seedRandom(4429),
    pos = [],
    uv = [],
    tint = [],
    indices = [];
  const cols = 636,
    rows = 476;
  for (let j = 0; j <= rows; j++) {
    const y = -2 + (154 * j) / rows;
    for (let i = 0; i <= cols; i++) {
      const u = -91 + (182 * i) / cols;
      const b = bed(u, y),
        k = pos.length / 3;
      const lith = noise(b.s * 0.29, u * 0.019);
      const stain = noise(u * 0.213, y * 0.029);
      const shadow = 0.69 + 0.27 * smooth(0.13, 0.83, b.tone);
      const fade = b.tone * shadow * (1 + 0.09 * stain);
      const hide = smooth(98, 146, y) + smooth(58, 90, Math.abs(u));
      const py = y - clamp(hide) * Math.max(0, y - height(b.x, -u) + 4);
      pos.push(b.x, py, -u);
      uv.push((u + 0.18 * y) / 11.2, b.s / 8.53);
      tint.push(
        clamp(fade * (1.01 + 0.09 * lith)),
        clamp(fade * (0.865 + 0.045 * lith)),
        clamp(fade * (0.756 - 0.07 * lith)),
      );
      if (i && j) indices.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
    }
  }
  const geom = new T.BufferGeometry();
  for (const [key, data, stride] of [
    ['position', pos, 3],
    ['color', tint, 3],
    ['uv', uv, 2],
  ])
    geom.setAttribute(key, new T.Float32BufferAttribute(data, stride));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  const mat = m.weathered.clone();
  mat.name = '翠屏峰 · 倾斜岩层';
  mat.vertexColors = true;
  mat.color.setHex(0xfff9ef);
  const mesh = new T.Mesh(geom, mat);
  mesh.name = mat.name;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.landmark = true;
  scene.add(mesh);
  const { at, box, panel, flush } = g;
  // A separate engraved panel fitted to the recessed rock avoids Z-fighting
  // on the individual cracks of the sloping bed.
  at(1.46, 34.13, 35.09, Math.PI / 2, () => {
    box(m.weathered, 0, 0, -1.19, 7.69, 2.74, 2.46, 0.049);
    panel(m.lettering('天下巨觀'), 0, 0, 0.056, 7.12, 1.86);
  });
  obstacles.push([-2.3, 31.2, 1.57, 39.2, 35.75]);
  const b = new T.IcosahedronGeometry(1, 0);
  b.setIndex(Array.from({ length: b.attributes.position.count }, (_, i) => i));
  // Broken slabs on the undercut face and scree margin.
  for (let n = 0; n < 1780; n++) {
    const u = random() * 95 - 46;
    const y = 2 + random() * 87;
    if ((y > 27 && y < 56) || (u < -26 && y < 43)) continue;
    const x = bed(u, y).x;
    if (x < -10 || y < height(x, -u) - 0.8) continue;
    const r = 0.14 + random() ** 2 * 1.76;
    at(x - 0.16 * r, y, -u, Math.PI / 2, () =>
      g.add(
        random() < 0.31 ? m.edge : m.weathered,
        b,
        0,
        0,
        0,
        1.44 * r,
        r * 0.48,
        0.78 * r,
        0.24 + (random() - 0.5) * 0.16,
      ),
    );
  }
  flush('金龙峡 · 裂隙与题刻');
  const pond = new T.PlaneGeometry(68, 91, 100, 133).rotateX(-Math.PI / 2);
  const p = pond.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, 0.013 * noise(x * 0.7, z * 2.64) + 0.021 * noise(x * 0.27, z * 1.36));
  }
  pond.computeVertexNormals();
  const pool = new T.Mesh(
    pond,
    new T.MeshStandardMaterial({ color: 0x56756b, roughness: 0.174, metalness: 0.21 }),
  );
  pool.name = '金龙峡 · 水面';
  pool.position.set(78, 0, -6);
  scene.add(pool);
}
