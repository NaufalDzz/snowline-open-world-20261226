import * as T from '../../vendor/three.module.min.js';
import { mkMats, addPart, addBox, addCyl, addCone } from '../render/three-scene-and-renderer.js';

export function createHotspringVillageTerrace() {
  const g = new T.Group();
  const [st, w, r, pl] = mkMats([
    [0xd9d1c2, .85], [0xf7efe0, .78], [0xc94a29, .65], [0x35c9c4, .15, 0, false, 0x166e75, .45]
  ]);
  const sm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .42 });
  addCyl(g, 32, 37, 14, 14, st, 0, -2, 0, false).receiveShadow = true;
  addCyl(g, 16, 16, 1.4, 18, pl, 2, 5.2, 5, false);
  for (const [x, z, wd, h, d] of [[-16, -12, 14, 10, 11], [4, -16, 16, 12, 12], [20, -6, 13, 9.5, 10]]) {
    addBox(g, wd, h, d, w, x, 5 + h * .5, z);
    addCone(g, wd * .78, 6.8, 4, r, x, 8.2 + h, z).rotation.y = .785;
  }
  const pf = [0, 1, 2, 3].map((i) =>
    addPart(g, new T.SphereGeometry(3.4 + i * .6, 8, 6), sm, -4 + i * 3.5, 9 + i * 2.8, 4, false)
  );
  g.userData.update = (_dt, t) => {
    pf.forEach((p, i) => { p.position.y = 8.5 + ((t * 2.2 + i * 3.2) % 12); });
  };
  g.name = 'hotspring-village-terrace'; return g;
}
