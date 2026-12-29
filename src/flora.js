import { canopy, crownMaterial } from './canopy.js';
import { nearest } from './paths.js';
import { pondDistance } from './height.js';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { levelAt } from './terrain.js';
import { seedRandom, noise } from './height.js';

// Branches are drawn once onto transparent cards. No photographic cutouts.
function needles(pine, random) {
  if (typeof document === 'undefined') return null;
  const image = document.createElement('canvas');
  image.width = 512;
  image.height = 768;
  const ctx = image.getContext('2d');
  ctx.translate(256, 768);
  ctx.scale(pine ? 0.85 : 0.57, pine ? 0.97 : 0.92);
  ctx.translate(-256, -768);
  function line(x, y, X, Y, width, c) {
    ctx.strokeStyle = c;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.stroke();
  }
  function tuft(x, y, r, light) {
    ctx.fillStyle = light ? '#f0f2c7' : '#aaaf98';
    ctx.beginPath();
    for (let q = 0; q < 13; q++) {
      const a = (6.283 * q) / 13,
        v = (0.55 + 0.65 * random()) * r;
      ctx.lineTo(x + v * Math.cos(a), y + v * 0.76 * Math.sin(a));
    }
    ctx.closePath();
    ctx.fill();
  }
  line(256, 768, 256, 60, 8, '#595349');
  if (pine) {
    for (let j = 0; j < 83; j++) {
      const sign = j % 2 ? 1 : -1,
        y = 640 - 7.42 * j,
        width = (0.42 + 0.56 * random()) * (18 + y * 0.356);
      const end = y + width * (random() * 0.23 - 0.075);
      line(256, y, 256 + sign * width, end, 3, '#635c4f');
      for (let b = 0; b < 26; b++) {
        const p = b / 26,
          x = 256 + p * width * sign,
          Y = y + p * (end - y);
        const run = sign * (0.9 - p * 0.38) * width * 0.35 * random();
        const rise = (random() - 0.73) * width * 0.32 - 8;
        line(x, Y, x + run, Y + rise, 2, '#989884');
        for (let k = 0; k < 7; k++)
          tuft(x + (run * k) / 7, Y + (rise * k) / 7, (3 + random() * 8) * (0.48 + y / 960), b > 14);
      }
    }
  } else {
    function branch(x, y, angle, len, r) {
      const X = x + Math.sin(angle) * len,
        Y = y - Math.cos(angle) * len;
      line(x, y, X, Y, r * 1.18, '#605749');
      if (r <= 1) {
        for (let q = 0; q < 13; q++)
          tuft(X + (random() - 0.5) * 54, Y + (random() - 0.5) * 40, 5 + random() * 10, Y < 410 && q > 9);
        return;
      }
      for (let k = -1; k < 2; k++)
        branch(X, Y, angle + k * 0.53 + random() * 0.48 - 0.24, len * (0.55 + 0.26 * random()), r - 1);
    }
    for (let i = 0; i < 7; i++) branch(256, 630 - i * 31, (random() - 0.5) * 1.75, 101 + random() * 26, 5);
  }
  const tex = new T.CanvasTexture(image);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function prototype(pine) {
  const planes = [];
  for (let i = 0; i < 3; i++) {
    const geo = new T.PlaneGeometry(pine ? 0.82 : 1.25, 1)
      .translate(0, 0.5, 0)
      .rotateY((i * 2 * Math.PI) / 3);
    for (let j = 0; j < 4; j++) geo.attributes.normal.setXYZ(j, 0, 0.98, 0.16);
    planes.push(geo);
  }
  return mergeGeometries(planes);
}
export function addFlora(scene, height) {
  const random = seedRandom(248132),
    matrix = new T.Matrix4(),
    v = new T.Vector3();
  const pine = new T.MeshLambertMaterial({
    map: needles(true, random),
    side: T.DoubleSide,
    alphaTest: 0.42,
  });
  const fir = new T.MeshLambertMaterial({
    map: needles(false, random),
    side: T.DoubleSide,
    alphaTest: 0.43,
  });
  // Two-sided foliage is lit by the canopy normal on both faces.
  for (const material of [pine, fir])
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(.12,1.,.16));',
      );
    };
  const shapes = [
    prototype(true),
    prototype(false),
    new T.IcosahedronGeometry(1, 1),
    new T.IcosahedronGeometry(1, 0),
    canopy(120855, true),
    canopy(43484),
  ];
  const rock = new T.MeshStandardMaterial({ roughness: 0.93, flatShading: true });
  const materials = [pine, fir, rock, rock, crownMaterial(), crownMaterial()];
  const piles = new Map();
  const add = (type, x, y, z, w, h, d, color) => {
    if (
      type < 2 &&
      (Math.hypot(x, z) < 112 ||
        (x > 1371 &&
          x < 1570 &&
          z < -740 &&
          z > -1370 &&
          (nearest(x, z, 17) || Math.hypot(x - 1500, z + 937) < 96 || Math.hypot(x - 1536, z + 1322) < 85)))
    ) {
      type += 4;
      color.multiplyScalar(1.19);
    }
    const key = [type, Math.floor(x / 600), Math.floor(z / 600)].join('.');
    if (!piles.has(key)) piles.set(key, { type, items: [] });
    matrix.makeRotationY(6.283 * random());
    if (type === 2 || type === 3) matrix.multiply(new T.Matrix4().makeRotationX((random() - 0.5) * 0.4));
    matrix.scale(v.set(w, h, d));
    matrix.setPosition(x, y, z);
    piles.get(key).items.push([matrix.clone(), color]);
  };
  function sanctuary(x, z) {
    return (
      (x > 1473 && x < 1527 && z > -969 && z < -879) ||
      (x > 1438 && x < 1473 && z > -1044 && z < -1009) ||
      (x > 1401 && x < 1439 && z > -1191 && z < -1164) ||
      Math.hypot(x - 1536, z + 1322) < 16
    );
  }
  for (let i = 0; i < 29000; i++) {
    let x, z;
    if (i < 9300) {
      x = 1230 + random() * 507;
      z = -653 - 777 * random();
    } else if (i < 11400) {
      x = -80 + random() * 305;
      z = random() * 383 - 230;
    } else {
      const a = Math.PI * 2 * random(),
        r = 263 + random() * 2750;
      x = 1040 + Math.cos(a) * r;
      z = -668 + Math.sin(a) * r;
    }
    const close = x < 230 && x > -108 && Math.abs(z) < 220;
    if (sanctuary(x, z) || nearest(x, z, 7.91)) continue;
    if (close && ((x < 47 && z > -59 && z < 55) || pondDistance(x, z) < 2.7 || (x < 105 && Math.abs(z) < 49)))
      continue;
    const y = levelAt(x, z, height);
    const grade = Math.hypot(height(x + 2, z) - y, height(x, z + 2) - y);
    if (grade > 2.9 || noise(x * 0.016, z * 0.022) < -0.46) continue;
    const size = (3.7 + 5.72 * random()) * (y > 763 ? 0.46 : close ? 0.77 : 1);
    const cone = random() < (close ? 0.22 : 0.73);
    const color = new T.Color().setHSL(
      0.17 + 0.11 * random(),
      0.21 + 0.23 * random(),
      0.23 + 0.19 * random(),
      T.SRGBColorSpace,
    );
    add(cone ? 0 : 1, x, y - size * 0.14, z, size * 1.08, size, size * 1.08, color);
  }
  for (let i = 0; i < 6200; i++) {
    const canyon = i < 2300;
    const x = canyon ? random() * 116 : 1370 + random() * 227,
      z = canyon ? random() * 157 - 76 : -676 - random() * 686;
    const size = 0.16 + random() ** 2 * 1.28;
    if (nearest(x, z, size * 1.86 + 2.55) || sanctuary(x, z)) continue;
    if (canyon && (x < 11 || pondDistance(x, z) < -0.6 || Math.hypot(x - 22.3, z - 4.6) < 3.85)) continue;
    const y = levelAt(x, z, height);
    if (y < 0) continue;
    const rock = random() < (canyon ? 0.52 : 0.31);
    const color = new T.Color().setHSL(
      rock ? 0.077 : 0.16 + 0.086 * random(),
      rock ? 0.13 : 0.36,
      rock ? 0.28 + 0.31 * random() : 0.24 + 0.17 * random(),
      T.SRGBColorSpace,
    );
    add(rock ? 3 : 1, x, y - size * 0.32, z, size * 1.33, size * (rock ? 0.73 : 1.23), size * 1.05, color);
  }
  // Close-up pine and shrub groups mask the raw cuts in the lower valley.
  for (let i = 0; i < 2910; i++) {
    const sector = i % 3;
    const x = sector === 0 ? random() * 33 : sector === 1 ? 1472 + random() * 56 : 1380 + random() * 203;
    const z =
      sector === 0 ? -61 + random() * 119 : sector === 1 ? -910 - random() * 52 : -957 - random() * 379;
    let size = sector === 0 ? 0.36 + random() ** 3 * 2.53 : 0.47 + random() ** 3 * 4.6;
    if (sector === 0) {
      if (x < 9.2 || Math.hypot(x - 22.3, z - 4.6) < 6.4) continue;
      if (z > 32 || z < -24) size *= 1.66;
    } else if (sanctuary(x, z)) continue;
    if (nearest(x, z, 2.6 + size * 0.87)) continue;
    const y = levelAt(x, z, height);
    if (y < 1.2) continue;
    const color = new T.Color().setHSL(
      0.152 + 0.111 * random(),
      0.32 + 0.13 * random(),
      0.245 + 0.194 * random(),
      T.SRGBColorSpace,
    );
    add(sector === 0 || size < 2.7 ? 1 : 0, x, y - size * 0.22, z, size * 1.47, size, size * 1.47, color);
  }
  for (const [x, z, size] of [
    [27, 30, 8],
    [23, 34, 9],
    [22, 38, 8],
    [23, 40, 10],
    [26, -29, 8],
    [38, -44, 9],
    [1495.3, -898, 6.35],
    [1504.97, -898, 7],
    [1486.17, -934, 6],
    [1515.18, -934, 7.4],
    [1441, -1012, 5],
    [1429.8, -1171, 5.9],
  ]) {
    add(
      x < 100 ? 1 : 0,
      x,
      levelAt(x, z, height) - size * 0.121,
      z,
      size * 1.15,
      size,
      size * 1.15,
      new T.Color(0x596c2b),
    );
  }
  for (const [key, { type, items }] of piles) {
    const mesh = new T.InstancedMesh(shapes[type], materials[type], items.length);
    mesh.name = '坡地 ' + key;
    mesh.userData.flora = true;
    items.forEach(([mat, c], i) => {
      mesh.setMatrixAt(i, mat);
      mesh.setColorAt(i, c);
    });
    mesh.computeBoundingSphere();
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    scene.add(mesh);
  }
  return (winter) => {
    const tone = winter ? 0.64 : 0;
    for (const m of materials) m.color.setScalar(1 + tone);
  };
}
