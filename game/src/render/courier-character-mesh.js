import * as T from '../../vendor/three.module.min.js';
import { mkMat, mkMats, addBoxes, addPart, addBox, addCyl } from './three-scene-and-renderer.js';

export function createCourierMesh(scene) {
  const g = new T.Group();
  const M = mkMats([
    [0xf0a624, .56], [0x203447, .78], [0x452d1c, .85], [0xf7efe0, .55],
    [0xd9e3ec, .3, .78], [0x1f6e78, .68], [0xefc39e, .7], [0xd93d26, .75]
  ]);
  addBoxes(g, M, [[.64, .8, .38, 0, 0, 1.22, 0, 1], [.48, .64, .3, 5, 0, 1.26, .31, 1]]);
  addCyl(g, .25, .3, .16, 10, M[3], 0, 1.66, 0);
  addPart(g, new T.SphereGeometry(.21, 10, 8), M[6], 0, 1.86, 0);
  addPart(g, new T.SphereGeometry(.23, 10, 8, 0, 6.283, 0, 1.82), M[7], 0, 1.9, 0);
  addCyl(g, .09, .09, .54, 8, M[3], 0, 1.62, .31).rotation.z = 1.571;
  addCyl(g, .03, .03, .86, 6, M[4], .04, 1.32, .48).rotation.z = .52;
  addBox(g, .32, .06, .05, M[4], -.24, 1.66, .48).rotation.z = .52;
  addPart(g, new T.TorusGeometry(.16, .04, 6, 12), M[0], 0, 1.1, .48);
  const lb = (w, h, m, x, y) => {
    const pv = new T.Group(); pv.position.set(x, y, 0); addBox(pv, w, h, w, m, 0, -h * .5, 0); g.add(pv); return pv;
  };
  const [lL, rL] = [-.16, .16].map((x) => { const p = lb(.22, .84, M[1], x, .84); addBox(p, .24, .18, .34, M[2], 0, -.8, -.05); return p; });
  const [lA, rA] = [-.43, .43].map((x) => lb(.18, .68, M[0], x, 1.52));
  const gl = new T.Group(); gl.position.set(0, 2.38, .1); gl.visible = false;
  const wM = Object.assign(mkMat(0xe34b28, .46), { side: 2 });
  for (const s of [-1, 1]) addBox(gl, 2.7, .08, 1.38, wM, s * 1.3, 0, .12).rotation.set(0, s * .22, s * .09);
  addBox(gl, 1.1, .1, 1.48, Object.assign(mkMat(0xfbf4e4), { side: 2 }), 0, 0, 0);
  g.add(gl); scene.add(g);
  return {
    group: g,
    update(st) {
      const m = st.traversalMode; const vis = st.mode !== 'outpost' && (m === 'foot' || m === 'glider');
      g.visible = vis; if (!vis) return;
      const c = st.courier; g.position.set(c.x, c.y, c.z); g.rotation.set(0, -c.yaw, 0); gl.visible = m === 'glider';
      if (m === 'glider') { lL.rotation.x = -.45; rL.rotation.x = -.35; lA.rotation.x = rA.rotation.x = 2.4; return; }
      const a = Math.sin(c.stridePhase || st.timeSec * 3.5) * Math.min(.68, (c.speedMs || 0) * .14);
      lL.rotation.x = a; rL.rotation.x = -a; lA.rotation.x = -a * .85; rA.rotation.x = a * .85;
    }
  };
}
