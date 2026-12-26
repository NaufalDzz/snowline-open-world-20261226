// Diegetic chalet chimney smoke emitters and warm shelter zones.
import { SETTLEMENTS } from '../world/settlements-and-outposts.js';
import { terrainHeight } from '../world/basin-heightfield-terrain.js';

export const CHIMNEY_EMITTERS = SETTLEMENTS.map((s, i) => ({
  id: `smoke-${s.id}`,
  name: s.name,
  x: s.x + (i % 2 === 0 ? 9 : -8),
  y: terrainHeight(s.x, s.z) + 6.8,
  z: s.z + (i % 3 === 0 ? -7 : 8),
  warmthRadiusM: 42,
}));

export function nearestWarmShelter(x, z) {
  let b = CHIMNEY_EMITTERS[0];
  let bd = Infinity;
  for (let i = 0; i < CHIMNEY_EMITTERS.length; i += 1) {
    const e = CHIMNEY_EMITTERS[i];
    const d = Math.hypot(e.x - x, e.z - z);
    if (d < bd) { bd = d; b = e; }
  }
  return { emitter: b, distanceM: Math.round(bd), inWarmZone: bd <= b.warmthRadiusM };
}
