// On-foot slope pacing, snow drag, stamina, warmth.
import { elevationToY, terrainSlopeDeg } from '../world/basin-heightfield-terrain.js';
import { snowDepthAt } from '../world/freeze-line-drops-every-minute.js';
import { guardFootPosition } from './collision-and-cliff-guard.js';

const { abs, cos, hypot, max, min, sin } = Math;

export function stepCourierOnFoot(s, inp, dt) {
  const c = s.courier; const px = c.x; const pz = c.z; const u = s.ownedUpgrades;
  const cr = u.has('steel-crampons'); const pk = u.has('thermal-parka'); const pl = u.has('trekking-poles');
  c.yaw += (+inp.right - +inp.left) * 2.25 * dt;
  const mv = +inp.forward - +inp.backward;
  const sl = terrainSlopeDeg(c.x, c.z);
  const sn = snowDepthAt(c.x, c.z, s.frostElevation);
  const sp = !!inp.sprint && c.staminaPct > 12;
  c.speedMs = mv * (sp ? 7.4 : 4.8) * max(0.45, 1 - max(0, sl - 12) * (cr ? 0.011 : 0.02)) * max(0.55, 1 - sn * (pl ? 0.2 : 0.36));
  c.climbing = sl > 24 && abs(mv) > 0.1;
  c.x += sin(c.yaw) * c.speedMs * dt; c.z += -cos(c.yaw) * c.speedMs * dt;
  const g = guardFootPosition(c, px, pz, cr);
  c.elevM = g.elevM; c.y = elevationToY(g.elevM);
  const d = hypot(c.x - px, c.z - pz);
  s.stats.distanceWalkedM += d;
  if (d > 0.01) c.stridePhase += d * 1.65;
  const dr = (sp ? 10.5 : 0) + (c.climbing ? 6.5 : 0);
  c.staminaPct = dr > 0 ? max(0, c.staminaPct - dr * dt) : min(100, c.staminaPct + 14 * dt);
  c.warmthPct = c.elevM > s.frostElevation
    ? max(15, c.warmthPct - ((pk ? 1.1 : 2.6) + sn * 1.4) * dt)
    : min(100, c.warmthPct + 6.5 * dt);
}
