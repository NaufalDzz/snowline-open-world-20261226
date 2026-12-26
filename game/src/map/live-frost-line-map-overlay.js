import { getTopographicBase, worldToMap, strokePath } from './topographic-contour-generator.js';
import { LANDMARK_SITES } from '../world/settlements-and-outposts.js';
import { ROAD_SEGMENTS } from '../world/road-network-and-passes.js';

let fC = null; let lQ = -1;
const { max, min, abs, hypot, round } = Math;

function frostLayer(fe) {
  const b = getTopographicBase(); const q = round(fe / 2) * 2; if (fC && q === lQ) return fC;
  lQ = q; const g = b.grid; if (!fC) { fC = document.createElement('canvas'); fC.width = fC.height = g; }
  const c = fC.getContext('2d'); const img = c.createImageData(g, g); const d = img.data; const ev = b.elevGrid;
  for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) {
    const i = y * g + x; const e = ev[i]; const df = e - fe; const k = i * 4;
    const bw = max(4, hypot(x + 1 < g ? ev[i + 1] - e : 0, y + 1 < g ? ev[i + g] - e : 0) * 1.45);
    const ln = max(0, 1 - abs(df) / bw);
    if (ln > .02) {
      d[k] = 24 + (1 - ln) * 170; d[k + 1] = 158 + (1 - ln) * 72; d[k + 2] = 234; d[k + 3] = max(df > 0 ? 86 : 0, round(ln * 245));
    } else if (df > 0) { d[k] = 198; d[k + 1] = 230; d[k + 2] = 250; d[k + 3] = 86; }
  }
  c.putImageData(img, 0, 0); return fC;
}

export function drawTopographicOverlay(c, st, w, h, opts = {}) {
  const det = !!opts.detailed; c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = true;
  c.drawImage(getTopographicBase().canvas, 0, 0, w, h); c.drawImage(frostLayer(st.frostElevation ?? 1420), 0, 0, w, h);
  if (st.unlockedShortcuts?.size) ROAD_SEGMENTS.forEach((s) => {
    if (s.tier === 'shortcut' && st.unlockedShortcuts.has(s.id)) strokePath(c, s.points, w, h, '#e36426', det ? 2.6 : 1.6, [5, 4]);
  });
  const hi = st.selectedRouteChoice !== 'valley';
  strokePath(c, st.valleyRoutePoints, w, h, '#148c96', det ? (hi ? 3.2 : 5.2) : (hi ? 2.2 : 3.4));
  strokePath(c, st.highRoutePoints, w, h, '#e39b22', det ? (hi ? 5.2 : 3.2) : (hi ? 3.4 : 2.2));
  if (st.tracks?.length > 2) strokePath(c, st.tracks.map((t) => [t.x, t.z]), w, h, '#1726348c', det ? 2 : 1.4);
  c.font = '800 11px sans-serif';
  for (const lm of LANDMARK_SITES) {
    const { mx, my } = worldToMap(lm.x, lm.z, w, h);
    c.fillStyle = lm.color || '#d93d26'; c.strokeStyle = '#fffdf8'; c.lineWidth = det ? 2 : 1.3;
    c.beginPath(); c.arc(mx, my, det ? 5.4 : 2.6, 0, 6.283); c.fill(); c.stroke();
    if (det) {
      const tw = c.measureText(lm.name).width; const lx = max(10, min(w - tw - 12, mx - tw * .5)); const ly = my < 46 ? my + 19 : my - 10;
      c.fillStyle = '#f6f1e4eb'; c.fillRect(lx - 4, ly - 10, tw + 8, 14); c.fillStyle = '#172634'; c.fillText(lm.name, lx, ly);
    }
  }
  const a = st.traversalMode === 'truck' ? st.truck : st.courier; if (!a) return;
  const { mx, my } = worldToMap(a.x, a.z, w, h); const s = det ? 8.8 : 5.8;
  c.save(); c.translate(mx, my); c.rotate(a.yaw || 0);
  c.fillStyle = st.traversalMode === 'truck' ? '#d93d26' : '#f0a624'; c.strokeStyle = '#fffdf8'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, -s); c.lineTo(s * .72, s * .75); c.lineTo(0, s * .35); c.lineTo(-s * .72, s * .75);
  c.closePath(); c.fill(); c.stroke(); c.restore();
}
