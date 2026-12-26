import * as T from '../../vendor/three.module.min.js';
import { mkMats, addPart, addBox, addCyl, addCone } from '../render/three-scene-and-renderer.js';

export function createAbbeyBellSpire() {
  const g = new T.Group();
  const [stone, roof, slate, gold] = mkMats([
    [0xe8e0cf, .82],
    [0xb9472a, .68],
    [0x334857, .56],
    [0xedb342, .28, .7]
  ]);
  addBox(g, 36, 16, 26, stone, 0, -4, 0, false);
  addBox(g, 30, 15, 18, stone, -4, 11.5, 0);
  addCyl(g, .1, 13.5, 31, 3, roof, -4, 22.8, 0, false).rotation.set(1.571, 0, 1.571);
  addBox(g, 11.5, 42, 11.5, stone, 12, 23, 0);
  addCyl(g, 5.2, 6.2, 9, 8, slate, 12, 47.5, 0, false);
  addCone(g, 5.6, 21, 8, slate, 12, 62, 0);
  addPart(g, new T.SphereGeometry(1.4, 8, 8), gold, 12, 73, 0, false);
  const bell = addCone(g, 2.1, 3.2, 10, gold, 12, 46, 0, false);
  g.userData.update = (_dt, t) => { bell.rotation.z = Math.sin(t * 2.1) * .14; };
  g.name = 'abbey-bell-spire';
  return g;
}
