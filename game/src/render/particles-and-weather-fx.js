import * as T from '../../vendor/three.module.min.js';
import { mkMat } from './three-scene-and-renderer.js';

const { sin, cos, abs, min, max } = Math;

export function createWeatherParticles(scene) {
  const g = new T.Group(); const sN = 150; const sP = new Float32Array(sN * 3);
  for (let i = 0; i < sN; i++) sP.set([sin(i * 19.1) * 72, ((i * 37) % 58) + 4, cos(i * 23.7) * 72], i * 3);
  const sG = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(sP, 3));
  const snow = new T.Points(sG, new T.PointsMaterial({ color: 0xffffff, size: .55, transparent: true, opacity: .52, depthWrite: false }));
  const spN = 20; const spM = Object.assign(mkMat(0xf6f0e4, .95), { transparent: true, opacity: .56 });
  const spI = new T.InstancedMesh(new T.SphereGeometry(.22, 6, 5), spM, spN);
  const spr = Array.from({ length: spN }, () => [0, -999, 0, 0, 0, 0, 0]); let cur = 0;
  g.add(snow, spI); scene.add(g); const d = new T.Object3D();
  return {
    group: g,
    update(st) {
      g.visible = st.mode !== 'outpost'; if (!g.visible) return;
      const dt = st.dt || .016; const el = st.timeSec || 0; const t = st.truck; const a = sG.attributes.position.array;
      const wx = cos(st.weather?.windDirRad || .9) * (st.weather?.windSpeedMs || 5);
      for (let i = 0; i < sN; i++) {
        const k = i * 3; a[k] = ((a[k] + wx * dt * .65 + 216) % 144) - 72;
        a[k + 1] -= (3.2 + (i % 4) * .7) * dt; if (a[k + 1] < -12) a[k + 1] = 48;
      }
      sG.attributes.position.needsUpdate = true; snow.position.set(st.camera.x, max(20, st.camera.y - 12), st.camera.z);
      const spd = abs(t.speedMs || 0);
      spM.color.setHex((t.elevM || 1200) >= (st.frostElevation || 1420) - 24 ? 0xf6fbff : 0xe0cba8);
      if (spd > 2.5) {
        const sy = sin(t.yaw || 0); const cy = cos(t.yaw || 0);
        for (const s of [-1.12, 1.12]) {
          spr[cur] = [t.x + cy * s - sy * 2.35, t.y + .34, t.z + sy * s + cy * 2.35,
            -sy * spd * .32 + sin(el * 23 + s) * .8, 1.2 + min(2, spd * .1), cy * spd * .32, .55];
          cur = (cur + 1) % spN;
        }
      }
      for (let i = 0; i < spN; i++) {
        const p = spr[i];
        if (p[6] > 0) {
          p[6] -= dt; p[0] += p[3] * dt; p[1] += p[4] * dt; p[2] += p[5] * dt; p[4] -= 3.8 * dt;
          d.position.set(p[0], p[1], p[2]); d.scale.setScalar((1 - p[6] / .55) * 1.15 + .3);
        } else { d.position.set(0, -999, 0); d.scale.setScalar(.01); }
        d.updateMatrix(); spI.setMatrixAt(i, d.matrix);
      }
      spI.instanceMatrix.needsUpdate = true;
    }
  };
}
