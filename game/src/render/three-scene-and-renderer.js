import * as T from '../../vendor/three.module.min.js';

const { max, min, ceil, hypot } = Math;
export const VS_W = 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
export const mkMat = (color, roughness = .8, metalness = 0, flatShading = false, emissive = 0, emissiveIntensity = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness, flatShading, emissive, emissiveIntensity });
export const mkMats = (list) => list.map((a) => mkMat(...a));
export const mkShader = (u, vs, fs, ex = {}) => new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, ...ex });
export function addPart(p, geo, m, x, y, z, sh = true) {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sh; p.add(o); return o;
}
export const addBox = (p, w, h, d, m, x, y, z, s = true) => addPart(p, new T.BoxGeometry(w, h, d), m, x, y, z, s);
export const addCyl = (p, rt, rb, h, sg, m, x, y, z, s = true) => addPart(p, new T.CylinderGeometry(rt, rb, h, sg), m, x, y, z, s);
export const addCone = (p, r, h, sg, m, x, y, z, s = true) => addPart(p, new T.ConeGeometry(r, h, sg), m, x, y, z, s);
export function addBoxes(p, M, rows, r = false) {
  for (const [w, h, d, i, x, y, z, s] of rows) { const o = addBox(p, w, h, d, M[i], x, y, z, !!s); if (r) o.receiveShadow = true; }
}

export function buildRibbonGeo(points, w, yFn, step = 14) {
  const src = points.length > 2 ? [points[0], ...points.slice(0, -1).flatMap(([ax, az], i) => {
    const [bx, bz] = points[i + 1]; const a = [];
    if (i) a.push([ax * .75 + bx * .25, az * .75 + bz * .25]);
    if (i < points.length - 2) a.push([ax * .25 + bx * .75, az * .25 + bz * .75]); return a;
  }), points.at(-1)] : points;
  const pts = [];
  for (let i = 0; i < src.length - 1; i++) {
    const [ax, az] = src[i]; const [bx, bz] = src[i + 1]; const n = max(2, ceil(hypot(bx - ax, bz - az) / step));
    for (let s = 0; s < n; s++) pts.push([ax + (bx - ax) * (s / n), az + (bz - az) * (s / n)]);
  }
  if (src.length) pts.push(src.at(-1));
  const v = []; const uv = []; const ix = []; let d = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i]; const p = pts[max(0, i - 1)]; const n = pts[min(pts.length - 1, i + 1)];
    if (i) d += hypot(x - p[0], z - p[1]);
    const l = hypot(n[0] - p[0], n[1] - p[1]) || 1; const ox = (-(n[1] - p[1]) / l) * w * .5; const oz = ((n[0] - p[0]) / l) * w * .5;
    v.push(x - ox, yFn(x - ox, z - oz), z - oz, x + ox, yFn(x + ox, z + oz), z + oz); uv.push(0, d * .05, 1, d * .05);
    if (i < pts.length - 1) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

export function createSceneContext(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(min(devicePixelRatio || 1, 2)); r.setSize(innerWidth, innerHeight, false);
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.06;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const s = new T.Scene(); s.background = new T.Color(0x7fb4dc); s.fog = new T.FogExp2(0xd9e4ee, .00038);
  const c = new T.PerspectiveCamera(56, innerWidth / max(1, innerHeight), .5, 4600);
  const h = new T.HemisphereLight(0xcbe8ff, 0x7c5e42, .94);
  const l = new T.DirectionalLight(0xffdca3, 2.3); l.position.set(-420, 310, 480); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
  Object.assign(l.shadow.camera, { near: 20, far: 1400, left: -220, right: 220, top: 220, bottom: -220 }); l.shadow.bias = -.0005;
  const b = new T.DirectionalLight(0x8ecaff, .62); b.position.set(320, 180, -360); s.add(h, l, l.target, b);
  return {
    renderer: r, scene: s, camera: c, sunLight: l, hemiLight: h,
    resize(w = innerWidth, ht = innerHeight) {
      c.aspect = max(1, w) / max(1, ht); c.updateProjectionMatrix(); r.setSize(max(1, w), max(1, ht), false);
    }
  };
}
