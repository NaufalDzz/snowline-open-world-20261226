// Horizon distance camera and feel tick.
import { terrainHeight } from '../world/basin-heightfield-terrain.js';
import { computeDynamicFov, updateSuspensionJolt, triggerCameraImpact } from './speed-fov-and-suspension-jolt.js';
import { computeHorizonCallouts } from './landmark-pull-and-sightlines.js';
import { computeSprayEmission } from './tire-spray-and-frost-particles.js';
import { applyBrakeAndHitstopFeel, triggerMilestoneHitstop } from './brake-skid-and-hitstop-feel.js';
import { computeStormPressure } from './warmth-and-storm-pressure.js';

const { cos, max, min, sin } = Math;
const lp = (a, b, k) => a + (b - a) * k;

export function stepFeelAndCamera(s, imp, dt) {
  if (imp > 0.3) triggerCameraImpact(s, imp);
  applyBrakeAndHitstopFeel(s, imp, dt);
  s.stormPressure = computeStormPressure(s, dt);
  s.sprayEmission = computeSprayEmission(s);
  updateHorizonCamera(s, dt);
}

export const markDiscoveryFeel = (s) => triggerMilestoneHitstop(s, 0.04);
export const selectHorizonLandmarks = computeHorizonCallouts;

export function updateHorizonCamera(s, dt) {
  if (s.shotMode || s.mode === 'outpost') return;
  const c = s.camera; const m = s.traversalMode; const tr = m === 'truck'; const gl = m === 'glider';
  const a = tr ? s.truck : s.courier; const fx = sin(a.yaw); const fz = -cos(a.yaw);
  const d = gl ? 15.5 : (tr ? 13.5 : 8.2); const so = tr ? -1.4 : 1.1;
  const tx = a.x - fx * d + cos(a.yaw) * so; const tz = a.z - fz * d + sin(a.yaw) * so;
  const ty = max(terrainHeight(tx, tz) + 2.4, a.y + (gl ? 6 : (tr ? 5.2 : 3.4)));
  const sm = s.mode === 'title' ? 0.08 : min(1, dt * 6.2);
  c.x = lp(c.x, tx, sm); c.y = lp(c.y, ty, sm); c.z = lp(c.z, tz, sm);
  const ah = gl ? 52 : (tr ? 42 : 28); const ls = min(1, dt * 8.5);
  c.lookX = lp(c.lookX, a.x + fx * ah, ls); c.lookZ = lp(c.lookZ, a.z + fz * ah, ls);
  c.lookY = lp(c.lookY, a.y + (tr ? 3.2 : 2.1) + updateSuspensionJolt(s, dt), ls);
  c.fov = lp(c.fov, computeDynamicFov(s), min(1, dt * 4.5));
}

export function snapCameraToActor(s) {
  const a = s.traversalMode === 'truck' ? s.truck : s.courier;
  const fx = sin(a.yaw); const fz = -cos(a.yaw); const c = s.camera;
  c.x = a.x - fx * 13.5; c.z = a.z - fz * 13.5; c.y = max(terrainHeight(c.x, c.z) + 2.6, a.y + 5.2);
  Object.assign(c, { lookX: a.x + fx * 45, lookY: a.y + 3.4, lookZ: a.z + fz * 45, fov: 56 });
}
