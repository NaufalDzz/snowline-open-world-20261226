// Proximity radar for all 144 discoveries.
import { ALL_DISCOVERIES, claimDiscovery } from './field-sketchbook-catalog.js';
import { activePlayerPosition } from '../traversal/vehicle-dismount-and-handoff.js';

export function scanNearbyDiscoveries(s) {
  const a = activePlayerPosition(s);
  const rad = s.traversalMode === 'foot' ? 18 : 24;
  let near = null; let best = Infinity; let hit = null;
  for (let i = 0; i < 144; i += 1) {
    const it = ALL_DISCOVERIES[i];
    if (s.discoveredIds.has(it.id)) continue;
    const d = Math.hypot(it.x - a.x, it.z - a.z);
    if (d < best) { best = d; near = it; }
    if (d <= rad && !hit) hit = claimDiscovery(s, it);
  }
  if (s.activeDiscovery && !s.shotMode) {
    if (Math.hypot(s.activeDiscovery.x - a.x, s.activeDiscovery.z - a.z) > 42) {
      s.activeDiscovery = null;
    }
  }
  return { newlyClaimed: hit, nearest: best <= 140 ? near : null };
}
