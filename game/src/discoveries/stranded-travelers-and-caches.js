// 48 stranded travelers and caches.
import { terrainElevation, terrainHeight } from '../world/basin-heightfield-terrain.js';

const N = 'Guide Cache|Stranded Sledge|Surveyor Crate|Diesel Drum|Thermos Box|Shelter Locker'.split('|');

export const TRAVELERS_AND_CACHES = Array.from({ length: 48 }, (_, i) => {
  const a = i * 2.39996 + 2.55;
  const r = 260 + ((i * 79) % 780);
  const x = Math.round(Math.cos(a) * r);
  const z = Math.round(Math.sin(a) * r);
  return {
    id: `cache-${i + 1}`, number: i + 1, kind: 'cache',
    title: `${N[i % 6]} #${i + 1}`, summary: 'Refueled & warmed (+50 CR)',
    x, z, y: terrainHeight(x, z), elevM: Math.round(terrainElevation(x, z)),
    rewardCr: 50, fuelGain: 28, warmthGain: 30,
  };
});

export function applyCacheSupplies(s, c) {
  s.truck.fuelPct = Math.min(100, s.truck.fuelPct + (c.fuelGain || 25));
  s.courier.warmthPct = Math.min(100, s.courier.warmthPct + (c.warmthGain || 25));
  s.courier.staminaPct = Math.min(100, s.courier.staminaPct + 25);
}
