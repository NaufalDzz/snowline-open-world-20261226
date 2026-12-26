// Bearing, remaining distance, and compass.
import { activePlayerPosition } from '../traversal/vehicle-dismount-and-handoff.js';

const D = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function headingToCompass(yaw) {
  const deg = (((yaw * 180) / Math.PI) % 360 + 360) % 360;
  return { deg: Math.round(deg), cardinal: D[Math.round(deg / 45) % 8] };
}

export function computeDestinationBearing(s) {
  const a = activePlayerPosition(s); const r = s.activeRoutePoints;
  if (!r?.length) return { distanceM: 0, bearingRad: a.yaw, relativeRad: 0 };
  let idx = 0; let bd = Infinity;
  for (let i = 0; i < r.length; i += 1) {
    const d = Math.hypot(r[i][0] - a.x, r[i][1] - a.z);
    if (d < bd) { bd = d; idx = i; }
  }
  let rem = bd;
  for (let i = Math.min(idx, r.length - 2); i < r.length - 1; i += 1) rem += Math.hypot(r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]);
  const nxt = r[Math.min(r.length - 1, idx + 1)] || r[r.length - 1];
  const br = Math.atan2(nxt[0] - a.x, -(nxt[1] - a.z));
  let rel = br - a.yaw; while (rel > Math.PI) rel -= Math.PI * 2; while (rel < -Math.PI) rel += Math.PI * 2;
  return { distanceM: Math.round(rem), bearingRad: br, relativeRad: rel };
}

export const formatDistanceLabel = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`);
