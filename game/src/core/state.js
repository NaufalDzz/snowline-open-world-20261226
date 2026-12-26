// Canonical shared game state.
import { createRng, normalizeSeed } from './deterministic-rng.js';
import { terrainElevation, terrainHeight } from '../world/basin-heightfield-terrain.js';
import { START_FROST_ELEV_M } from '../world/freeze-line-drops-every-minute.js';

export function createInitialState(seed = 1) {
  const s = normalizeSeed(seed);
  const x = -160; const z = 224; const e = terrainElevation(x, z); const y = terrainHeight(x, z);
  return {
    seed: s, rng: createRng(s), timeSec: 0, dt: 1 / 60, mode: 'title', shotMode: null,
    audioMuted: false, audioUnlocked: false, dayHour: 16.75, freezePaused: false, freezeRateScale: 1,
    freezeElapsedSec: 0, frostElevation: START_FROST_ELEV_M, traversalMode: 'truck',
    truck: {
      x, y, z, yaw: 0.44, pitch: 0.04, roll: 0, vx: 0, vz: 0, speedMs: 0, speedKmh: 0, gear: 1, rpm: 950,
      steerAngle: 0, wheelSpin: 0, suspensionOffset: 0, suspensionVel: 0, gripPct: 92, slipPct: 8, fuelPct: 94,
      chainsActive: true, plowActive: false, winchActive: false, winchAnchor: null, hazardsOn: false,
      braking: false, elevM: e, onRoad: true,
    },
    courier: {
      x: x - 6, y, z: z - 4, yaw: 0.44, speedMs: 0, staminaPct: 100, warmthPct: 96,
      climbing: false, gliding: false, glideVy: 0, stridePhase: 0, elevM: e,
    },
    weather: { windSpeedMs: 5.4, windDirRad: 0.9, gustFactor: 0.25, snowIntensity: 0.22 },
    tracks: [], unlockedShortcuts: new Set(), activeContractIndex: 13, selectedRouteChoice: 'high',
    activeRoutePoints: [], highRoutePoints: [], valleyRoutePoints: [], routeStats: {},
    contractsCompleted: 13, cargoIntegrityPct: 98, credits: 680, rankName: 'Pathfinder',
    ownedUpgrades: new Set(['studded-chains', 'thermal-parka']), activeDiscovery: null, discoveredIds: new Set(),
    discoveryCount: 18, cairnsFound: 18, overlooksFound: 11, cachesFound: 9, telemetrySamples: [], lastDebrief: null,
    camera: { x: x - 12, y: y + 15, z: z + 21, lookX: x + 195, lookY: y - 43, lookZ: z - 235, fov: 56, jolt: 0, hitstopSec: 0 },
    toasts: [], stats: { distanceDrivenM: 0, distanceWalkedM: 0, distanceGlidedM: 0, passesCleared: 4 },
  };
}
