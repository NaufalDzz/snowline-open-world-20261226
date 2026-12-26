// Shot staging and E2E bridge.
import { elevationToY, terrainElevation, terrainHeight } from '../world/basin-heightfield-terrain.js';
import { COVER_FROST_ELEV_M as F } from '../world/freeze-line-drops-every-minute.js';
import { seedInitialSnowTracks } from '../world/snow-tracks-carved-behind-wheels.js';
import { activateContract } from '../tasks/winter-courier-contracts.js';
import { buildDeliveryDebrief } from '../tasks/delivery-grade-and-debrief.js';
import { seedTelemetryHistory } from '../routes/elevation-and-frost-telemetry.js';
import { getDiscoveryById, claimDiscovery } from '../discoveries/field-sketchbook-catalog.js';
import { computeTireTraction } from '../traversal/tire-grip-on-gravel-and-ice.js';
import { refreshRouteTradeoffTimers } from '../routes/route-tradeoff-decisions.js';

export function parseLaunchParams() {
  const q = new URLSearchParams(location.search);
  return { shot: q.get('shot') || null, autostart: q.get('autostart') === '1', seed: +q.get('seed') || 1 };
}

const put = (a, x, z, yaw) => { const e = terrainElevation(x, z); Object.assign(a, { x, z, elevM: e, y: elevationToY(e), yaw }); };
const cam = (x, y, z, lookX, lookY, lookZ, fov) => ({ x, y, z, lookX, lookY, lookZ, fov, jolt: 0, hitstopSec: 0 });
const r1 = (v) => +v.toFixed(1);

export function applyLaunchStaging(s, p) {
  s.shotMode = p.shot; activateContract(s, 13); seedTelemetryHistory(s);
  const { truck: t, courier: c } = s;
  const set = (o) => Object.assign(s, { freezePaused: true, frostElevation: F, ...o });
  const prep = (n) => { seedInitialSnowTracks(s, n); refreshRouteTradeoffTimers(s); };
  if (p.shot === 'cover') {
    set({ mode: 'play' }); put(t, -160, 224, 0.44); Object.assign(t, { speedMs: 16.1, speedKmh: 58, gear: 3, rpm: 2480 });
    computeTireTraction(s); t.gripPct = 88; t.slipPct = 12; prep(40);
    const cx = t.x - 12.2; const cz = t.z + 21;
    s.camera = cam(cx, Math.max(terrainHeight(cx, cz) + 8.5, t.y + 15.2), cz, t.x + 195, t.y - 43, t.z - 235, 56);
    return;
  }
  if (p.shot === 'onfoot') {
    set({ mode: 'play', traversalMode: 'foot', dayHour: 16.85 });
    put(t, -293, -203, -0.45); t.hazardsOn = true; seedInitialSnowTracks(s, 28);
    put(c, -300.5, -200.5, -0.45); c.warmthPct = 86; c.staminaPct = 92;
    claimDiscovery(s, getDiscoveryById('cairn-19')); s.routeStats.freezeSec = 72;
    s.camera = cam(-288.5, c.y + 3.4, -180, -312, c.y + 11.8, -245, 56); return;
  }
  if (p.shot === 'atlas') { set({ mode: 'atlas' }); prep(28); return; }
  if (p.shot === 'outpost') { set({ mode: 'outpost', dayHour: 16.6 }); put(t, 195, 115, 0.62); s.lastDebrief = buildDeliveryDebrief(s, 46); return; }
  prep(24); if (p.autostart) { s.mode = 'play'; s.frostElevation = F + 100; }
}

export function attachDebugBridge(s, actions) {
  window.__SNOWLINE__ = {
    state: s, actions,
    snapshot() {
      const { truck: t, courier: c } = s;
      return {
        mode: s.mode, traversalMode: s.traversalMode, frostElevation: Math.round(s.frostElevation),
        truck: { x: r1(t.x), z: r1(t.z), speedKmh: t.speedKmh, gripPct: t.gripPct, fuelPct: r1(t.fuelPct) },
        courier: { x: r1(c.x), z: r1(c.z), gliding: c.gliding },
        selectedRouteChoice: s.selectedRouteChoice, tracksCount: s.tracks.length, credits: s.credits,
        ownedUpgrades: [...s.ownedUpgrades], contractsCompleted: s.contractsCompleted, discoveryCount: s.discoveryCount,
      };
    },
  };
}
