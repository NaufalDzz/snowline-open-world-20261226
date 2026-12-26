import * as T from '../../vendor/three.module.min.js';
import { addPart, mkShader } from './three-scene-and-renderer.js';

export function createAlpineSky(scene) {
  const g = new T.Group();
  const sunDir = new T.Vector3(.58, .21, -.78).normalize();
  const u = { uSun: { value: sunDir.clone() }, uT: { value: 0 } };
  const dome = addPart(g, new T.SphereGeometry(3100, 28, 16), mkShader(
    u,
    'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `#define V vec3
     #define S smoothstep
     uniform V uSun;uniform float uT;varying V vD;
     float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
     float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
     float f(vec2 p){return n(p)*.52+n(p*2.1+4.3)*.3+n(p*4.4+8.1)*.18;}
     float tr(float x){return 1.-abs(fract(x)*2.-1.);}
     float pk(float a){return .035+.082*pow(tr(a*1.15+.2),1.4)+.048*pow(tr(a*2.65-.45),1.25)+.02*tr(a*6.1+.8);}
     void main(){V d=normalize(vD);float y=clamp(d.y,0.,1.),s=max(dot(d,uSun),0.);
       V c=mix(mix(V(.99,.78,.54),V(.28,.58,.86),S(.02,.26,y)),V(.08,.26,.55),S(.22,.74,y));
       c+=V(1.,.82,.52)*(pow(s,6.)*.32+pow(s,42.)*.48+exp(-y*5.2)*.16)+V(1.,.97,.88)*S(.99975,.99996,s)*1.1;
       float cl=S(.5,.77,f((d.xz/(d.y+.18)*1.5+vec2(uT*.008,uT*.003))*vec2(1.1,1.6)))*S(.06,.26,y)*S(.82,.3,y);
       c=mix(c,mix(V(1.,.86,.7),V(1.,.98,.94),S(.25,.85,d.y+s*.45)),cl*.8);
       float a=atan(d.z,d.x),ht=pk(a),fc=S(-.012,.012,pk(a+.022)-pk(a-.022));
       V rk=mix(V(.46,.58,.74),V(.95,.84,.72),fc),mt=mix(rk,V(1.,.95,.9),S(ht-.042,ht-.006,d.y)*(.45+fc*.55));
       c=mix(c,mix(V(.88,.86,.84),mt,S(.01,.07,d.y)),(1.-S(ht-.0018,ht+.0018,d.y))*S(-.02,.015,d.y)*.88);
       gl_FragColor=vec4(c,1.);}`,
    { side: 1, depthWrite: false }
  ), 0, 0, 0, false);

  scene.add(g);
  return {
    skyGroup: g, sunDir,
    update(st) {
      u.uT.value = st.timeSec || 0;
      if (st.camera) dome.position.set(st.camera.x, 0, st.camera.z);
    }
  };
}
