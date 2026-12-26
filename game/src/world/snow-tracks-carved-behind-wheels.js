// Persistent wheel tracks and boot prints.
import { terrainElevation, terrainHeight } from './basin-heightfield-terrain.js';
import { snowDepthAt } from './freeze-line-drops-every-minute.js';

export function seedInitialSnowTracks(s, n = 26) {
  s.tracks.length = 0;
  const t = s.truck; const fx = Math.sin(t.yaw); const fz = -Math.cos(t.yaw);
  const pt = (k) => { const b = k * 1.45; const c = Math.sin(k * 0.11) * 1.8; return [t.x - fx * b - fz * c, t.z - fz * b + fx * c]; };
  for (let i = n; i >= 1; i -= 1) {
    const [x, z] = pt(i); const [nx, nz] = pt(i - 1); const e = terrainElevation(x, z);
    s.tracks.push({
      x, y: terrainHeight(x, z) + 0.08, z, yaw: Math.atan2(nx - x, -(nz - z)), width: 2.05, kind: 'truck',
      elevM: Math.max(e, s.frostElevation + 10), snow: Math.max(0.75, snowDepthAt(x, z, s.frostElevation)),
      alpha: Math.max(0.45, 1 - i / (n + 10)),
    });
  }
}

export function recordPlayerTrack(s) {
  if (s.traversalMode === 'glider') return;
  const tr = s.traversalMode === 'truck'; const a = tr ? s.truck : s.courier;
  if (Math.abs(a.speedMs) < 0.35) return;
  const last = s.tracks[s.tracks.length - 1];
  if (last && Math.hypot(a.x - last.x, a.z - last.z) < (tr ? 1.8 : 1.3)) return;
  const sn = snowDepthAt(a.x, a.z, s.frostElevation);
  s.tracks.push({
    x: a.x, y: terrainHeight(a.x, a.z) + 0.08, z: a.z, yaw: a.yaw, width: tr ? 2.05 : 0.45,
    kind: tr ? 'truck' : 'boot', elevM: terrainElevation(a.x, a.z), snow: sn, alpha: sn > 0.05 ? 0.92 : 0.65,
  });
  if (s.tracks.length > 260) s.tracks.shift();
}
