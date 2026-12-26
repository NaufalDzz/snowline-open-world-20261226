// Horizon skyline landmark callout filter.
import { LANDMARK_SITES } from '../world/settlements-and-outposts.js';
import { terrainHeight } from '../world/basin-heightfield-terrain.js';
import { activePlayerPosition } from '../traversal/vehicle-dismount-and-handoff.js';
import { formatDistanceLabel } from '../routes/waypoint-compass-and-bearing.js';

const P = ['iron-viaduct', 'observatory-dome', 'glacier-radio-mast', 'twin-hydro-dam', 'copper-cable-car'];

export function computeHorizonCallouts(s, proj, w, h, max = 3) {
  const a = activePlayerPosition(s); const xs = [];
  for (let i = 0; i < 12; i += 1) {
    const lm = LANDMARK_SITES[i]; const d = Math.round(Math.hypot(lm.x - a.x, lm.z - a.z));
    if (d < 45 || d > 1550) continue;
    const hMul = lm.id === 'glacier-radio-mast' ? 1.05 : 1.48;
    const topY = lm.id === 'iron-viaduct' ? 140 : terrainHeight(lm.x, lm.z) + lm.heightM * hMul + 6;
    const p = proj(lm.x, topY, lm.z);
    const minY = p && p.sx < 560 ? 114 : 74;
    if (!p || !p.visible || p.sx < w * 0.09 || p.sx > w * 0.74 || p.sy < minY || p.sy > h * 0.54) continue;
    const pr = P.indexOf(lm.id);
    xs.push({
      id: lm.id, name: lm.name, distanceM: d, distanceLabel: formatDistanceLabel(d),
      sx: p.sx, sy: p.sy, score: (pr >= 0 ? 500 - pr * 60 : 120) - d * 0.14,
    });
  }
  xs.sort((x, y) => y.score - x.score);
  const out = [];
  for (let i = 0; i < xs.length && out.length < max; i += 1) {
    const it = xs[i];
    if (!out.some((x) => Math.abs(x.sx - it.sx) < 145 && Math.abs(x.sy - it.sy) < 58)) out.push(it);
  }
  return out;
}
