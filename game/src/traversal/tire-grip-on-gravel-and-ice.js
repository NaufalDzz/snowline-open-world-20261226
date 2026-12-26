// Tire traction across gravel, snow, and ice.
import { surfaceKindAt } from '../world/basin-heightfield-terrain.js';
import { snowDepthAt } from '../world/freeze-line-drops-every-minute.js';
import { distanceToRoad } from '../world/road-network-and-passes.js';

const G = { road: 0.96, gravel: 0.84, meadow: 0.78, limestone: 0.68, 'frost-ice': 0.36, 'deep-snow': 0.44, water: 0.25 };

export function computeTireTraction(s) {
  const t = s.truck; const u = s.ownedUpgrades;
  const rd = distanceToRoad(t.x, t.z, s.unlockedShortcuts);
  const sf = surfaceKindAt(t.x, t.z, s.frostElevation);
  const sn = snowDepthAt(t.x, t.z, s.frostElevation);
  const icy = sf === 'frost-ice' || sf === 'deep-snow';
  const pl = u.has('roof-plow') && t.plowActive;
  let g = rd.onRoad && !icy ? 0.96 : (G[sf] ?? 0.76);
  if (icy) {
    if (u.has('studded-chains') && t.chainsActive) g += 0.38;
    if (pl) g += 0.1;
    if (rd.onRoad) g += 0.08;
  } else if (u.has('alpine-treads')) g += 0.06;
  const sl = Math.abs(t.steerAngle) * Math.min(0.18, Math.abs(t.speedMs) / 95) * (1.2 - g);
  const eff = Math.max(0.24, Math.min(0.99, g - sl));
  t.onRoad = rd.onRoad; t.gripPct = Math.round(eff * 100);
  t.slipPct = Math.max(0, Math.min(92, Math.round((1 - eff) * 100)));
  return { grip: eff, snowDrag: sn * (pl ? 0.38 : 1) * (rd.onRoad ? 0.65 : 1.15) };
}
