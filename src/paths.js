import * as T from 'three';

// Each survey-inspired path is independently graded in metres. The deck
// stations are shared by the tread meshes, terrain cuts and walking camera.
const gorge = [
  [45, 3, -25],
  [38, 4, 0],
  [34, 7, 26],
  [31, 12.4, 45],
  [26, 16.1, 53],
  [20, 19.2, 55],
  [13, 23.4, 51],
  [8.2, 27.8, 43],
  [7.5, 31.5, 35],
  [7.5, 32.2, 32],
  [7.5, 32.2, 26],
  [7.5, 32.2, 19],
  [7.5, 35.2, 11.7],
  [7.5, 35.2, 8.9],
  [7.5, 35.2, 5.5],
  [7.5, 38.2, 0.48],
  [7.5, 38.2, -1.3],
  [7.5, 40.75, -8.6],
  [7.5, 40.75, -12.4],
  [7.5, 40.75, -19.5],
];
const shrine = [
  [1464, 473, -761],
  [1462, 474, -786],
  [1444, 483, -804],
  [1451, 488, -820],
  [1480, 493, -838],
  [1494, 497, -855],
  [1482, 503, -869],
  [1449, 514, -879],
  [1443, 520, -891],
  [1458, 528, -903],
  [1476, 530, -885],
  [1491, 537.5, -881],
  [1500, 540, -885],
  [1500, 540, -895],
  [1500, 540, -906],
  [1500, 560.6, -926.6],
  [1500, 560.6, -932],
  [1500, 560.6, -938],
];
const summit = [
  [1500, 560.6, -938],
  [1488, 560.6, -938],
  [1474, 561.9, -940],
  [1457, 571, -955],
  [1429, 584, -967],
  [1419, 593, -979],
  [1430, 600, -992],
  [1464, 602.2, -1008],
  [1476, 607, -1019],
  [1456, 619, -1027],
  [1415, 636, -1033],
  [1401, 646, -1045],
  [1411, 656, -1056],
  [1456, 671, -1063],
  [1479, 678, -1080],
  [1468, 687, -1091],
  [1416, 705, -1104],
  [1393, 715, -1114],
  [1395, 721, -1137],
  [1412, 730, -1152],
  [1439, 738, -1161],
  [1463, 743, -1169],
  [1482, 751, -1185],
  [1451, 763, -1207],
  [1448, 768, -1225],
  [1488, 775, -1241],
  [1516, 783, -1258],
  [1501, 792, -1272],
  [1513, 800, -1288],
  [1543, 808, -1297],
  [1546, 813, -1307],
  [1536, 816.1, -1317],
];
function route(points, id) {
  const path = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.32,
  );
  const stations = [],
    anchors = [];
  const end = points.length - 1;
  for (let i = 0; i < end; i++) {
    anchors.push(stations.length);
    const a = points[i],
      b = points[i + 1],
      stairs = id === 1 && i === 14;
    const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const count = stairs
      ? 103
      : Math.max(Math.ceil(span / (id === 0 ? 0.284 : 0.338)), Math.ceil((b[1] - a[1]) / 0.195));
    const rises = stairs ? 103 : Math.round((b[1] - a[1]) / 0.171);
    // Space risers uniformly along each flight even where the curve slows.
    const lut = [0];
    let prev = path.getPoint(i / end);
    for (let j = 1; j <= 100; j++) {
      const q = path.getPoint((i + j / 100) / end);
      lut.push(lut[j - 1] + q.distanceTo(prev));
      prev = q;
    }
    let k = 0;
    for (let j = 0; j < count; j++) {
      const d = (lut[100] * j) / count;
      while (lut[k + 1] < d) k++;
      const s = (k + (d - lut[k]) / (lut[k + 1] - lut[k])) / 100;
      const p = path.getPoint((i + s) / end);
      const y = a[1] + (rises ? Math.round((rises * j) / count) / rises : 0) * (b[1] - a[1]);
      stations.push({ x: p.x, z: p.z, y, part: i });
    }
  }
  anchors.push(stations.length);
  const [x, y, z] = points[end];
  stations.push({ x, y, z, part: end });
  for (let i = 0; i < stations.length; i++) {
    const p = stations[i],
      a = stations[Math.max(i - 1, 0)],
      b = stations[Math.min(i + 1, stations.length - 1)];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    p.dx = (b.x - a.x) / len;
    p.dz = (b.z - a.z) / len;
    p.w = id === 0 ? 1.37 : id === 1 ? 1.77 : 1.55;
    p.hanging = id === 0 && p.part >= 9;
    p.id = id;
  }
  const walk = stations.map((p) => [p.x, p.y, p.z]);
  return { stations, walk, anchors, point: (i) => walk[anchors[i]] };
}
export const tracks = [gorge, shrine, summit].map(route);
const grid = new Map();
const key = (x, z) => Math.floor(x / 8) * 8192 + Math.floor(z / 8);
for (const { stations } of tracks)
  for (const p of stations) {
    const id = key(p.x, p.z);
    if (!grid.has(id)) grid.set(id, []);
    grid.get(id).push(p);
  }
export function nearest(x, z, r = 8) {
  if (!(x > -6 && x < 56 && z > -34 && z < 65) && !(x > 1377 && x < 1565 && z > -1332 && z < -750))
    return null;
  let q = null,
    d2 = r * r;
  const id = key(x, z);
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const items = grid.get(id + i * 8192 + j);
      if (!items) continue;
      for (const p of items) {
        const dd = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (dd < d2) {
          q = p;
          d2 = dd;
        }
      }
    }
  return q ? { p: q, d: Math.sqrt(d2) } : null;
}
export function walkwayHeight(x, z) {
  const hit = nearest(x, z, 1.85);
  return hit && hit.d <= hit.p.w ? hit.p.y : null;
}
