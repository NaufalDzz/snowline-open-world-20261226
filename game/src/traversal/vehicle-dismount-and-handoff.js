// Truck/foot/glider handoff and traversal dispatch.
import { elevationToY, terrainElevation } from '../world/basin-heightfield-terrain.js';
import { recordPlayerTrack } from '../world/snow-tracks-carved-behind-wheels.js';
import { stepTruckPhysics } from './chassis-weight-and-suspension.js';
import { stepCourierOnFoot } from './footsteps-slope-and-stamina.js';
import { deployRidgeGlider, stepRidgeGlider } from './ridge-glider-and-cable-descent.js';
import { toggleWinch, toggleSnowPlow, toggleStuddedChains } from './winch-and-snowplow-mechanics.js';
import { attemptLedgeVault } from './crampon-climb-and-ledge-vault.js';

export function toggleVehicleDismount(s) {
  const { truck: t, courier: c } = s;
  if (s.traversalMode === 'truck') {
    t.speedMs *= 0.25; t.speedKmh = Math.round(Math.abs(t.speedMs) * 3.6); t.hazardsOn = true;
    const x = t.x - Math.cos(t.yaw) * 3.8; const z = t.z - Math.sin(t.yaw) * 3.8; const e = terrainElevation(x, z);
    Object.assign(c, { x, z, elevM: e, y: elevationToY(e), yaw: t.yaw, speedMs: 0, gliding: false });
    s.traversalMode = 'foot'; return { ok: true, message: 'Dismounted on foot' };
  }
  if (s.traversalMode === 'glider') { c.gliding = false; s.traversalMode = 'foot'; return { ok: true, message: 'Glider folded' }; }
  const d = Math.hypot(c.x - t.x, c.z - t.z);
  if (d <= 16) {
    t.hazardsOn = false; c.warmthPct = Math.min(100, c.warmthPct + 18); s.traversalMode = 'truck';
    return { ok: true, message: 'Boarded 4x4 Truck' };
  }
  return { ok: false, message: `Walk ${Math.round(d)} m to truck` };
}

export function stepPlayerTraversal(s, held, dt) {
  let impact = 0; let landed = false;
  if (s.traversalMode === 'truck') impact = stepTruckPhysics(s, held, dt).guard.impactStrength;
  else if (s.traversalMode === 'foot') stepCourierOnFoot(s, held, dt);
  else landed = stepRidgeGlider(s, held, dt).landed;
  recordPlayerTrack(s); return { impact, landed };
}

const U = { winch: toggleWinch, chains: toggleStuddedChains, plow: toggleSnowPlow, vault: attemptLedgeVault };
export const runTraversalUtility = (s, a) => (U[a] ? U[a](s).message : null);
export { deployRidgeGlider };
export const activePlayerPosition = (s) => (s.traversalMode === 'truck' ? s.truck : s.courier);
