// Warmth pressure and cold-rim feedback.
import { activePlayerPosition } from '../traversal/vehicle-dismount-and-handoff.js';
import { nearestWarmShelter } from '../discoveries/chimney-smoke-and-world-clues.js';

export function computeStormPressure(s, dt) {
  const a = activePlayerPosition(s);
  const abv = a.elevM - s.frostElevation;
  const sh = nearestWarmShelter(a.x, a.z);
  if (sh.inWarmZone && s.traversalMode === 'foot') {
    s.courier.warmthPct = Math.min(100, s.courier.warmthPct + 12 * dt);
  }
  const cold = abv <= -25 ? 0 : Math.max(0, Math.min(1, (abv + 25) / 220));
  const chill = s.traversalMode === 'foot'
    ? Math.max(0, (70 - s.courier.warmthPct) / 70)
    : 0;
  return {
    aboveFreezeM: Math.round(abv),
    isAboveFreeze: abv >= 0,
    coldVignette: Math.min(0.62, cold * 0.34 + chill * 0.28),
    nearShelter: sh.inWarmZone ? sh.emitter.name : null,
  };
}
