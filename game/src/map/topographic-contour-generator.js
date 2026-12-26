import { WORLD_HALF, terrainElevation } from '../world/basin-heightfield-terrain.js';
import { LAKE_LEVEL_M, RIVER_BRANCHES } from '../world/glacial-lake-and-river-bed.js';
import { ROAD_SEGMENTS } from '../world/road-network-and-passes.js';

let ca = null;
const { max, min, abs, hypot } = Math;
const S = [[920, 184, 210, 160], [1100, 220, 220, 180], [1360, 232, 204, 160], [1680, 224, 205, 184], [2120, 238, 235, 228]];
const cl = (v, a = 0, b = 1) => max(a, min(b, v));
export const worldToMap = (x, z, w, h) => ({ mx: ((x + WORLD_HALF) / (WORLD_HALF * 2)) * w, my: ((z + WORLD_HALF) / (WORLD_HALF * 2)) * h });

export function strokePath(c, pts, w, h, col, lw, dash = []) {
  if (!pts || pts.length < 2) return;
  c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash); c.beginPath();
  pts.forEach(([x, z], i) => { const p = worldToMap(x, z, w, h); (i ? c.lineTo : c.moveTo).call(c, p.mx, p.my); });
  c.stroke(); c.restore();
}

function rgb(e, sh) {
  if (e <= LAKE_LEVEL_M + .8) { const s = cl((e - 875) / 45); return [20 + s * 62, 144 + s * 68, 166 + s * 48]; }
  const i = S.findIndex((_x, k) => k < 4 && e <= S[k + 1][0]);
  const a = S[i < 0 ? 3 : i]; const b = S[i < 0 ? 4 : i + 1]; const t = cl((e - a[0]) / (b[0] - a[0])); const f = .86 + sh * .24;
  return [(a[1] + (b[1] - a[1]) * t) * f, (a[2] + (b[2] - a[2]) * t) * f, (a[3] + (b[3] - a[3]) * t) * f];
}

export function getTopographicBase() {
  if (ca) return ca;
  const sz = 400; const ev = new Float32Array(sz * sz); const sp = WORLD_HALF * 2; const st = sp / sz;
  for (let y = 0; y < sz; y++) {
    const z = ((y + .5) / sz) * sp - WORLD_HALF;
    for (let x = 0; x < sz; x++) ev[y * sz + x] = terrainElevation(((x + .5) / sz) * sp - WORLD_HALF, z);
  }
  const can = document.createElement('canvas'); can.width = can.height = sz;
  const c = can.getContext('2d'); const img = c.createImageData(sz, sz); const d = img.data;
  for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
    const i = y * sz + x; const e = ev[i]; const dx = x + 1 < sz ? e - ev[i + 1] : 0; const dz = y + 1 < sz ? e - ev[i + sz] : 0;
    const [r, g, b] = rgb(e, cl((dx + dz) / (st * .55), -1, 1)); let m = 1;
    if (e > LAKE_LEVEL_M + 1.5) {
      const gM = max(.8, hypot(dx, dz));
      m = 1 - max(cl(1 - abs((((e / 240) + .5) % 1) - .5) * 240 / (gM * 1.15)) * .36,
        cl(1 - abs((((e / 80) + .5) % 1) - .5) * 80 / (gM * .9)) * .16);
    }
    const k = i * 4; d[k] = min(255, r * m); d[k + 1] = min(255, g * m); d[k + 2] = min(255, b * m); d[k + 3] = 255;
  }
  c.putImageData(img, 0, 0); c.strokeStyle = '#17263414'; c.lineWidth = 1;
  for (let k = 1; k < 6; k++) { const p = (k / 6) * sz; c.beginPath(); c.moveTo(p, 0); c.lineTo(p, sz); c.moveTo(0, p); c.lineTo(sz, p); c.stroke(); }
  RIVER_BRANCHES.forEach((b) => strokePath(c, b.points, sz, sz, '#2aa8b8c4', 2.4));
  ROAD_SEGMENTS.forEach((s) => {
    if (s.tier !== 'shortcut') strokePath(c, s.points, sz, sz, s.tier === 'valley' ? '#36485280' : '#80582a88', s.tier === 'valley' ? 2.2 : 1.7);
  });
  return (ca = { canvas: can, size: sz, grid: sz, elevGrid: ev });
}
