import * as T from '../../vendor/three.module.min.js';
import { mkMat, mkMats, addPart, addCyl } from '../render/three-scene-and-renderer.js';

export function createSummitSurveyCairn() {
  const g = new T.Group();
  const [rk, sl, br] = mkMats([
    [0xd3c7b2, .9, 0, 1],
    [0x5c6975, .85, 0, 1],
    [0xe6ad39, .3, .72, 0, 0x9c6210, .4]
  ]);
  const fl = Object.assign(mkMat(0xe04224, .55), { side: 2 });
  addCyl(g, 11, 14, 10, 10, sl, 0, -3.5, 0, 0).receiveShadow = true;
  for (const [r, h, y] of [[5.4, 3.4, 3.2], [4.1, 3, 6.2], [3, 2.6, 8.8], [2, 2.2, 11.1]]) {
    addCyl(g, r * .86, r, h, 8, rk, 0, y, 0);
  }
  addCyl(g, .28, .36, 11.5, 8, br, 0, 17.5, 0, 0);
  const pr = addPart(g, new T.OctahedronGeometry(1.75, 0), br, 0, 23.6, 0, 0);
  const pn = addPart(g, new T.PlaneGeometry(5.6, 2.2), fl, 2.9, 20.6, 0, 0);
  g.userData.update = (_dt, t) => {
    pr.rotation.y = t * 1.1;
    pn.rotation.y = Math.sin(t * 3.4) * .28;
  };
  g.name = 'summit-survey-cairn'; return g;
}
