import * as T from '../../vendor/three.module.min.js';
import { mkMats, addBoxes, addPart, addBox, addCyl } from './three-scene-and-renderer.js';

export function buildPostTruckModel() {
  const rt = new T.Group(); const bd = new T.Group(); rt.add(bd);
  const M = mkMats([
    [0x222c35, .72, .25], [0xd93d26, .3, .18], [0xf7f0df, .4], [0x7cc4de, .1, .45],
    [0xffb82e, .25, 0, 0, 0xff9100, 1.4], [0xc18a4e, .76], [0xfff5d4, .2, 0, 0, 0xffe099, 1.3],
    [0xff3b24, .28, 0, 0, 0xe61c00, 1.1], [0xdce6f0, .24, .88]
  ]);
  addBoxes(bd, M, [
    [2.04, .44, 5.1, 0, 0, .76, 0, 1], [2.2, .82, 1.72, 1, 0, 1.35, -1.66, 1], [1.46, .44, .14, 0, 0, 1.36, -2.53],
    [1.36, .06, .06, 8, 0, 1.44, -2.59], [1.36, .06, .06, 8, 0, 1.28, -2.59], [2.28, .92, 1.84, 1, 0, 1.4, -.04, 1],
    [2.1, .92, 1.62, 2, 0, 2.28, 0, 1], [1.76, .62, .06, 3, 0, 2.24, -.83], [.08, .66, .09, 0, 0, 2.24, -.84],
    [1.74, .56, .06, 3, 0, 2.24, .83], [1.98, .12, 1.48, 0, 0, 2.8, .02], [1.34, .22, .26, 4, 0, 2.97, -.42],
    [2.28, .24, 2.26, 1, 0, 1.08, 1.66, 1], [2.28, .64, .15, 1, 0, 1.49, 2.75], [.86, .72, .84, 5, -.45, 1.56, 1.25, 1],
    [.84, .72, .94, 5, .47, 1.56, 1.35, 1], [1.26, .64, .74, 2, -.06, 1.54, 2.18, 1], [.34, .1, .12, 1, -.06, 1.88, 2.18],
    [.12, .1, .34, 1, -.06, 1.88, 2.18], [2.42, .34, .34, 0, 0, .94, -2.64], [1.6, .09, .09, 0, 0, 1.56, -2.74]
  ]);
  for (const s of [-1, 1]) addBoxes(bd, M, [
    [.06, .58, 1.24, 3, s * 1.07, 2.24, 0], [.08, .64, .09, 0, s * 1.07, 2.24, -.64], [.08, .64, .09, 0, s * 1.07, 2.24, .06],
    [.24, .06, .06, 0, s * 1.18, 2.14, -.64], [.1, .34, .22, 0, s * 1.3, 2.18, -.64], [.14, .64, 2.26, 1, s * 1.08, 1.49, 1.66, 1],
    [.36, .24, .12, 6, s * .82, 1.42, -2.55], [.36, .22, .12, 7, s * .78, 1.24, 2.82],
    [.24, .18, 1.3, 0, s * 1.14, 1.18, -1.56], [.24, .18, 1.3, 0, s * 1.14, 1.18, 1.52], [.09, .62, .09, 0, s * .74, 1.25, -2.74]
  ]);
  addCyl(bd, .18, .18, .68, 10, M[8], 0, 1.04, -2.76, 0).rotation.z = 1.571;
  const pl = addBox(bd, 2.75, .76, .22, M[2], 0, .72, -3.05, 0); pl.rotation.x = -.28; pl.visible = false;
  const wh = []; const ch = []; const cg = (r, h, n) => new T.CylinderGeometry(r, r, h, n).rotateZ(1.571);
  const [wG, rG, hG, lG] = [cg(.58, .46, 18), cg(.32, .48, 12), cg(.14, .51, 8), new T.BoxGeometry(.5, .06, .07)];
  const cG = new T.TorusGeometry(.57, .05, 6, 16).rotateY(1.571);
  for (const [wx, wz, fr] of [[-1.18, -1.56, 1], [1.18, -1.56, 1], [-1.18, 1.52, 0], [1.18, 1.52, 0]]) {
    const pv = new T.Group(); pv.position.set(wx, .58, wz); const sp = new T.Group(); const cn = new T.Group();
    addPart(cn, cG, M[8], 0, 0, 0, 0);
    for (let k = 0; k < 6; k++) { const a = k * 1.047; addPart(cn, lG, M[8], 0, Math.cos(a) * .58, Math.sin(a) * .58, 0).rotation.x = a; }
    sp.add(cn); ch.push(cn); for (const [g, i, s] of [[wG, 0, 1], [rG, 8, 0], [hG, 0, 0]]) addPart(sp, g, M[i], 0, 0, 0, !!s);
    pv.add(sp); rt.add(pv); wh.push({ pv, sp, fr });
  }
  rt.userData = { bd, wh, ch, pl, bcn: M[4], til: M[7] }; return rt;
}

export function applyTruckVisualState(truck, st) {
  const { bd, wh, ch, pl, bcn, til } = truck.userData; const t = st.truck || {}; const el = st.timeSec || 0; const up = st.ownedUpgrades;
  pl.visible = !!(t.plowActive || up?.has('roof-plow'));
  const on = !!(t.chainsActive || up?.has('studded-chains')); ch.forEach((c) => { c.visible = on; });
  wh.forEach((w) => { w.sp.rotation.x = -(t.wheelSpin || 0); if (w.fr) w.pv.rotation.y = -(t.steerAngle || 0) * .85; });
  bd.position.y = (t.suspensionOffset || 0) + Math.sin(el * 9) * Math.min(.03, Math.abs(t.speedMs || 0) * .002);
  const hz = !!(t.hazardsOn || st.traversalMode === 'foot'); const blk = Math.sin(el * 8.2) > 0 ? 2 : .3;
  bcn.emissiveIntensity = hz ? blk : .95 + Math.sin(el * 5) * .45; til.emissiveIntensity = t.braking ? 2.2 : (hz ? blk : .9);
}

export function createPostTruckMesh(scene) {
  const group = buildPostTruckModel(); scene.add(group);
  return {
    group,
    update(st) {
      const t = st.truck; group.visible = st.mode !== 'outpost';
      group.position.set(t.x, t.y, t.z); group.rotation.set(t.pitch || 0, -t.yaw, t.roll || 0, 'YXZ'); applyTruckVisualState(group, st);
    }
  };
}
