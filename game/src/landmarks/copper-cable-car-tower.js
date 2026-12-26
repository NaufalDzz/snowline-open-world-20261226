import * as T from '../../vendor/three.module.min.js';
import { mkMats, addPart, addBox, addCyl } from '../render/three-scene-and-renderer.js';

export function createCopperCableCarTower() {
  const g = new T.Group();
  const [b, s, c, gl, w] = mkMats([
    [0xc9c2b4, .88], [0xb85832, .42, .5], [0xe33f24, .34, .22],
    [0x9ce2f2, .12, 0, false, 0x3b7687, .35], [0x26323d, .5, .7]
  ]);
  addBox(g, 17, 36, 17, b, 0, -16, 0, false);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addCyl(g, .85, 1.35, 52, 8, s, sx * 4.2, 26, sz * 4.2).rotation.set(-sz * .085, 0, sx * .085);
  }
  for (const y of [14, 28, 42]) addBox(g, 9.5, 1.1, 9.5, s, 0, y, 0, false);
  addBox(g, 30, 2.6, 3.2, s, 0, 51, 0);
  const tr = new T.TorusGeometry(2.6, .55, 8, 14);
  for (const x of [-13.5, 13.5]) {
    addPart(g, tr, s, x, 51, 0, false).rotation.y = 1.571;
    addCyl(g, .18, .18, 220, 6, w, x, 47, -96, false).rotation.x = 1.52;
  }
  const gd = new T.Group(); gd.position.set(13.5, 41, 0);
  addCyl(gd, .3, .3, 9.5, 6, s, 0, 4.8, 0, false);
  addBox(gd, 5.6, 4.4, 7.6, c, 0, 0, 0); addBox(gd, 5.9, 1.8, 6.2, gl, 0, .6, 0, false);
  g.add(gd); g.userData.update = (_dt, t) => { gd.rotation.z = Math.sin(t * 1.1) * .06; };
  g.name = 'copper-cable-car-tower'; return g;
}
