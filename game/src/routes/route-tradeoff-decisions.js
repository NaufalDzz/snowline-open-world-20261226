// Route tradeoff selector and timers.
import { secondsUntilElevationFreezes } from '../world/freeze-line-drops-every-minute.js';

export function selectRouteChoice(s, choice) {
  const c = choice === 'valley' ? 'valley' : 'high';
  s.selectedRouteChoice = c;
  s.activeRoutePoints = c === 'valley' ? s.valleyRoutePoints : s.highRoutePoints;
  const r = s.routeStats;
  const msg = c === 'high'
    ? `High Pass (${r.highKm.toFixed(1)} km · +${r.highReward} CR)`
    : `Valley (${r.valleyKm.toFixed(1)} km · +${r.valleyReward} CR)`;
  return { choice: c, message: msg };
}

export function refreshRouteTradeoffTimers(s) {
  const r = s.routeStats;
  if (!r) return r;
  const hp = r.highPeakM || 1352;
  const vp = r.valleyPeakM || 1180;
  r.freezeSec = secondsUntilElevationFreezes(hp, s.frostElevation, s.freezeRateScale);
  r.valleyFreezeSec = secondsUntilElevationFreezes(vp, s.frostElevation, s.freezeRateScale);
  r.valleyClear = vp < s.frostElevation - 35;
  return r;
}
