// 5-speed 4x4 diesel gearbox and fuel burn.
const MS = [0, 5.5, 11.2, 16.8, 22.4, 30];
const TQ = [0, 14.5, 11.4, 8.6, 6.4, 4.8];

export function computeDriveForce(s, thr, sl, tr) {
  const t = s.truck; const u = s.ownedUpgrades;
  const spd = Math.abs(t.speedMs);
  const tb = u.has('diesel-turbo'); const df = u.has('locking-diff'); const tk = u.has('aux-fuel-tank');
  let g = 1;
  for (let i = 1; i <= 5; i += 1) if (spd >= MS[i - 1]) g = i;
  if (sl > 0.16 && g > 2) g -= 1;
  t.gear = t.speedMs < -0.5 ? 0 : g;
  const lo = MS[g - 1];
  const r = Math.max(0, Math.min(1, (spd - lo) / Math.max(1, (MS[g] || 28) - lo)));
  t.rpm += (900 + r * 2450 + Math.abs(thr) * 650 - t.rpm) * 0.16;
  const m = (tb ? 1.18 : 1) * (df && sl > 0.1 ? 1.15 : 1);
  const drv = thr * (t.fuelPct <= 0.1 ? 2.4 : TQ[g] * m) * (0.45 + tr.grip * 0.65);
  const drag = -t.speedMs * (0.14 + tr.snowDrag * 0.34) - t.speedMs * spd * 0.008;
  if (Math.abs(thr) > 0.05 && s.mode === 'play') {
    t.fuelPct = Math.max(4, t.fuelPct - (0.04 + Math.abs(thr) * 0.16) * (tk ? 0.68 : 1) * s.dt);
  }
  return { netAccel: drv - sl * 15.8 + drag, maxForwardMs: tb ? 27.5 : 23.8, maxReverseMs: -8.5 };
}
