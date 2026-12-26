// Lago Verde concave glacial basin and riverbeds.
const { atan2, cos, hypot, max, min, sin } = Math;
export const LAKE_LEVEL_M = 920;
export const LAKE_CENTER = { x: 22, z: 34 };
export const LAKE_RADII = { rx: 235, rz: 178 };

export const RIVER_BRANCHES = [
  ['spillway', 40, 56, [[-540, -575], [-430, -430], [-310, -270], [-185, -135], [-70, -35]]],
  ['vermilion', 44, 88, [[440, -470], [300, -310], [160, -155], [95, -55]]],
  ['outlet', 32, 46, [[35, 195], [65, 295], [120, 480], [215, 760], [330, 1080]]],
].map(([id, width, depthM, points]) => ({ id, width, depthM, points }));

export function distanceToSegment2D(px, pz, ax, az, bx, bz) {
  const dx = bx - ax; const dz = bz - az;
  const t = max(0, min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return hypot(px - ax - dx * t, pz - az - dz * t);
}

export function lakeFactorAt(x, z) {
  const dx = (x - 22) / 235; const dz = (z - 34) / 178;
  const d = hypot(dx, dz) - (0.12 * sin(atan2(dz, dx) * 2 + 0.5) + 0.06 * cos(dx * 2.3 - dz * 1.8));
  return d >= 1.48 ? 0 : max(0, min(1, (1.48 - d) / 1.48)) ** 1.25;
}

export function riverChannelCutM(x, z) {
  let m = 0;
  for (let b = 0; b < 3; b += 1) {
    const br = RIVER_BRANCHES[b]; const sp = br.width * 2;
    for (let i = 0; i < br.points.length - 1; i += 1) {
      const [ax, az] = br.points[i]; const [bx, bz] = br.points[i + 1];
      const d = distanceToSegment2D(x, z, ax, az, bx, bz);
      if (d < sp) { const u = 1 - d / sp; m = max(m, u * u * (3 - 2 * u) * br.depthM); }
    }
  }
  return m;
}

export const isWaterAt = (x, z, e) => e <= LAKE_LEVEL_M + 0.6 || lakeFactorAt(x, z) > 0.42;
