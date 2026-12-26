import * as T from '../../vendor/three.module.min.js';
import { VS_W, buildRibbonGeo, mkMat, mkShader } from './three-scene-and-renderer.js';
import { terrainHeight, terrainElevation } from '../world/basin-heightfield-terrain.js';
import { ROAD_SEGMENTS } from '../world/road-network-and-passes.js';

const { cos, sin, min } = Math;
const rSh = (col, uFr) => mkShader(
  { c: { value: new T.Color(col) }, uFr },
  'varying vec2 vU;varying float vY;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
  `#define S smoothstep
   uniform vec3 c;uniform float uFr;varying vec2 vU;varying float vY;void main(){
   float ex=min(vU.x,1.-vU.x),sn=S(uFr-42.,uFr+26.,865.+vY*4.);
   float rt=sin(vU.y*2.+vU.x*7.)*.04-S(.26,.08,abs(abs(vU.x-.5)-.22))*.1;
   vec3 b=mix(c*(.92+rt),vec3(.88,.92,.97),sn*(.36+(1.-S(.08,.34,ex))*.58));
   gl_FragColor=vec4(b*vec3(.96,.91,.84),S(.0,.18+sn*.14,ex));}`,
  { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }
);
const gm = (c, o) => mkShader(
  { c: { value: new T.Color(c) }, o: { value: o } }, VS_W,
  'uniform vec3 c;uniform float o;varying vec3 vW;void main(){gl_FragColor=vec4(c,o*smoothstep(14.,30.,length(cameraPosition-vW)));}',
  { transparent: true, depthWrite: false, side: 2 }
);

export function createRoadsAndTracks(scene) {
  const g = new T.Group(); const sc = new Map(); const rY = (o) => (x, z) => terrainHeight(x, z) + o; const uFr = { value: 1420 };
  const mats = { valley: rSh(0x6e726d, uFr), high: rSh(0x9a856b, uFr), shortcut: rSh(0xb48e56, uFr) };
  for (const s of ROAD_SEGMENTS) {
    const m = new T.Mesh(buildRibbonGeo(s.points, s.width * .84, rY(.1), 5), mats[s.tier] || mats.high);
    if (s.tier === 'shortcut') { m.visible = false; sc.set(s.id, m); } g.add(m);
  }
  const hiM = gm(0xf4b63d, .62); const vaM = gm(0x26b7c2, .45); let hiR = null; let vaR = null; let rKey = '';
  const rG = new T.BoxGeometry(.3, .04, 2.5);
  const rMat = Object.assign(mkMat(0xffffff, .95), {
    transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8
  });
  const trs = [0, 1].map(() => { const m = new T.InstancedMesh(rG, rMat, 300); m.count = 0; g.add(m); return m; });
  const d = new T.Object3D(); const col = new T.Color(); scene.add(g);
  const mkR = (p, w, o, m) => (p.length > 1 ? (g.add(new T.Mesh(buildRibbonGeo(p, w, rY(o), 5), m)), g.children.at(-1)) : null);
  return {
    group: g,
    update(st) {
      g.visible = st.mode !== 'outpost'; if (!g.visible) return;
      const fr = st.frostElevation ?? 1420; uFr.value = fr;
      sc.forEach((m, id) => { m.visible = !!st.unlockedShortcuts?.has(id); });
      const hp = st.highRoutePoints || []; const vp = st.valleyRoutePoints || [];
      const k = `${st.activeContractIndex}|${hp.length}|${vp.length}`;
      if (k !== rKey) {
        rKey = k; for (const o of [hiR, vaR]) if (o) { g.remove(o); o.geometry.dispose(); }
        hiR = mkR(hp, .52, .22, hiM); vaR = mkR(vp, .5, .18, vaM);
      }
      hiM.uniforms.o.value = st.selectedRouteChoice === 'high' ? .62 : .2;
      vaM.uniforms.o.value = st.selectedRouteChoice === 'valley' ? .6 : .2;
      const ls = st.tracks || []; const cnt = min(300, ls.length); const ofs = ls.length - cnt;
      for (let i = 0; i < cnt; i++) {
        const tr = ls[ofs + i]; const hw = (tr.width || 2.2) * .5; const cy = cos(tr.yaw || 0); const sy = sin(tr.yaw || 0);
        col.setHex((tr.elevM ?? terrainElevation(tr.x, tr.z)) >= fr - 18 ? 0x547ea0 : 0x453528); d.rotation.set(0, -(tr.yaw || 0), 0);
        for (let s = 0; s < 2; s++) {
          const px = tr.x + (s ? hw : -hw) * cy; const pz = tr.z + (s ? hw : -hw) * sy;
          d.position.set(px, terrainHeight(px, pz) + .18, pz); d.updateMatrix(); trs[s].setMatrixAt(i, d.matrix); trs[s].setColorAt(i, col);
        }
      }
      trs.forEach((m) => { m.count = cnt; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    }
  };
}
