// Crampon snow-ledge vault maneuver.
import { elevationToY, terrainElevation, terrainSlopeDeg } from '../world/basin-heightfield-terrain.js';

export function attemptLedgeVault(s) {
  if (s.traversalMode !== 'foot') return { vaulted: false, message: 'Dismount [E] first' };
  const c = s.courier;
  if (c.staminaPct < 18) return { vaulted: false, message: 'Low stamina' };
  const px = c.x + Math.sin(c.yaw) * 5.2;
  const pz = c.z - Math.cos(c.yaw) * 5.2;
  const elev = terrainElevation(px, pz);
  const cl = elev - c.elevM;
  const mc = s.ownedUpgrades.has('steel-crampons') ? 16 : 10;
  if (cl < 1.2 || cl > mc || terrainSlopeDeg(px, pz) > 56) {
    return { vaulted: false, message: 'No climbable ledge' };
  }
  c.x = px; c.z = pz;
  c.elevM = elev; c.y = elevationToY(elev);
  c.staminaPct = Math.max(0, c.staminaPct - 18);
  c.climbing = true;
  return { vaulted: true, climbM: Math.round(cl), message: `Vaulted +${Math.round(cl)} m` };
}
