import * as THREE from '../../vendor/three.module.min.js';
import { mkMats, addPart, addBox, addCyl, addCone } from '../render/three-scene-and-renderer.js';

export function createBasaltArchMonolith() {
  const g = new THREE.Group();
  const [basalt, ochre, snow] = mkMats([
    [0x5c646d, .9, 0, true],
    [0xc99c6d, .86, 0, true],
    [0xf4f9ff, .62]
  ]);
  for (const s of [-1, 1]) {
    const leg = addCyl(g, 7.2, 12.5, 48, 7, basalt, s * 20, 14, 0);
    leg.rotation.z = s * .24;
    leg.receiveShadow = true;
    addPart(g, new THREE.DodecahedronGeometry(9.5, 0), ochre, s * 28, 3, s * 4, false).scale.set(1.2, 1.5, .9);
  }
  addPart(g, new THREE.TorusGeometry(20, 6.4, 7, 14, Math.PI), basalt, 0, 30, 0);
  addBox(g, 28, 4.2, 11.5, snow, 0, 51.5, 0, false).rotation.z = .05;
  addCone(g, 7.5, 22, 6, ochre, -14, 48, -2).rotation.z = .14;
  g.name = 'basalt-arch-monolith';
  return g;
}
