// Wind, crossgusts, and snowfall intensity.
import { terrainElevation } from './basin-heightfield-terrain.js';
import { freezeBandFactor } from './freeze-line-drops-every-minute.js';

const { cos, max, min, sin } = Math;

export function updateAlpineWeather(s, dt) {
  const a = s.traversalMode === 'truck' ? s.truck : s.courier;
  const e = terrainElevation(a.x, a.z);
  const f = freezeBandFactor(e, s.frostElevation);
  const alt = max(0, min(1, (e - 1100) / 850));
  const t = s.timeSec; const w = s.weather;
  const g = 0.5 + 0.5 * sin(t * 0.42 + a.x * 0.004) * cos(t * 0.27 - a.z * 0.003);
  w.windSpeedMs += (min(18.5, 4.6 + alt * 7.4 + f * 4.8 + g * 2.8) - w.windSpeedMs) * min(1, dt * 1.8);
  w.windDirRad += (0.85 + sin(t * 0.11) * 0.45 + alt * 0.25 - w.windDirRad) * min(1, dt * 0.7);
  w.gustFactor = g * (0.4 + 0.6 * alt);
  w.snowIntensity = max(0.08, min(1, 0.12 + f * 0.62 + g * 0.26));
}

export function crosswindForceAt(s, yaw) {
  const w = s.weather; const r = w.windDirRad - yaw;
  return { lateralMs: sin(r) * w.windSpeedMs * (0.35 + w.gustFactor * 0.65), headwindMs: cos(r) * w.windSpeedMs };
}
