import * as T from '../../vendor/three.module.min.js';
import { mkMats, addPart, addBox, addCyl, addCone } from '../render/three-scene-and-renderer.js';

export function createGlacierRadioMast() {
  const g = new T.Group();
  const [base, red, white, strobeM] = mkMats([
    [0xcdd6de, .76],
    [0xd93821, .42, .35],
    [0xf9fbff, .45],
    [0xff5a36, .3, 0, false, 0xff3b1f, 1.4]
  ]);
  addBox(g, 20, 14, 16, base, 0, 1, 0);
  for (let i = 0; i < 6; i++) {
    addCyl(g, 4.2 - i * .55, 4.8 - i * .55, 10.5, 6, i % 2 ? white : red, 0, 13 + i * 10.2, 0);
  }
  addCone(g, 7.2, 3.2, 14, white, 5.5, 44, 0, false).rotation.z = -1.2;
  addPart(g, new T.TorusGeometry(6.8, .7, 8, 16), red, 0, 58, 0, false).rotation.x = 1.571;
  addPart(g, new T.SphereGeometry(2.1, 8, 8), strobeM, 0, 75, 0, false);
  g.userData.update = (_dt, t) => { strobeM.emissiveIntensity = .8 + Math.sin(t * 4.5) * .7; };
  g.name = 'glacier-radio-mast';
  return g;
}
