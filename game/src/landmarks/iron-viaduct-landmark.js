import * as T from '../../vendor/three.module.min.js';
import { mkMats, addBox, addPart } from '../render/three-scene-and-renderer.js';

export function createIronViaductLandmark() {
  const g = new T.Group();
  const [ir, st, dk, lp] = mkMats([
    [0xc93b24, .48, .35], [0xd9d1c3, .88], [0x3b4249, .82], [0xffd27a, .3, 0, false, 0xff9b2f, .85]
  ]);
  const dy = 38;
  addBox(g, 136, 2.8, 9.5, dk, 0, dy, 0).receiveShadow = true;
  for (const s of [-4.4, 4.4]) addBox(g, 136, 1.5, .55, ir, 0, dy + 2, s, false);
  const ps = [-56, -28, 0, 28, 56];
  const sp = new T.SphereGeometry(.9, 8, 8);
  const ar = new T.TorusGeometry(13.2, 1.45, 8, 18, Math.PI);
  for (const x of ps) {
    addBox(g, 5.6, dy + 18, 9.2, st, x, (dy - 18) * .5, 0);
    addBox(g, 7.2, 2.2, 10.6, ir, x, dy - 1.8, 0, false);
    addPart(g, sp, lp, x, dy + 5.2, 4.2, false);
  }
  for (let i = 0; i < 4; i++) {
    const mx = (ps[i] + ps[i + 1]) * .5;
    addPart(g, ar, ir, mx, dy - 14.5, 0);
    for (const dx of [-8, 0, 8]) addBox(g, .9, 13, 6.2, ir, mx + dx, dy - 7.5, 0, false);
  }
  g.name = 'iron-viaduct'; return g;
}
