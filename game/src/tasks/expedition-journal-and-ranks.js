// Courier ranks and per-frame expedition tick.
import { updateCargoIntegrity } from './cargo-load-and-fragility.js';
import { checkContractArrival } from './delivery-grade-and-debrief.js';
import { recordTelemetrySample } from '../routes/elevation-and-frost-telemetry.js';
import { refreshRouteTradeoffTimers } from '../routes/route-tradeoff-decisions.js';
import { computeDestinationBearing, headingToCompass } from '../routes/waypoint-compass-and-bearing.js';
import { nextPassWarningBanner } from '../routes/pass-closure-warnings.js';
import { scanNearbyDiscoveries } from '../discoveries/discovery-proximity-radar.js';
import { activePlayerPosition } from '../traversal/vehicle-dismount-and-handoff.js';
import { biomeAtElevation } from '../world/biome-zones-and-elevation-bands.js';

const R = [[0, 'Apprentice'], [10, 'Runner'], [24, 'Pathfinder'], [48, 'Vanguard'], [80, 'Glacier'], [120, 'Legend']];

export function computeExpeditionRank(s) {
  const sc = s.contractsCompleted * 2 + s.discoveryCount + s.ownedUpgrades.size * 3;
  s.rankName = R.reduce((a, [m, r]) => (sc >= m ? r : a), 'Apprentice');
  return { score: sc, rank: s.rankName };
}

export function stepExpeditionSystems(s, imp, dt) {
  let discovery = null; let delivery = null;
  if (s.mode === 'play' && !s.shotMode) {
    updateCargoIntegrity(s, imp, dt); recordTelemetrySample(s, dt); refreshRouteTradeoffTimers(s);
    const rad = scanNearbyDiscoveries(s);
    if (rad.newlyClaimed?.claimed) discovery = rad.newlyClaimed;
    delivery = checkContractArrival(s);
    if (discovery || delivery) computeExpeditionRank(s);
  }
  const a = activePlayerPosition(s);
  s.currentBiome = biomeAtElevation(a.elevM, s.frostElevation).name;
  s.navigation = { ...computeDestinationBearing(s), ...headingToCompass(a.yaw) };
  s.passWarning = nextPassWarningBanner(s);
  return { discovery, delivery };
}
