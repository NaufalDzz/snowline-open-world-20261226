// Tire spray and snow flurry parameters.
import { snowDepthAt } from '../world/freeze-line-drops-every-minute.js';

const OFF = { active: false, rate: 0, isSnow: false, intensity: 0, positions: [] };

export function computeSprayEmission(s) {
  if (s.traversalMode !== 'truck') return OFF;
  const t = s.truck; const spd = Math.abs(t.speedMs);
  if (spd < 1.8 && !s.shotMode) return OFF;
  const sn = snowDepthAt(t.x, t.z, s.frostElevation) > 0.04 || t.elevM >= s.frostElevation - 45;
  const fx = Math.sin(t.yaw); const fz = -Math.cos(t.yaw);
  const rx = Math.cos(t.yaw); const rz = Math.sin(t.yaw);
  const k = Math.min(1, Math.max(0.25, (spd / 18) * (1 + t.slipPct * 0.012)));
  const bx = t.x - fx * 1.9; const bz = t.z - fz * 1.9; const y = t.y + 0.35;
  return {
    active: true, isSnow: sn, intensity: k, rate: Math.round(6 + k * 18),
    colorHex: sn ? 0xeef6ff : 0xc9b491,
    positions: [
      { x: bx - rx * 0.95, y, z: bz - rz * 0.95 },
      { x: bx + rx * 0.95, y, z: bz + rz * 0.95 },
    ],
  };
}
