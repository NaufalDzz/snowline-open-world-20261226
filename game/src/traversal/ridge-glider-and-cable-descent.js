// Ridge Glider deployment and valley descent.
import { elevationToY, terrainElevation, yToElevation } from '../world/basin-heightfield-terrain.js';
import { crosswindForceAt } from '../world/weather-wind-and-crossgusts.js';

const { cos, hypot, max, min, sin } = Math;

export function deployRidgeGlider(s) {
  const c = s.courier;
  if (s.traversalMode === 'glider') { c.gliding = false; s.traversalMode = 'foot'; return { active: false, message: 'Glider stowed' }; }
  if (s.traversalMode === 'truck') {
    Object.assign(c, { x: s.truck.x, z: s.truck.z, yaw: s.truck.yaw, elevM: s.truck.elevM }); s.truck.hazardsOn = true;
  }
  c.y = elevationToY(terrainElevation(c.x, c.z)) + 7.5;
  Object.assign(c, { elevM: yToElevation(c.y), gliding: true, glideVy: -0.8, speedMs: 15.5 });
  s.traversalMode = 'glider'; return { active: true, message: 'Ridge Glider deployed' };
}

export function stepRidgeGlider(s, inp, dt) {
  const c = s.courier; const px = c.x; const pz = c.z; const pro = s.ownedUpgrades.has('ridge-glider');
  c.yaw += (+inp.right - +inp.left) * 1.45 * dt;
  const p = +inp.forward - +inp.backward;
  c.speedMs += (((pro ? 19.5 : 16.2) + p * 3.6) - c.speedMs) * min(1, dt * 3.5);
  c.glideVy = -((pro ? 1.55 : 2.25) + max(0, p) * 1.1);
  const w = crosswindForceAt(s, c.yaw).lateralMs * 0.25;
  c.x += (sin(c.yaw) * c.speedMs + cos(c.yaw) * w) * dt;
  c.z += (-cos(c.yaw) * c.speedMs + sin(c.yaw) * w) * dt;
  c.y += c.glideVy * dt;
  s.stats.distanceGlidedM += hypot(c.x - px, c.z - pz);
  const ge = terrainElevation(c.x, c.z); const gy = elevationToY(ge);
  if (c.y <= gy + 0.4) { Object.assign(c, { y: gy, elevM: ge, gliding: false, speedMs: 0 }); s.traversalMode = 'foot'; return { landed: true }; }
  c.elevM = yToElevation(c.y); return { landed: false };
}
