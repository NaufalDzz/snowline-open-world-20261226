// 48 Survey Cairns and 48 Scenic Overlooks.
import { terrainElevation, terrainHeight } from '../world/basin-heightfield-terrain.js';
import { SHORTCUT_ROAD_IDS } from '../routes/shortcut-unlock-and-routing.js';

const CN = 'Spillway|Viaduct|Lago|Solstice|Timber|Alpenglow|Clock|Quarry|Basalt|Abbey|Cedar|Thermal'.split('|');
const VN = 'Lago|Vermilion|Hydro|Solstice|Glacier|Cairn|Thermal|Sawmill'.split('|');

function mk(n, kind, ns, off, r0, mod) {
  const c = kind === 'cairn';
  return Array.from({ length: n }, (_, i) => {
    const h = c && i === 18; const a = i * 2.39996 + off; const r = r0 + ((i * mod) % 710);
    const x = h ? -304 : Math.round(Math.cos(a) * r); const z = h ? -198 : Math.round(Math.sin(a) * r);
    return {
      id: `${c ? 'cairn' : 'vista'}-${String(i + 1).padStart(2, '0')}`, number: i + 1, kind, x, z,
      y: terrainHeight(x, z), elevM: Math.round(terrainElevation(x, z)),
      title: h ? 'SURVEY CAIRN #19 FOUND' : `${ns[i % ns.length]} #${i + 1}`,
      summary: h ? 'SHORTCUT MAPPED · SPILLWAY WINCH CUT' : (c ? 'Shortcut charted' : 'Vista logged'),
      shortcutRoadId: c ? (h ? 'r24' : SHORTCUT_ROAD_IDS[i % SHORTCUT_ROAD_IDS.length]) : null,
      rewardCr: c ? 45 : 35,
    };
  });
}

export const SURVEY_CAIRNS = mk(48, 'cairn', CN, 0.35, 290, 53);
export const SCENIC_OVERLOOKS = mk(48, 'overlook', VN, 1.45, 340, 67);
