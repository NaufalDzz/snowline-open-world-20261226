// 4x4 truck chassis, steering, suspension, and pitch/roll.
import { elevationToY, terrainNormal } from '../world/basin-heightfield-terrain.js';
import { crosswindForceAt } from '../world/weather-wind-and-crossgusts.js';
import { computeTireTraction } from './tire-grip-on-gravel-and-ice.js';
import { computeDriveForce } from './gearbox-torque-and-hill-climb.js';
import { applyWinchPull } from './winch-and-snowplow-mechanics.js';
import { guardVehiclePosition, resolveSurfaceElevation } from './collision-and-cliff-guard.js';

const { abs, asin, cos, hypot, max, min, round, sin } = Math;
const cl = (v, a, b) => max(a, min(b, v));

export function stepTruckPhysics(s, inp, dt) {
  const t = s.truck; const px = t.x; const pz = t.z; const tr = computeTireTraction(s);
  const thr = +inp.forward - +inp.backward;
  t.steerAngle += ((+inp.right - +inp.left) * 0.58 - t.steerAngle) * min(1, dt * 8.5);
  const ah = resolveSurfaceElevation(t.x + sin(t.yaw) * 3.5, t.z - cos(t.yaw) * 3.5).elevM;
  const d = computeDriveForce(s, thr, cl((ah - t.elevM) / 9.5, -0.55, 0.55), tr);
  t.braking = !!inp.brake || (thr < 0 && t.speedMs > 1.2);
  t.speedMs = cl(inp.brake ? t.speedMs * max(0, 1 - (4.8 * tr.grip + 1.2) * dt) : t.speedMs + d.netAccel * dt, d.maxReverseMs, d.maxForwardMs);
  t.yaw += t.steerAngle * 1.48 * min(1, abs(t.speedMs) / 3.8) * (0.55 + tr.grip * 0.55) * (t.speedMs >= -0.05 ? 1 : -1) * dt;
  const fx = sin(t.yaw); const fz = -cos(t.yaw);
  const dr = crosswindForceAt(s, t.yaw).lateralMs * (1 - tr.grip) * 0.14;
  t.vx = fx * t.speedMs + cos(t.yaw) * dr; t.vz = fz * t.speedMs + sin(t.yaw) * dr;
  t.x += t.vx * dt; t.z += t.vz * dt; applyWinchPull(s, dt);
  const g = guardVehiclePosition(t, px, pz); const gy = elevationToY(g.elevM);
  t.suspensionVel += (-t.suspensionOffset * 28 - t.suspensionVel * 7 - (gy - t.y) * 16) * dt;
  t.suspensionOffset = cl(t.suspensionOffset + t.suspensionVel * dt, -0.35, 0.35);
  t.elevM = g.elevM; t.y = gy;
  const n = terrainNormal(t.x, t.z); const k = min(1, dt * 8);
  t.pitch += (asin(cl(-(n.x * fx + n.z * fz), -0.5, 0.5)) * 0.85 - t.pitch) * k;
  const rl = asin(cl(n.x * cos(t.yaw) + n.z * sin(t.yaw), -0.45, 0.45)) * 0.8;
  t.roll += (rl + t.steerAngle * min(1, abs(t.speedMs) / 18) * 0.11 - t.roll) * k;
  t.wheelSpin += (t.speedMs / 0.52) * dt; t.speedKmh = round(abs(t.speedMs) * 3.6);
  s.stats.distanceDrivenM += hypot(t.x - px, t.z - pz);
  return { traction: tr, guard: g };
}
