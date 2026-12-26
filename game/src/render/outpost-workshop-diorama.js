import * as T from '../../vendor/three.module.min.js';
import { mkMats, addBoxes, addPart, addCyl, addCone } from './three-scene-and-renderer.js';
import { buildPostTruckModel, applyTruckVisualState } from './post-truck-vehicle-mesh.js';

export const WORKSHOP_POS = { x: 0, y: -180, z: 0 };

function plankTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#986032' : '#af7442'; g.fillRect(0, i * 8, 64, 7); g.fillStyle = '#5a361a'; g.fillRect(0, i * 8 + 7, 64, 1);
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.repeat.set(5, 5); return t;
}

export function createOutpostWorkshop(scene) {
  const g = new T.Group(); g.position.set(0, WORKSHOP_POS.y, 0); g.visible = false;
  const M = [
    new T.MeshStandardMaterial({ map: plankTex(), roughness: .76 }),
    ...mkMats([
      [0x59361d, .84], [0xf0e6d2, .84], [0xbc864c, .78], [0x68727c, .9, 0, 1], [0xd93d26, .42],
      [0xffd67a, .2, 0, 0, 0xff7c10, 2.2], [0xf4f7fc, .54, 0, 1], [0x4c6b88, .82, 0, 1], [0x215734, .86],
      [0x262d35, .88], [0x24a6e8, .5, 0, 0, 0x1a7ab0, .35], [0xe63608, .3, 0, 0, 0xc82400, 1.5], [0xff9612, .25, 0, 0, 0xff6200, 1.7]
    ])
  ];
  addBoxes(g, M, [
    [26, .8, 20, 0, 0, -.4, 0], [.8, 8, 20, 2, -10.2, 4, 0], [5.8, 8, .8, 2, -7.4, 4, -8.6], [4.8, 8, .8, 2, 8.2, 4, -8.6],
    [22, 1.3, 1.1, 1, 0, 7.2, -8.6], [2.6, 5.2, 2.4, 4, -8.2, 2.6, -5.8], [1.7, 2.2, .6, 10, -8.1, 1.45, -4.5],
    [1.15, .95, .34, 12, -8.1, 1.32, -4.24], [.74, .64, .34, 13, -8.1, 1.2, -4.15], [3.2, .28, 2.8, 1, -8.1, 5.2, -5.8],
    [3.1, 2.1, .14, 1, -6.5, 3.6, -8.1], [2.7, 1.7, .16, 2, -6.5, 3.6, -8.06], [1.4, .16, .18, 11, -6.5, 3.8, -8.02],
    [1.2, .88, 1.2, 3, -8.5, .44, -1.8, 1], [1.24, .16, 1.24, 5, -8.5, .56, -1.8], [22, .5, .5, 1, 0, 7.3, -4],
    [.62, 7.6, .62, 1, -4.5, 3.8, -8.2], [.62, 7.6, .62, 1, 5.8, 3.8, -8.2], [.1, 2.1, .1, 1, -3.4, 6.2, -1.5], [.1, 2.1, .1, 1, .8, 6.2, -1.5]
  ], true);
  for (const r of [-.32, .32]) addCyl(g, .11, .12, 1.25, 6, M[1], -8.1, .92, -4.08, 0).rotation.set(0, r, 1.571);
  const lp = new T.SphereGeometry(.32, 8, 8); for (const x of [-3.4, .8]) addPart(g, lp, M[6], x, 5.1, -1.5, 0);
  const pl = (w, h, color, x, y, z, ex = {}) => addPart(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color, ...ex }), x, y, z, 0);
  pl(80, 38, 0x2c6ca8, 0, 15, -40); pl(80, 11, 0xffad52, 0, 4.4, -39.4); pl(80, 8, 0xffe2a8, 0, .5, -39);
  pl(5.5, 12, 0xffd78c, -1.1, 3.2, -3.5, { transparent: true, opacity: .16, depthWrite: false, side: 2 }).rotation.set(.35, .1, -.28);
  for (const [x, y, z, r, h, mi] of [
    [-4.6, 5.2, -36, 7.2, 18, 8], [-.8, 6.2, -34, 6.8, 21, 8], [3.1, 5.8, -35, 8.2, 19.5, 8],
    [-3.8, 1.8, -14, 1.6, 5.6, 9], [-1.8, 1.5, -16, 1.5, 4.8, 9], [1.8, 1.6, -15, 1.6, 5.2, 9]
  ]) {
    addCone(g, r, h, 4, M[mi], x, y, z, 0);
    if (mi === 8) addCone(g, r * .44, h * .39, 4, M[7], x, y + h * .34, z, 0);
  }
  for (const [c, i, d, x, y, z] of [[0xffaa38, 52, 28, -3.6, 5.1, 1.8], [0xfff0cf, 50, 36, 4.6, 5, 6.8], [0xff6810, 42, 18, -7.2, 1.6, -3.2]]) {
    const l = new T.PointLight(c, i, d, 1.2); l.position.set(x, y, z); g.add(l);
  }
  const truck = buildPostTruckModel(); truck.position.set(-1.35, 0, .65); truck.rotation.y = Math.PI - .68; g.add(truck); scene.add(g);
  return {
    group: g, showcaseTruck: truck,
    update(st) {
      const on = st.mode === 'outpost'; g.visible = on; if (!on) return;
      truck.rotation.y = Math.PI - .68 + Math.sin((st.timeSec || 0) * .26) * .05; applyTruckVisualState(truck, st);
      Object.assign(st.camera, { x: 3.1, y: WORKSHOP_POS.y + 3.05, z: 9, lookX: .75, lookY: WORKSHOP_POS.y + 1.4, lookZ: -.2, fov: 46 });
    }
  };
}
