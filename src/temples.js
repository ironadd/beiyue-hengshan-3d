import * as T from 'three';
import { sides } from './geometry.js';
import { joinery } from './architecture.js';
import { levelAt } from './terrain.js';
import { tracks } from './paths.js';
import { seedRandom } from './height.js';

// Local north is +u and local east is +v. The timber balconies stand free
// of the wall, while each transverse joist runs deep into its rock socket.
export function hangingTemple(g, m, height, obstacles) {
  const { box, pillar, at, panel, oval, tube, flush } = g;
  const { hall, roof, story, balcony } = joinery(g, m);
  const random = seedRandom(465);
  const ground = (u, v) => levelAt(v, -u, height);
  const east = (fn) => at(0, 0, 0, Math.PI / 2, fn);
  const envelope = (u, v, w, d, top) =>
    obstacles.push([v - d * 0.5, -u - w * 0.5, v + d * 0.5, -u + w * 0.5, top]);
  const buriedWall = (u, v, w, d, top) => {
    box(m.base, u, (top + 2) * 0.5, v, w, top - 2, d);
    // Stagger the heavily weathered rubble coursing beneath the red terrace.
    for (let j = 0; j < 43; j++) {
      const y = top - 0.223 - j * 0.429;
      let x = u - w * 0.5;
      while (x < u + w * 0.5 - 0.05) {
        const len = Math.min(0.57 + random() * 0.88, u + w * 0.5 - x);
        if (y > ground(x, v + d * 0.5) - 0.5)
          box(
            random() < 0.53 ? m.weathered : m.edge,
            x + len * 0.5,
            y,
            v + d * 0.5,
            len - 0.024,
            0.402,
            0.136 + random() * 0.1,
            (random() - 0.5) * 0.036,
          );
        x += len;
      }
    }
    box(m.wall, u, top - 0.387, v, w + 0.17, 0.803, d + 0.28);
    box(m.cap, u, top + 0.047, v, w + 0.24, 0.108, d + 0.38);
  };
  east(() => {
    buriedWall(-20.65, 3.86, 22.64, 9.93, 32.02);
    buriedWall(-33.36, 3.91, 2.79, 9.73, 30.5);
    for (let i = 0; i < 9; i++) {
      const u = -32.0 - i * 0.78;
      const rise = 30.97 - i * 0.31;
      box(m.base, u, rise * 0.5, 4.32, 0.824, rise, 8.25);
    }
    box(m.wall, -25.39, 32.57, 8.74, 13.15, 0.79, 0.217);
    box(m.cap, -25.39, 33.03, 8.74, 13.2, 0.136, 0.266);
    envelope(-19.3, 2.7, 21, 6.54, 32.2);
    box(m.wall, -19.23, 32.82, 1.79, 20.9, 1.33, 8.22);
    for (const u of [-26.83, -11.72]) {
      box(m.wall, u, 33.32, 3.88, 3.76, 2.32, 4.21);
      box(m.cap, u, 34.52, 3.88, 4.21, 0.17, 4.41);
      oval(m.dark, u, 33.33, 5.995, 0.466, 0.466, 0.047);
      for (let i = -2; i <= 2; i++)
        box(m.frame, u + i * 0.127, 33.34, 6.037, 0.037, 0.8 - 0.056 * i * i, 0.041);
      hall(u, 34.59, 3.74, 3.08, 3.35, 2.42, 1, u < -20 ? '鼓楼' : '钟楼', m.gold, {
        open: true,
        lanterns: false,
      });
      if (u > -20) {
        at(u, 36.98, 3.75, 0, () =>
          g.turn(
            m.brass,
            [
              [0.12, 0],
              [0.38, -0.22],
              [0.44, -0.61],
              [0.485, -1.14],
              [0.57, -1.19],
              [0.56, -1.26],
              [0.44, -1.26],
            ],
            14,
          ),
        );
      } else {
        oval(m.lacquer, u, 35.96, 3.95, 0.57, 0.57, 0.51);
        oval(m.paint, u, 35.96, 4.36, 0.48, 0.48, 0.13);
        box(m.timber, u, 35.31, 3.95, 1.26, 0.24, 0.85);
      }
      envelope(u, 3.73, 4.82, 4.39, 39.3);
    }
    hall(-19.25, 33.46, 2.67, 10.79, 4.17, 2.98, 5, '三佛殿', m.tile);
    envelope(-19.25, 2.67, 13, 5.66, 38.69);
    at(-19.24, 33.41, 2.7, 0, () => balcony(10.93, 6.23));
    box(m.wall, -29.11, 32.83, 2.07, 1.37, 1.39, 7.8);
    // Three short storeys step back towards the cliff and overlap at the eaves.
    function tower(u, y, w, labels) {
      for (let j = 0; j < 3; j++) {
        const py = y + j * 3,
          cx = 2.95 - j * 0.2,
          fw = w - j * 0.68;
        at(u, py, cx, 0, () => {
          balcony(fw + 0.74, 6.04 - j * 0.104);
          story(fw, 4.28 - j * 0.13, 2.72, j === 0 ? 5 : 3, labels[j], { lanterns: j > 0 });
          roof(2.825, fw + 1.86, 6.19, j === 2 ? 1.63 : 0.878, m.gold);
          for (let k = -2; k <= 2; k++) {
            box(m.frame, (k * fw) / 4, -0.196, 0, 0.17, 0.23, 6.34);
            box(m.paint, (k * fw) / 4, -0.196, 3.187, 0.12, 0.17, 0.036);
          }
        });
      }
      envelope(u, 2.52, w + 1.92, 6.95, y + 11.12);
    }
    tower(-4.58, 35.2, 7.98, ['纯阳宫', '三官殿', '雷音殿']);
    tower(14.22, 40.75, 7.47, ['四佛殿', '三圣殿', '三教殿']);
    for (const [u, y] of [
      [2.37, 38.56],
      [7.31, 40.03],
    ]) {
      hall(u, y, 1.43, 3.55, 2.94, 2.37, 1, u < 5 ? '石窟阁' : '真武阁', m.tile, { lanterns: false });
      box(m.frame, u, y - 0.11, 1.3, 3.97, 0.21, 5.29);
      envelope(u, 1.5, 5.16, 4.28, y + 4.01);
    }
    flush('翠屏峰 · 一院两楼');
    const p = tracks[0];
    for (let i = p.anchors[11]; i < p.stations.length; i += 4) {
      const { y, z } = p.stations[i],
        u = -z;
      // Exposed joist ends, iron straps and short knee braces.
      box(m.timber, u, y - 0.32, 3.24, 0.203, 0.237, 11.79);
      box(m.lacquer, u, y - 0.32, 9.01, 0.218, 0.248, 0.072);
      box(m.paint, u, y - 0.32, 9.15, 0.133, 0.156, 0.034);
      if (u > -0.1 && u < 10.3)
        tube(
          m.frame,
          [
            [u, y - 1.35, 4.21],
            [u, y - 0.37, 8.07],
          ],
          0.078,
          6,
        );
    }
    const shoes = [];
    for (const [u, v] of [
      [-9.22, 8.51],
      [-7.75, 5.8],
      [-6.2, 8.36],
      [-4.47, 5.83],
      [-3.27, 8.38],
      [-1.35, 5.7],
      [-0.25, 8.3],
      [2.1, 6.16],
      [3.65, 8.43],
      [7.4, 6.3],
      [9.72, 8.41],
      [10.48, 5.75],
      [11.93, 8.37],
      [12.99, 5.73],
      [14.27, 8.41],
      [15.78, 5.86],
      [17.33, 8.4],
      [18.48, 8.41],
    ]) {
      const upper = p.stations.filter(s=>s.hanging).reduce((q, s) => (Math.abs(s.z + u) < Math.abs(q.z + u) ? s : q));
      const top = v < 6 && u > 9 ? 40.45 : v < 6 && u < 0 ? 34.95 : upper.y - 0.217;
      const x = u + (random() - 0.5) * 0.56,
        q = v + (random() - 0.5) * 0.29;
      const foot = ground(x, q),
        base = foot - 0.78;
      if (base > top - 0.4) continue;
      shoes.push([q, base, -x]);
      // Each shoe is embedded into the exact NW/SW/NE ground triangle.
      box(m.edge, x, foot - 0.42, q, 0.614, 1.36, 0.567);
      box(m.weathered, x, foot + 0.261, q, 0.513, 0.163, 0.472);
      pillar(m.iron, x, foot + 0.38, q, 0.14, 0.138, 0.128, 9);
      tube(
        m.frame,
        [
          [x, base, q],
          [u, top, v],
        ],
        [0.102, 0.076],
        8,
      );
      for (const y of [top - 0.14, top - 0.36]) pillar(m.iron, u, y, v, 0.104, 0.104, 0.054, 7);
      box(m.timber, u, top - 0.08, v, 0.57, 0.15, 0.32);
      box(m.frame, u, top - 0.039, 3.86, 0.161, 0.207, 9.69);
    }
    g.flush('半插飞梁 · 铁箍与支木');
    g.shoes = shoes;
  });
  // The ledge inscription is set against its own pale weathered boulder.
  const bx = 22.3,
    bz = 4.6,
    y = levelAt(bx, bz, height);
  at(bx, y, bz, Math.PI / 2, () => {
    const b = new T.DodecahedronGeometry(1, 1);
    const pos = b.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        h = pos.getY(i),
        z = pos.getZ(i);
      pos.setXYZ(i, x + 0.09 * h, h - 0.12 * x, Math.min(0.59, z));
    }
    b.computeVertexNormals();
    b.setIndex(Array.from({ length: pos.count }, (_, i) => i));
    g.add(m.rock, b, 0, 2.13, 0, 3.72, 3.93, 3.68);
    panel(m.lettering('壯觀', 'rock', true), 0.48, 2.37, 2.188, 1.56, 3.53);
  });
  obstacles.push([bx - 3.2, bz - 3.5, bx + 2.3, bz + 3.5, y + 6.2]);
  flush('金龙峡 · 壮观题石');
}

export function beiyue(g, m, height, obstacles) {
  const { box, at, panel, pillar, tube, oval, flush } = g;
  const { hall, story, roof, balcony } = joinery(g, m);
  const rect = (x, z, w, d, y) => obstacles.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, y]);
  function shrine(x, y, z, w, d, h, n, label, tiles = m.tile) {
    box(m.base, x, y - 3.16, z, w + 1.67, 6.32, d + 1.77);
    hall(x, y, z, w, d, h, n, label, tiles, { simple: n <= 3 });
    rect(
      x,
      z,
      w + Math.min(2.93, h * 0.72),
      d + Math.min(2.34, h * 0.57),
      y + h + Math.min(h * 0.71, d * 0.39) + 1.2,
    );
  }
  // Front portal, flanked by the Azure Dragon and White Tiger halls.
  for (const s of sides) {
    shrine(1500 + 10.7 * s, 540, -900.6, 7.2, 4.97, 3.57, 3, s > 0 ? '青龙殿' : '白虎殿');
    box(m.wall, 1500 + 10.88 * s, 541.24, -893, 13.22, 2.58, 0.56);
    box(m.tile, 1500 + 10.88 * s, 542.6, -893, 13.48, 0.21, 0.93);
    rect(1500 + 10.88 * s, -893, 13.23, 0.69, 542.79);
  }
  at(1500, 540, -893, 0, () => {
    story(10.2, 4.05, 4.44, 3, '人天北柱', { open: true });
    roof(4.5, 12.68, 6.15, 2.54, m.jade);
    for (const s of sides) {
      box(m.wall, s * 3.723, 1.96, 0, 3.17, 4, 3.72);
      box(m.frame, s * 3.65, 1.72, 1.862, 1.79, 2.03, 0.081);
      for (let j = 0; j < 8; j++)
        box(m.lacquer, s * 3.65 + (j - 3.5) * 0.221, 1.73, 1.932, 0.071, 2.02, 0.066);
      rect(1500 + s * 3.723, -893, 3.27, 4.43, 546.82);
    }
  });
  flush('崇灵门 · 青龙白虎二殿');
  // Paired drum and bell towers stand above the 103 steps.
  for (const s of sides) {
    const x = 1500 + s * 9.29;
    box(m.wall, x, 554.42, -930.2, 6.28, 12.1, 6.24);
    box(m.stoneRail, x, 560.48, -930.2, 6.75, 0.276, 6.73);
    at(x, 560.62, -930.2, 0, () => {
      balcony(6.39, 6.26);
      story(5.16, 5.06, 3.02, 3, '', { open: true });
      roof(3.08, 7.24, 6.98, 1.68, m.tile);
      at(0, 3.33, 0, 0, () => story(4.25, 4.03, 2.86, 3, s > 0 ? '钟楼' : '鼓楼', { open: true }));
      roof(6.22, 6.43, 6.28, 2.26, m.tile);
      if (s > 0)
        at(0, 5.96, 0, 0, () =>
          g.turn(
            m.brass,
            [
              [0.15, 0],
              [0.65, -0.4],
              [0.74, -1.53],
              [0.91, -1.72],
              [0.81, -1.79],
            ],
            16,
          ),
        );
      else oval(m.ochre, 0, 4.56, 0, 1.14, 1.12, 0.98);
    });
    rect(x, -930.2, 7.32, 7.1, 569.4);
  }
  // The principal sanctuary has five bays, a side porch and a raised plinth.
  shrine(1500, 561.26, -947, 18.32, 9.3, 5.19, 5, '贞元殿', m.jade);
  box(m.paving[1], 1500, 560.29, -946, 24, 1.94, 13.9);
  for (let i = 0; i < 4; i++)
    box(m.stoneRail, 1500, 560.63 + i * 0.157, -939.24 - i * 0.32, 5.37, 0.18, 0.334);
  rect(1500, -940.02, 5.37, 1.35, 561.31);
  for (const s of sides) {
    shrine(1500 + s * 17.74, 560.58, -947.36, 6.53, 6.1, 4.17, 3, s === 1 ? '藏经楼' : '更衣楼');
    box(m.wall, 1500 + s * 22.46, 560.3, -946.71, 0.42, 4.78, 10.31);
    box(m.tile, 1500 + s * 22.46, 562.78, -946.71, 0.93, 0.22, 10.55);
  }
  // Retaining steps frame the central flight without narrowing its tread.
  for (let i = 0; i < 103; i++) {
    const z = -906 - (i + 0.5) * 0.2,
      y = 540 + (i + 1) * 0.2;
    for (const s of sides) {
      box(m.base, 1500 + s * 2.45, y - 0.84, z, 1.38, 1.68, 0.207);
      box(m.stoneRail, 1500 + s * 2.49, y - 0.094, z, 1.35, 0.187, 0.21);
    }
  }
  // Side pavilions have separate octagonal tiled caps and hanging lanterns.
  for (const s of sides) {
    at(1500 + s * 16.65, 565.14, -947.1, 0, () => {
      g.turn(
        m.gold,
        [
          [4.92, 0],
          [3.63, 0.31],
          [2.54, 0.89],
          [1.28, 1.81],
          [0.36, 2.91],
          [0.01, 3.24],
        ],
        8,
        Math.PI / 8,
      );
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * Math.PI) / 4;
        tube(
          m.jade,
          [
            [5.1, 0.38],
            [4.9, 0.09],
            [3.63, 0.38],
            [2.54, 0.96],
            [1.28, 1.88],
            [0.36, 2.98],
          ].map(([r, y]) => [r * Math.sin(a), y, r * Math.cos(a)]),
          0.116,
          7,
        );
      }
      pillar(m.brass, 0, 3.38, 0, 0.173, 0.106, 0.89);
      oval(m.brass, 0, 3.94, 0, 0.188, 0.25, 0.188);
    });
    at(1500 + s * 4.54, 560.43, -940.1, 0, () => {
      g.turn(
        m.iron,
        [
          [0.58, 0],
          [0.64, 0.31],
          [0.36, 0.35],
          [0.31, 0.81],
          [0.82, 1.04],
          [0.89, 1.55],
          [1.03, 1.63],
          [0.86, 1.7],
          [0.79, 1.49],
          [0.01, 1.42],
        ],
        18,
      );
      for (const side of sides)
        tube(
          m.brass,
          [
            [side * 0.68, 1.3, 0],
            [side * 1.02, 1.59, 0],
            [side * 1.11, 1.97, 0],
            [side * 0.91, 2.1, 0],
          ],
          0.06,
          7,
        );
    });
    rect(1500 + s * 4.54, -940.1, 2.24, 2.05, 562.55);
  }
  flush('北岳庙 · 钟鼓楼与贞元殿');
  shrine(1450, 602, -1016, 10.38, 6.17, 3.65, 3, '会仙府');
  shrine(1421, 732.52, -1175, 9.35, 5.83, 3.76, 3, '九天宫', m.jade);
  for (const [x, z, y, w] of [
    [1450, -1026, 601.86, 21],
    [1421, -1184, 732.4, 20],
  ]) {
    const a = new T.BoxGeometry(1, 1, 1, 23, 11, 8);
    const pos = a.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i),
        v = pos.getY(i),
        q = pos.getZ(i);
      pos.setXYZ(
        i,
        u + 0.038 * Math.cos(19 * q + v * 11),
        v + 0.071 * Math.sin(u * 18 + q * 23),
        q + 0.071 * Math.sin(u * 45 + v * 18) + 0.54 * Math.max(0, v) ** 1.55,
      );
    }
    a.computeVertexNormals();
    g.add(m.weathered, a, x, y + 3.93, z + 1.41, w, 14.75, 7.66);
    rect(x, z + 1.41, w + 1.7, 8.4, y + 11.76);
  }
  flush('后山 · 宫观与石窟');
  const top = 816.1;
  at(1536, top, -1321.7, 0, () => {
    box(m.base, 0, -0.36, 0, 6.32, 1.34, 2.81);
    box(m.edge, 0, 0.35, 0, 5.87, 0.22, 2.46);
    const crest = new T.BoxGeometry(4.87, 2.83, 1.31, 16, 5, 3),
      points = crest.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i),
        v = points.getY(i),
        z = points.getZ(i);
      if (v > 1.38)
        points.setY(i, v + 0.093 * Math.sin(x * 12.128) + 0.173 * Math.sin(x * 1.6) - 0.41 * (x / 2.44) ** 4);
      if (Math.abs(x) > 2.39) points.setX(i, x - 0.24 * x * Math.abs(v * 0.535) ** 4);
      if (z < 0) points.setZ(i, z + 0.161 * Math.cos(7.24 * x + 4.72 * v));
    }
    crest.computeVertexNormals();
    g.add(m.rock, crest, 0, 1.83, 0);
    panel(m.lettering('北岳恒山'), 0, 2.21, 0.663, 4.27, 1.04);
    panel(m.lettering('天峰岭', 'plaque'), 0, 1.08, 0.664, 1.69, 0.51);
    for (const s of sides) {
      pillar(m.stoneRail, 2.77 * s, 0.85, 0, 0.27, 0.217, 1.09);
      oval(m.stoneRail, 2.77 * s, 1.51, 0, 0.261, 0.25, 0.267);
    }
  });
  rect(1536, -1321.7, 6.37, 2.92, 819.51);
  flush('天峰岭 · 北岳题石');
}
