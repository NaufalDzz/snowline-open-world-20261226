// Delivery arrival, grading, and debrief.
import { cargoBonusCredits } from './cargo-load-and-fragility.js';
import { telemetrySummary } from '../routes/elevation-and-frost-telemetry.js';
import { activePlayerPosition } from '../traversal/vehicle-dismount-and-handoff.js';
import { formatFreezeCountdown } from '../world/freeze-line-drops-every-minute.js';

export function buildDeliveryDebrief(s, ov = null) {
  const c = s.activeContract; const hi = s.selectedRouteChoice !== 'valley';
  const sum = telemetrySummary(s.telemetrySamples);
  const beat = ov !== null ? ov : Math.max(12, s.routeStats.freezeSec || sum.beatFreezeSec);
  const cg = Math.round(s.cargoIntegrityPct);
  const totalReward = (hi ? c.highReward : c.valleyReward) + cargoBonusCredits(cg) + (beat >= 30 && hi ? 40 : 15);
  const grade = hi && cg >= 88 && beat >= 25 ? 'S' : (cg >= 75 ? 'A' : 'B');
  return {
    contractNumber: c.number, contractTotal: c.total, title: c.title, routeLabel: hi ? 'HIGH PASS' : 'VALLEY',
    grade, beatFreezeSec: beat, beatFreezeLabel: `+${formatFreezeCountdown(beat)}`,
    cargoIntegrityPct: cg, totalReward, peakElevM: sum.peakElevM, avgGripPct: sum.avgGripPct,
  };
}

export function checkContractArrival(s) {
  const c = s.activeContract; if (s.mode !== 'play' || !c?.toPos) return null;
  const a = activePlayerPosition(s);
  if (Math.hypot(a.x - c.toPos.x, a.z - c.toPos.z) > 42) return null;
  const deb = buildDeliveryDebrief(s); s.lastDebrief = deb; s.credits += deb.totalReward;
  s.contractsCompleted = Math.min(108, s.contractsCompleted + 1);
  s.truck.fuelPct = 100; s.courier.warmthPct = 100; s.mode = 'outpost';
  return deb;
}
