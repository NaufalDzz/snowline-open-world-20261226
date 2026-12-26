import * as T from '../../vendor/three.module.min.js';
import { mkMats } from './three-scene-and-renderer.js';
import { WORLD_HALF, terrainElevation, terrainHeight, terrainSlopeDeg } from '../world/basin-heightfield-terrain.js';
import { isWaterAt } from '../world/glacial-lake-and-river-bed.js';
import { ROAD_SEGMENTS, distanceToRoad } from '../world/road-network-and-passes.js';
import { SETTLEMENTS } from '../world/settlements-and-outposts.js';

const { cos, sin, hypot, floor } = Math;
const rnd = (i) => { const s = sin(i * 12.9898 + 78.233) * 43758.5453; return s - floor(s); };

function scatter(tries, max, off, mrg, maxE, maxSl, minR, sc) {
  const out = [];
  for (let i = 0; i < tries && out.length < max; i++) {
    const x = (rnd(i * 3 + off) * 2 - 1) * (WORLD_HALF - mrg); const z = (rnd(i * 3 + off + 1) * 2 - 1) * (WORLD_HALF - mrg);
    if (hypot(x + 306, z + 208) < 30 || hypot(x + 158, z - 228) < 28) continue;
    const e = terrainElevation(x, z);
    if (isWaterAt(x, z, e) || e < 932 || e > maxE || terrainSlopeDeg(x, z) > maxSl || distanceToRoad(x, z).distanceM < minR) continue;
    out.push([x, terrainHeight(x, z), z, sc(rnd(i * 3 + off + 2)), e]);
  }
  return out;
}

export function createForestsAndRocks(scene) {
  const g = new T.Group();
  const tr = scatter(2900, 1100, 1, 85, 1485, 28, 12, (u) => .82 + u);
  const rk = scatter(480, 130, 91, 105, 2200, 22, 14, (u) => 1.7 + u * 3.2);
  const chs = SETTLEMENTS.flatMap((s) => Array.from({ length: s.chalets }, (_, c) => {
    const a = (c / s.chalets) * 6.283 + .35; const r = 16 + (c % 2) * 14;
    const x = s.x + cos(a) * r; const z = s.z + sin(a) * r; return [x, terrainHeight(x, z) - 1.2, z, a + .5];
  }));
  const pls = ROAD_SEGMENTS.slice(0, 8).flatMap((s) => s.points.slice(0, -1).flatMap(([ax, az], i) => {
    const [bx, bz] = s.points[i + 1]; const l = hypot(bx - ax, bz - az) || 1;
    return [.25, .6].map((t) => {
      const x = ax + (bx - ax) * t - ((bz - az) / l) * 5.2; const z = az + (bz - az) * t + ((bx - ax) / l) * 5.2;
      return [x, terrainHeight(x, z), z];
    });
  }));
  const M = mkMats([[0x634127, .9], [0x1f5331, .84], [0xffffff, .82], [0xc3b39c, .9, 0, true], [0xf4ecdc, .8], [0xc64928, .66], [0xd93d26, .45]]);
  const ms = [
    [new T.CylinderGeometry(.42, .74, 7.6, 6), 0, tr], [new T.ConeGeometry(3.8, 9.6, 7), 1, tr], [new T.ConeGeometry(2.6, 8, 7), 2, tr],
    [new T.DodecahedronGeometry(1, 0), 3, rk], [new T.BoxGeometry(8.8, 7.6, 7), 4, chs],
    [new T.ConeGeometry(6.8, 4.6, 4), 5, chs], [new T.CylinderGeometry(.14, .14, 3.6, 6), 6, pls]
  ].map(([geo, mi, arr]) => new T.InstancedMesh(geo, M[mi], arr.length));
  ms[1].castShadow = ms[4].castShadow = true; const d = new T.Object3D(); const col = new T.Color();
  const put = (m, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => {
    d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
  };
  tr.forEach(([x, y, z, s, e], i) => {
    for (const [mi, dy] of [[0, .6], [1, 6.4], [2, 10.6]]) put(ms[mi], i, x, y + dy * s, z, 0, i * .7, 0, s);
    ms[2].setColorAt(i, col.setHex(e > 1365 ? 0x58888d : (i % 6 === 0 ? 0xc88e2e : (i % 3 ? 0x28693b : 0x3a7a46))));
  });
  rk.forEach(([x, y, z, s], i) => put(ms[3], i, x, y - s * .46, z, i * .3, i, .15, s * 1.2, s * .72, s));
  chs.forEach(([x, y, z, a], i) => { put(ms[4], i, x, y + 3.2, z, 0, a, 0, 1); put(ms[5], i, x, y + 8.9, z, 0, a + .785, 0, 1.12, 1, .94); });
  pls.forEach(([x, y, z], i) => put(ms[6], i, x, y + 1.4, z, 0, 0, 0, 1));
  g.add(...ms); scene.add(g);
  return { group: g, update(st) { g.visible = st.mode !== 'outpost'; } };
}
