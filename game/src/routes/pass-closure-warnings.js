// Pass-closure banner tracker.
import { ROAD_SEGMENTS } from '../world/road-network-and-passes.js';
import { formatFreezeCountdown, secondsUntilElevationFreezes } from '../world/freeze-line-drops-every-minute.js';

export function nextPassWarningBanner(s) {
  let cl = 0;
  let sn = null;
  for (let i = 0; i < 36; i += 1) {
    const r = ROAD_SEGMENTS[i];
    if (r.tier !== 'high') continue;
    const sec = secondsUntilElevationFreezes(r.peakElevM, s.frostElevation, s.freezeRateScale);
    if (sec === 0) {
      cl += 1;
    } else if (sec <= 140 && (!sn || sec < sn.sec)) {
      sn = { r, sec };
    }
  }
  if (sn) return `${sn.r.name.toUpperCase()} FREEZES ${formatFreezeCountdown(sn.sec)} (${sn.r.peakElevM} m)`;
  if (cl > 0) return `${cl} HIGH PASSES FROZEN · CHAINS OR VALLEY`;
  return `ALL 36 PASSES CLEAR · FREEZE ${Math.round(s.frostElevation)} m`;
}

export const countFrozenPasses = (s) => (
  ROAD_SEGMENTS.filter((r) => r.tier === 'high' && r.peakElevM >= s.frostElevation).length
);
