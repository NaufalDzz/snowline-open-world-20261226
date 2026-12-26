// Bridge decks and winch anchor posts.
import { terrainElevation, terrainHeight } from './basin-heightfield-terrain.js';

const BR = [[96, -120, 225, -190, 1286, 10], [42, 282, 88, 308, 964, 9], [-585, -560, -495, -590, 1680, 9]];
const WA = `Cover Stump,-118,185;Viaduct Pylon,88,-112;Solstice Post,432,-425;Dome Anchor,505,-760;Mast Bollard,75,-925
Cairn Ring,-182,-805;Tram Pylon,-308,-215;Rim Fence,-242,-50;Basalt Piton,-820,135;Quarry Post,755,130`;

export const WINCH_ANCHORS = WA.replace(/\n/g, ';').split(';').map((r, i) => {
  const [name, x, z] = r.split(',');
  return { id: `wa-${i}`, name, x: +x, z: +z, y: terrainHeight(+x, +z), elevM: Math.round(terrainElevation(+x, +z)) };
});

export function bridgeDeckHeightAt(x, z) {
  for (let i = 0; i < 3; i += 1) {
    const [x1, z1, x2, z2, el, w] = BR[i]; const dx = x2 - x1; const dz = z2 - z1;
    const t = ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1);
    if (t < -0.05 || t > 1.05) continue;
    const c = Math.max(0, Math.min(1, t));
    if (Math.hypot(x - x1 - dx * c, z - z1 - dz * c) <= w * 0.85) return el;
  }
  return null;
}

export function findNearestWinchAnchor(x, z, max = 75) {
  let b = null; let bd = max;
  WINCH_ANCHORS.forEach((a) => { const d = Math.hypot(a.x - x, a.z - z); if (d < bd) { bd = d; b = a; } });
  return b ? { anchor: b, distanceM: bd } : null;
}
