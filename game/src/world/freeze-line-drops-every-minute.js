// Live freeze-line descent at 40 m/min.
import { terrainElevation } from './basin-heightfield-terrain.js';

const RATE = 40 / 60;
export const START_FROST_ELEV_M = 1580;
export const COVER_FROST_ELEV_M = 1420;

export function updateFreezeLine(s, dt) {
  if (s.freezePaused || s.mode === 'title' || s.mode === 'outpost') return;
  s.frostElevation = Math.max(975, s.frostElevation - RATE * s.freezeRateScale * dt);
  s.freezeElapsedSec += dt;
}

export function freezeBandFactor(e, f) {
  const d = e - f;
  if (d <= -34) return 0;
  if (d >= 34) return 1;
  const u = (d + 34) / 68;
  return u * u * (3 - 2 * u);
}

export function snowDepthAt(x, z, f) {
  const e = terrainElevation(x, z);
  return e < f - 18 ? 0 : Math.min(1.4, (e - (f - 18)) / 240);
}

export const secondsUntilElevationFreezes = (e, f, sc = 1) => (
  f <= e ? 0 : Math.round((f - e) / (RATE * Math.max(0.1, sc)))
);

export function formatFreezeCountdown(sec) {
  if (sec <= 0) return 'FROZEN';
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  return `${m}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}
