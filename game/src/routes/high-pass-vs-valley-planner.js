// High Pass vs Valley route planner.
import { terrainElevation } from '../world/basin-heightfield-terrain.js';
import { getRoadById } from '../world/road-network-and-passes.js';
import { secondsUntilElevationFreezes } from '../world/freeze-line-drops-every-minute.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pLen = (pts) => Math.round(pts.reduce((d, p, i) => (i ? d + dist(p, pts[i - 1]) : 0), 0));

export function buildPolylineFromRoadIds(ids) {
  const pts = [];
  ids.forEach((id) => {
    const r = getRoadById(id); if (!r) return;
    const seq = r.points.slice(); const pv = pts[pts.length - 1];
    if (pv && dist(pv, seq[seq.length - 1]) < dist(pv, seq[0])) seq.reverse();
    seq.forEach((p) => { const l = pts[pts.length - 1]; if (!l || dist(l, p) > 2) pts.push([p[0], p[1]]); });
  });
  return pts;
}

export function planContractRoutes(s, ct) {
  const hi = buildPolylineFromRoadIds(ct.highRoadIds); const va = buildPolylineFromRoadIds(ct.valleyRoadIds);
  const hm = pLen(hi); const vm = pLen(va);
  const pk = (a) => Math.round(a.reduce((m, p) => Math.max(m, terrainElevation(p[0], p[1])), 0));
  const hp = ct.passControlElevM || pk(hi); const vp = pk(va.length > 4 ? va.slice(1, -2) : va);
  s.highRoutePoints = hi; s.valleyRoutePoints = va;
  s.activeRoutePoints = s.selectedRouteChoice === 'valley' ? va : hi;
  s.routeStats = {
    highDistM: hm, valleyDistM: vm, highKm: +(hm / 1000).toFixed(1), valleyKm: +(vm / 1000).toFixed(1),
    highPeakM: hp, valleyPeakM: vp, highReward: ct.highReward, valleyReward: ct.valleyReward,
    freezeSec: secondsUntilElevationFreezes(hp, s.frostElevation, s.freezeRateScale),
    valleyFreezeSec: secondsUntilElevationFreezes(vp, s.frostElevation, s.freezeRateScale),
    valleyClear: vp < s.frostElevation - 40,
  };
  return s.routeStats;
}
