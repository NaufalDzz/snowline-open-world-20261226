import * as T from '../../vendor/three.module.min.js';
import { buildRibbonGeo, mkMat, mkShader } from './three-scene-and-renderer.js';
import { LAKE_Y, terrainHeight } from '../world/basin-heightfield-terrain.js';
import { LAKE_CENTER, RIVER_BRANCHES } from '../world/glacial-lake-and-river-bed.js';

export function createWaterSystem(scene) {
  const g = new T.Group(); const u = { uT: { value: 0 }, uSun: { value: new T.Vector3(.56, .24, -.79).normalize() } };
  const lG = new T.PlaneGeometry(520, 420, 64, 64).rotateX(-1.5708);
  const pos = lG.attributes.position; const dp = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) dp[i] = Math.max(0, LAKE_Y - terrainHeight(pos.getX(i) + LAKE_CENTER.x, pos.getZ(i) + LAKE_CENTER.z));
  lG.setAttribute('aD', new T.BufferAttribute(dp, 1));
  const lake = new T.Mesh(lG, mkShader(
    u,
    `attribute float aD;varying float vD;varying vec3 vW;void main(){vD=aD;vec4 w=modelMatrix*vec4(position,1.);
     vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `#define V vec3
     #define S smoothstep
     uniform float uT;uniform V uSun;varying float vD;varying V vW;void main(){vec2 p=vW.xz*.13;
     float r=(sin(p.x*1.7+p.y*.9+uT*1.3)+sin(p.x*.8-p.y*2.1-uT*1.1)+sin((p.x-p.y)*3.1+uT*1.6))*.33;
     float fm=S(1.4,.05,vD)*(.55+.45*sin(p.x*3.5+p.y*2.8-uT*2.2));
     V c=mix(mix(V(.02,.38,.56),V(.14,.79,.82),S(12.,1.2,vD)),V(.64,.91,.88),(1.-S(.2,4.4,vD))*.52)+V(.95,.98,.99)*fm*.44;
     float nd=max(dot(normalize(V(r*.06,1.,r*.05)),normalize(normalize(cameraPosition-vW)+uSun)),0.);
     gl_FragColor=vec4(c+V(1.,.93,.74)*(pow(nd,24.)*.35+pow(nd,84.)*.95)+V(.02,.05,.06)*r,.96);}`,
    { transparent: true }
  ));
  lake.position.set(LAKE_CENTER.x, LAKE_Y, LAKE_CENTER.z); g.add(lake);
  const rM = Object.assign(mkMat(0x2899aa, .35), {
    transparent: true, opacity: .76, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1
  });
  const yFn = (x, z) => Math.max(LAKE_Y + .18, terrainHeight(x, z) + .16);
  for (const br of RIVER_BRANCHES) {
    const pts = br.points.filter(([x, z]) => terrainHeight(x, z) < 34);
    if (pts.length > 1) g.add(new T.Mesh(buildRibbonGeo(pts, br.width * .18, yFn, 6), rM));
  }
  scene.add(g);
  return { group: g, update(st) { g.visible = st.mode !== 'outpost'; u.uT.value = st.timeSec || 0; } };
}
