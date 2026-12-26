import * as T from '../../vendor/three.module.min.js';
import { mkMats, addBox, addCyl } from '../render/three-scene-and-renderer.js';

export function createTwinHydroDam() {
  const g = new T.Group();
  const [conc, dark, red, water, foam] = mkMats([
    [0xdcd5c7, .86], [0x62707d, .88], [0xd94426, .42, .35],
    [0x3ec2d1, .18, 0, false, 0x166370, .35], [0xf4fbff, .45]
  ]);
  addBox(g, 108, 44, 16, conc, 0, 14, 0).receiveShadow = true;
  addBox(g, 114, 3.2, 18.5, dark, 0, 37, 0, false);
  for (const x of [-38, -12, 12, 38]) addBox(g, 6.4, 42, 22, conc, x, 12, 5.5).rotation.x = .14;
  for (const x of [-25, 25]) {
    addBox(g, 12, 16, 12, conc, x, 45, 0);
    addBox(g, 13.6, 2.8, 13.6, red, x, 54, 0, false);
    addBox(g, 14, 34, 2.4, water, x, 18, 9.2, false).rotation.x = -.18;
    addCyl(g, 8.5, 11, 5, 12, foam, x, 1.5, 14.5, false);
  }
  g.name = 'twin-hydro-dam';
  return g;
}
