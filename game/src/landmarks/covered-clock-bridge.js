import * as THREE from '../../vendor/three.module.min.js';
import { mkMats, addBox, addCyl, addCone } from '../render/three-scene-and-renderer.js';

export function createCoveredClockBridge() {
  const g = new THREE.Group();
  const [stone, timber, roofM, dialM] = mkMats([
    [0xd6cebf, .88],
    [0x9b643b, .8],
    [0xb84326, .68],
    [0xfff8e6, .3, 0, false, 0xffe49e, .45]
  ]);
  addBox(g, 74, 3.2, 13, timber, 0, 14, 0);
  for (const x of [-28, 0, 28]) addBox(g, 7, 26, 14, stone, x, 1, 0);
  for (const z of [-5.8, 5.8]) addBox(g, 70, 8.5, 1.1, timber, 0, 19.8, z, false);
  addCyl(g, .1, 10.5, 74, 3, roofM, 0, 28.2, 0).rotation.set(1.571, 0, 1.571);
  addBox(g, 11, 22, 11, stone, 0, 35, 0);
  addCone(g, 7.8, 12, 4, roofM, 0, 52, 0, false).rotation.y = .785;
  for (const z of [-5.8, 5.8]) {
    addCyl(g, 3.4, 3.4, .6, 14, dialM, 0, 39, z, false).rotation.x = 1.571;
  }
  g.name = 'covered-clock-bridge';
  return g;
}
