// Boundary, shoreline, and cliff guard.
import { clampWorldCoord, terrainElevation, terrainSlopeDeg } from '../world/basin-heightfield-terrain.js';
import { LAKE_LEVEL_M } from '../world/glacial-lake-and-river-bed.js';
import { bridgeDeckHeightAt } from '../world/bridge-shortcuts-and-winch-anchors.js';

export function resolveSurfaceElevation(x, z) {
  const te = terrainElevation(x, z); const be = bridgeDeckHeightAt(x, z);
  return be !== null && be > te - 2 ? { elevM: be, onBridge: true } : { elevM: te, onBridge: false };
}

export function guardVehiclePosition(t, px, pz) {
  let imp = 0;
  if (Math.abs(t.x) > 1174 || Math.abs(t.z) > 1174) {
    t.x = clampWorldCoord(t.x); t.z = clampWorldCoord(t.z); t.speedMs *= -0.25; imp = 0.5;
  }
  const s = resolveSurfaceElevation(t.x, t.z);
  if (!s.onBridge && s.elevM < LAKE_LEVEL_M + 2.2) {
    t.x = px; t.z = pz; t.speedMs *= -0.35; return { impactStrength: 0.7, elevM: terrainElevation(px, pz) };
  }
  if (!s.onBridge && terrainSlopeDeg(t.x, t.z) > 41) {
    t.x = px + (t.x - px) * 0.2; t.z = pz + (t.z - pz) * 0.2; t.speedMs *= 0.45; imp = Math.max(imp, 0.65);
  }
  return { impactStrength: imp, elevM: s.elevM };
}

export function guardFootPosition(c, px, pz, cr) {
  c.x = clampWorldCoord(c.x); c.z = clampWorldCoord(c.z);
  const s = resolveSurfaceElevation(c.x, c.z);
  if (!s.onBridge && (s.elevM < LAKE_LEVEL_M + 1.2 || terrainSlopeDeg(c.x, c.z) > (cr ? 52 : 39))) {
    c.x = px; c.z = pz; return { elevM: terrainElevation(px, pz) };
  }
  return { elevM: s.elevM };
}
