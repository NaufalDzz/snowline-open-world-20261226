import * as T from '../../vendor/three.module.min.js';
import { WORLD_HALF, terrainElevation, elevationToY } from '../world/basin-heightfield-terrain.js';
import { mkShader } from './three-scene-and-renderer.js';

export function createTerrainMesh(scene) {
  const geo = new T.PlaneGeometry(WORLD_HALF * 2, WORLD_HALF * 2, 256, 256).rotateX(-1.5708);
  const pos = geo.attributes.position; const ev = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) { const e = terrainElevation(pos.getX(i), pos.getZ(i)); ev[i] = e; pos.setY(i, elevationToY(e)); }
  geo.setAttribute('aE', new T.BufferAttribute(ev, 1)); geo.computeVertexNormals();
  const u = { uFr: { value: 1420 }, uT: { value: 0 }, uSun: { value: new T.Vector3(-.62, .34, .7).normalize() } };
  const mesh = new T.Mesh(geo, mkShader(
    u,
    `attribute float aE;varying float vE;varying vec3 vN,vW;void main(){vE=aE;vec4 w=modelMatrix*vec4(position,1.);
     vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    `#define S smoothstep
     #define V vec3
     uniform float uFr,uT;uniform V uSun;varying float vE;varying V vN,vW;
     float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
     float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
     float f(vec2 p){return n(p)*.52+n(p*2.3+3.1)*.3+n(p*5.5+7.2)*.18;}
     void main(){V N=normalize(vN);vec2 q=vW.xz*.016;
       float t1=f(q),t2=f(q*3.8+4.2),rd=1.-abs(t1*2.-1.),cr=f(vW.xz*.07+vec2(0.,vE*.02));
       N=normalize(N+V((t2-.5)*.42+(rd-.5)*.2,0.,(f(q*3.5+9.7)-.5)*.42));
       float sl=1.-clamp(N.y,0.,1.),fe=vE+(t1-.5)*20.;
       V c=mix(V(.76,.68,.51),mix(V(.18,.42,.22),V(.44,.52,.25),S(.3,.78,t1)),S(922.,965.,vE));
       c=mix(mix(c,V(.62,.52,.36),S(1200.,1395.,vE)),mix(V(.42,.4,.38),V(.76,.67,.56),S(.25,.82,cr*.6+rd*.4)),S(.14,.34,sl))*(.84+t2*.3);
       c=mix(c,V(.95,.96,.99),S(uFr-10.,uFr+14.,fe)*mix(1.,.26,S(.28,.54,sl)));
       float rb=(1.-S(1.,8.5,abs(fe-uFr)))*(.78+.22*sin(vW.x*.12+vW.z*.09+uT*2.4));
       V fb=V(.52,.88,1.),lit=mix(c,fb,rb*.46)*(V(.44,.51,.64)+V(1.02,.83,.56)*max(dot(N,uSun),0.))+fb*rb*.18;
       gl_FragColor=vec4(mix(lit,V(.87,.89,.92),clamp(1.-exp(-pow(max(0.,length(cameraPosition-vW)-260.)*.0004,2.)),0.,.52)),1.);}`
  ));
  mesh.receiveShadow = true; scene.add(mesh);
  return {
    mesh,
    update(st) { mesh.visible = st.mode !== 'outpost'; u.uFr.value = st.frostElevation ?? 1420; u.uT.value = st.timeSec || 0; }
  };
}
