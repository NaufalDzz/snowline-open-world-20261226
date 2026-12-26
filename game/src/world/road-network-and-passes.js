// 36 Alpine roads and passes.
import { terrainElevation } from './basin-heightfield-terrain.js';
import { distanceToSegment2D } from './glacial-lake-and-river-bed.js';

const T = { h: 'high', v: 'valley', s: 'shortcut' };
const RAW = `r01|Cover Ridge|h|-245,360,-215,305,-176,246,-160,224,-195,125,-170,-18,-65,-105,64,-142,96,-120
r02|Viaduct Span|h|96,-120,160,-155,225,-190,270,-190
r03|Solstice Pass|h|270,-190,420,-410,485,-595,495,-740
r04|Dome Spur|h|495,-740,520,-780,65,-910
r05|Glacier Spine|h|65,-910,-175,-815
r06|Cairn Pass|h|-175,-815,-335,-675,-495,-535
r07|Tram Pass|h|-495,-535,-410,-405,-320,-280,-295,-190
r08|West Rim|h|-295,-190,-230,-35,-160,224
r09|Lago East|v|195,115,310,-20,270,-190
r10|Clock Way|v|52,330,65,295,155,215,195,115
r11|South Meadow|v|52,330,-95,455,-245,650
r12|Thermal Rd|v|-245,650,-585,455
r13|Abbey Way|v|-585,455,-245,360
r14|Basalt Pass|h|-585,455,-840,120
r15|Sawmill Rd|v|-840,120,-690,-150
r16|Cedar Creek|v|-690,-150,-495,-535
r17|Quarry Rd|v|195,115,465,165,745,155
r18|Limestone Rd|v|745,155,685,-80,560,-340
r19|Timber Way|v|560,-340,270,-190
r20|East Climb|h|560,-340,565,-550,495,-740
r21|Lago South|v|-215,305,-85,325,52,330
r22|Pine Cut|s|-690,-150,-295,-190
r23|Viaduct Cut|s|165,-25,270,-190
r24|Spillway Cut|s|-320,-280,-175,-815
r25|Sledge Cut|s|270,-190,495,-740
r26|Spring Link|h|-245,650,-245,360
r27|Abbey Spur|h|-585,455,-690,260
r28|Quarry Rim|h|745,155,645,-180
r29|North Shore|v|-230,-35,64,-142
r30|Dam Crest|h|-610,-345,-540,-575,-495,-535
r31|Crest Saddle|h|-175,-815,80,-960
r32|Radio Track|h|80,-960,520,-780
r33|Clock Bend|v|65,295,195,115
r34|Mill Cut|s|-720,-180,-295,-190
r35|Outlet Rd|v|52,330,120,490,-245,650
r36|Cairn Spur|h|-175,-815,-185,-860,65,-910`;

export const ROAD_SEGMENTS = RAW.split('\n').map((l) => {
  const [id, name, tc, cs] = l.split('|'); const f = cs.split(',').map(Number);
  const points = []; let len = 0; let peak = 0;
  for (let i = 0; i < f.length; i += 2) {
    points.push([f[i], f[i + 1]]); peak = Math.max(peak, terrainElevation(f[i], f[i + 1]));
    if (i > 0) len += Math.hypot(f[i] - f[i - 2], f[i + 1] - f[i - 1]);
  }
  return {
    id, name, tier: T[tc], width: tc === 'v' ? 10 : (tc === 'h' ? 9 : 7),
    points, unlocked: tc !== 's', lengthM: Math.round(len), peakElevM: Math.round(peak),
  };
});

export function distanceToRoad(x, z, unl) {
  let bd = Infinity; let br = ROAD_SEGMENTS[0];
  for (let r = 0; r < 36; r += 1) {
    const rd = ROAD_SEGMENTS[r];
    if (!rd.unlocked && !(unl && unl.has(rd.id))) continue;
    const ps = rd.points;
    for (let i = 0; i < ps.length - 1; i += 1) {
      const d = distanceToSegment2D(x, z, ps[i][0], ps[i][1], ps[i + 1][0], ps[i + 1][1]);
      if (d < bd) { bd = d; br = rd; }
    }
  }
  return { distanceM: bd, road: br, onRoad: bd <= br.width * 0.72 };
}

export const getRoadById = (id) => ROAD_SEGMENTS.find((r) => r.id === id) || ROAD_SEGMENTS[0];
