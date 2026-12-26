// Domain-warped Alpine basin heightfield.
import { LAKE_LEVEL_M, lakeFactorAt, riverChannelCutM } from './glacial-lake-and-river-bed.js';

const { abs, acos, cos, exp, hypot, max, min, PI, sin } = Math;
export const WORLD_HALF = 1200;
export const LAKE_Y = (LAKE_LEVEL_M - 840) * 0.3;
const PADS = [
  [64, -142, 1265, 22, 88], [225, -190, 1280, 18, 56], [-296, -195, 1445, 22, 58],
  [195, 115, 975, 22, 54], [65, 295, 960, 18, 46],
];

export const elevationToY = (e) => (e - 840) * 0.3;
export const yToElevation = (y) => 840 + y / 0.3;
export const clampWorldCoord = (v) => max(-1180, min(1180, v));
const g2 = (dx, dz, s, h) => exp(-(dx * dx + dz * dz) / s) * h;

export function terrainElevation(x, z) {
  const r = hypot(x * 0.9, z - 40);
  const wx = x + 150 * sin(z * 0.0021 + 0.4) + 75 * cos(x * 0.0031 - z * 0.0017);
  const wz = z + 150 * cos(x * 0.0019 - 0.6) - 75 * sin(z * 0.0027 + x * 0.0015);
  const n1 = sin(wx * 0.0023 + wz * 0.0014) * cos(wx * 0.0012 - wz * 0.0025 + 0.8);
  const n2 = sin(wx * 0.0047 - wz * 0.0033 + 1.4) * 0.48 + cos(wx * 0.0081 + wz * 0.0059 - 0.9) * 0.22;
  const rg = ((1 - abs(n1)) * 145 + n2 * 82) * min(1, r / 240);
  const rm = min(1.25, r / 1180) ** 1.42 * 380 + max(0, (-z - 20) / 1180) * 280;
  const pk = g2(x + 360, z + 290, 18e4, 265) + g2(x - 520, z + 820, 22e4, 240)
    + g2(x + 620, z + 560, 22e4, 165) + g2(x - 40, z + 980, 22e4, 290)
    + g2(x + 260, z - 360, 14e4, 375) - g2(x - 490, z - 40, 26e4, 120);
  const lk = lakeFactorAt(x, z);
  let e = (955 + rm + pk + rg) * (1 - lk) + 872 * lk - riverChannelCutM(x, z) * (1 - lk * 0.85);
  for (let i = 0; i < 5; i += 1) {
    const [px, pz, pe, rIn, rOut] = PADS[i]; const d = hypot(x - px, z - pz);
    if (d < rOut) { const t = d <= rIn ? 1 : (rOut - d) / (rOut - rIn); e += (pe - e) * t * t * (3 - 2 * t); }
  }
  return max(860, min(2150, e));
}

export const terrainHeight = (x, z) => (terrainElevation(x, z) - 840) * 0.3;

export function terrainNormal(x, z, s = 4) {
  const nx = terrainHeight(x - s, z) - terrainHeight(x + s, z);
  const nz = terrainHeight(x, z - s) - terrainHeight(x, z + s);
  const l = hypot(nx, 2 * s, nz) || 1;
  return { x: nx / l, y: (2 * s) / l, z: nz / l };
}

export const terrainSlopeDeg = (x, z) => (acos(max(-1, min(1, terrainNormal(x, z).y))) * 180) / PI;

export function surfaceKindAt(x, z, f = 1420) {
  const e = terrainElevation(x, z);
  if (e <= LAKE_LEVEL_M + 1.5) return 'water';
  if (e >= f + 28) return 'deep-snow';
  if (e >= f - 16) return 'frost-ice';
  return terrainSlopeDeg(x, z) > 27 ? 'limestone' : (e < 1180 ? 'meadow' : 'gravel');
}
