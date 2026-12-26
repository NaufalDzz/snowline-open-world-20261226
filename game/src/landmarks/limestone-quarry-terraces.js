import * as THREE from '../../vendor/three.module.min.js';
import { mkMats, addBox, addCyl } from '../render/three-scene-and-renderer.js';

export function createLimestoneQuarryTerraces() {
  const g = new THREE.Group();
  const [lime, cut, crane, dark] = mkMats([
    [0xe3d6bd, .88],
    [0xc9b392, .9],
    [0xd98a22, .45, .4],
    [0x3b4852, .7]
  ]);
  const tiers = [
    [68, 12, 44, 0, 0],
    [54, 12, 34, 11, -5],
    [40, 12, 24, 22, -10],
    [26, 11, 16, 32, -14]
  ];
  tiers.forEach(([w, h, d, y, z], i) => {
    addBox(g, w, h, d, i % 2 ? cut : lime, 0, y, z).receiveShadow = true;
  });
  addBox(g, 3.2, 34, 3.2, crane, 16, 36, -4);
  addBox(g, 28, 2.2, 2.2, crane, 4, 51, -4).rotation.z = .22;
  addCyl(g, 6.5, 4.2, 11, 8, dark, -18, 17, 6, false);
  g.name = 'limestone-quarry-terraces';
  return g;
}
