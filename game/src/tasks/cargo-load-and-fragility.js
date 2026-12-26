// Cargo crate fragility, shock damping, and cold-exposure penalty.
export function updateCargoIntegrity(s, imp, dt) {
  if (s.mode !== 'play' || s.traversalMode !== 'truck') return;
  const u = s.ownedUpgrades;
  const st = u.has('cargo-straps');
  const bx = u.has('insulated-crates');
  let loss = 0;
  if (imp > 0.25) loss += imp * (st ? 4.5 : 9.5);
  const j = Math.abs(s.truck.suspensionVel);
  if (j > 2.2) loss += (j - 2.2) * (st ? 0.5 : 1.1) * dt;
  if (s.truck.elevM > s.frostElevation + 90 && !bx) loss += 0.12 * dt;
  if (loss > 0) s.cargoIntegrityPct = Math.max(25, s.cargoIntegrityPct - loss);
}

export function cargoBonusCredits(pct) {
  if (pct >= 92) return 40;
  if (pct >= 75) return 20;
  return 0;
}

export const cargoGradeHint = (pct) => (pct >= 92 ? 'INTACT' : (pct >= 75 ? 'STABLE' : 'BRUISED'));
