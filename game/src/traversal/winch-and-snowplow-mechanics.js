// Ice winch, snow-plow, and chains controls.
import { findNearestWinchAnchor } from '../world/bridge-shortcuts-and-winch-anchors.js';

export function toggleWinch(s) {
  const t = s.truck;
  if (t.winchActive) { t.winchActive = false; t.winchAnchor = null; return { active: false, message: 'Winch released' }; }
  const h = findNearestWinchAnchor(t.x, t.z, s.ownedUpgrades.has('ice-winch') ? 95 : 58);
  if (!h) return { active: false, message: 'No winch post nearby' };
  t.winchActive = true; t.winchAnchor = h.anchor; return { active: true, message: `Winch -> ${h.anchor.name}` };
}

export function toggleSnowPlow(s) {
  if (!s.ownedUpgrades.has('roof-plow')) return { active: false, message: 'Fit Plow at Outpost' };
  s.truck.plowActive = !s.truck.plowActive;
  return { active: s.truck.plowActive, message: s.truck.plowActive ? 'Plow ON' : 'Plow OFF' };
}

export function toggleStuddedChains(s) {
  if (!s.ownedUpgrades.has('studded-chains')) return { active: false, message: 'Buy Chains at Outpost' };
  s.truck.chainsActive = !s.truck.chainsActive;
  return { active: s.truck.chainsActive, message: s.truck.chainsActive ? 'Chains ON' : 'Chains OFF' };
}

export function applyWinchPull(s, dt) {
  const t = s.truck; const a = t.winchAnchor;
  if (!t.winchActive || !a) return;
  const dx = a.x - t.x; const dz = a.z - t.z; const d = Math.hypot(dx, dz);
  if (d < 7 || d > 115) { t.winchActive = false; t.winchAnchor = null; return; }
  const p = (s.ownedUpgrades.has('ice-winch') ? 8.2 : 5.4) * dt / d;
  t.x += dx * p; t.z += dz * p;
  let dy = Math.atan2(dx, -dz) - t.yaw;
  while (dy > Math.PI) dy -= Math.PI * 2;
  while (dy < -Math.PI) dy += Math.PI * 2;
  t.yaw += dy * Math.min(1, dt * 2.4);
}
