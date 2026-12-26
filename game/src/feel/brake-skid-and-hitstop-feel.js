// Brake nose-dive, skid, and hitstop feel.
export function applyBrakeAndHitstopFeel(s, imp, dt) {
  const c = s.camera;
  if (c.hitstopSec > 0) c.hitstopSec = Math.max(0, c.hitstopSec - dt);
  if (imp > 0.45) c.hitstopSec = Math.min(0.06, imp * 0.06);
  const t = s.truck; const tr = s.traversalMode === 'truck';
  const v = Math.abs(t.speedMs);
  if (tr && t.braking && v > 2.5) {
    t.pitch = Math.max(-0.28, t.pitch - 0.06 * Math.min(1, dt * 10));
  }
  const sk = tr ? Math.max(0, Math.min(1, ((t.slipPct - 18) / 65) * Math.min(1, v / 10))) : 0;
  return {
    inHitstop: c.hitstopSec > 0,
    skidLevel: sk,
    brakeGlow: tr && t.braking ? 1 : 0,
  };
}

export function triggerMilestoneHitstop(s, sec = 0.04) {
  s.camera.hitstopSec = Math.max(s.camera.hitstopSec, sec);
}
