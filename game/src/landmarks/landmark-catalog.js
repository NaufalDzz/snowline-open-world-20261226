import * as T from '../../vendor/three.module.min.js';
import { LANDMARK_SITES } from '../world/settlements-and-outposts.js';
import { elevationToY, terrainHeight } from '../world/basin-heightfield-terrain.js';
import { createIronViaductLandmark as l0 } from './iron-viaduct-landmark.js';
import { createRedObservatoryDome as l1 } from './red-observatory-dome.js';
import { createTwinHydroDam as l2 } from './twin-hydro-dam.js';
import { createCopperCableCarTower as l3 } from './copper-cable-car-tower.js';
import { createAbbeyBellSpire as l4 } from './abbey-bell-spire.js';
import { createBasaltArchMonolith as l5 } from './basalt-arch-monolith.js';
import { createLimestoneQuarryTerraces as l6 } from './limestone-quarry-terraces.js';
import { createPineSawmillWaterwheel as l7 } from './pine-sawmill-waterwheel.js';
import { createHotspringVillageTerrace as l8 } from './hotspring-village-terrace.js';
import { createGlacierRadioMast as l9 } from './glacier-radio-mast.js';
import { createCoveredClockBridge as l10 } from './covered-clock-bridge.js';
import { createSummitSurveyCairn as l11 } from './summit-survey-cairn.js';

const SPEC = [
  [l0, -.64, 1.45], [l1, -.55, 1.9], [l2, .62, 1.5], [l3, .72, 1.18], [l4, .4, 1.2], [l5, .85, 1.25],
  [l6, -.95, 1.2], [l7, .6, 1.15], [l8, .25, 1.15], [l9, .15, 1.9], [l10, -.35, 1.15], [l11, .2, 1.35]
];

export function buildAllLandmarks(scene) {
  const rt = new T.Group(); const list = [];
  LANDMARK_SITES.forEach((s, i) => {
    const [fn, ry, sc] = SPEC[i] || []; if (!fn) return;
    const m = fn(); const gy = terrainHeight(s.x, s.z); const y = i ? gy : Math.max(gy, elevationToY(1285) - 38 * sc);
    m.position.set(s.x, y, s.z); m.rotation.y = ry; m.scale.setScalar(sc);
    rt.add(m); list.push({ ...s, mesh: m, worldPos: new T.Vector3(s.x, y + s.heightM * sc, s.z) });
  });
  const crn = l11(); crn.scale.setScalar(.24); crn.position.set(-304.5, terrainHeight(-304.5, -200.5), -200.5);
  rt.add(crn); scene.add(rt);
  return {
    list,
    update(st) {
      const dt = st.dt || .016; const el = st.timeSec || 0; rt.visible = st.mode !== 'outpost';
      for (const it of list) it.mesh.userData.update?.(dt, el);
      crn.userData.update?.(dt, el);
    }
  };
}
