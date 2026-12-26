import * as T from '../../vendor/three.module.min.js';
import { mkMats, addPart, addBox, addCyl, addCone } from '../render/three-scene-and-renderer.js';

export function createRedObservatoryDome() {
  const g = new T.Group();
  const [p, w, c, t, gl] = mkMats([
    [0xd7cfc0, .85], [0xf4eee0, .72], [0xc93a24, .32, .55],
    [0xe3a845, .35, .65], [0xffe4a1, .3, 0, false, 0xffa73b, .9]
  ]);
  addCyl(g, 20, 25, 22, 12, p, 0, -3, 0, false).receiveShadow = true;
  addCyl(g, 16, 17, 17, 20, w, 0, 15.5, 0);
  addCyl(g, 17.4, 17.4, 2.2, 20, t, 0, 24.4, 0, false);
  const tr = new T.Group(); tr.position.y = 25;
  addPart(tr, new T.SphereGeometry(16.2, 20, 12, 0, 6.283, 0, 1.7), c, 0, 0, 0);
  addBox(tr, 4.2, 14, 18, t, 0, 8.2, 5.5, false).rotation.x = -.35;
  addCyl(tr, 1.5, 1.9, 15, 10, w, 0, 10.5, 10.5, false).rotation.x = 1.1;
  addPart(tr, new T.SphereGeometry(1.4, 8, 8), gl, 0, 17.4, 0, false);
  g.add(tr);
  addBox(g, 22, 11, 13, w, -19, 12.5, 0);
  addCone(g, 16, 6.5, 4, c, -19, 21.2, 0, false).rotation.y = .785;
  g.userData.update = (_dt, tm) => { tr.rotation.y = Math.sin(tm * .16) * .65; };
  g.name = 'red-observatory-dome'; return g;
}
