// Golden-hour SW Alpine sunlight cycle and world tick.
import { updateFreezeLine } from './freeze-line-drops-every-minute.js';
import { updateAlpineWeather } from './weather-wind-and-crossgusts.js';

export function updateDaylightCycle(s, dt) {
  if (s.freezePaused || s.mode === 'title') return;
  s.dayHour += 0.003 * dt;
  if (s.dayHour >= 19.2) s.dayHour = 15.8;
}

export function stepWorldEnvironment(s, dt) {
  updateDaylightCycle(s, dt);
  updateFreezeLine(s, dt);
  updateAlpineWeather(s, dt);
}

export function computeSunState(h) {
  const n = Math.max(0, Math.min(1, (h - 15.5) / 3.5));
  const deg = 31 - n * 13;
  const el = (deg * Math.PI) / 180;
  const az = ((-42 + n * 18) * Math.PI) / 180;
  const ce = Math.cos(el);
  return { dir: { x: Math.sin(az) * ce, y: Math.sin(el), z: Math.cos(az) * ce }, elevationDeg: deg };
}
