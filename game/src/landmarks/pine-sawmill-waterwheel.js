import * as T from '../../vendor/three.module.min.js';
import { mkMats, addBox, addCyl, addCone, addPart } from '../render/three-scene-and-renderer.js';

export function createPineSawmillWaterwheel() {
  const g = new T.Group();
  const [tb, rf, st, lg] = mkMats([[0x8b5a34, .84], [0xc24a2b, .68], [0x9aa3ab, .9], [0xb6814e, .86]]);
  addBox(g, 38, 14, 24, st, 0, -3, 0, false);
  addBox(g, 32, 14, 18, tb, 0, 11, 0);
  const r = addCone(g, 24, 10, 4, rf, 0, 23, 0);
  r.rotation.y = .785; r.scale.set(1.2, 1, .85);
  addCyl(g, 1.8, 2.5, 22, 10, st, -12, 24, -6, false);
  const wh = new T.Group(); wh.position.set(17.5, 9, 0);
  addPart(wh, new T.TorusGeometry(8.2, 1.1, 8, 16), tb, 0, 0, 0, false).rotation.y = 1.571;
  for (let i = 0; i < 8; i++) {
    addBox(wh, 1.1, 16, 1.4, lg, 0, 0, 0, false).rotation.x = i * .7854;
  }
  g.add(wh);
  for (let i = 0; i < 4; i++) {
    addCyl(g, 1.2, 1.2, 14, 8, lg, -14 + i * 2.5, 5.2, 13, false).rotation.x = 1.571;
  }
  g.userData.update = (dt) => { wh.rotation.x += dt * .65; };
  g.name = 'pine-sawmill-waterwheel'; return g;
}
