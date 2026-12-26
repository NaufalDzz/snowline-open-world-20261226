import { drawTopographicOverlay } from './live-frost-line-map-overlay.js';
import { LANDMARK_SITES } from '../world/settlements-and-outposts.js';
import { ROAD_SEGMENTS } from '../world/road-network-and-passes.js';
import { formatFreezeCountdown } from '../world/freeze-line-drops-every-minute.js';
import { mountPanel, fmtN, setTxt, tileHtml, routeBtn } from '../ui/toast-and-audio-controls.js';

export function createTopographicAtlas(el, cb) {
  const lg = (c, l) => `<div><span class="ld" style="background:#${c}"></span>${l}</div>`;
  const ts = [
    ['', LANDMARK_SITES.length, 'LANDMARKS'], ['', ROAD_SEGMENTS.length, 'PASSES & ROADS'],
    ['d="d"', '', 'DISCOVERIES'], ['d="j"', '', 'CONTRACTS'], ['d="r"', '', 'ACTIVE RIGS'], ['d="c"', '', 'TREASURY']
  ].map((a) => tileHtml(...a)).join('');
  const K = mountPanel(el, `<div class="at card interactive"><div class="at-m">
    <canvas class="at-c" d="cv" width="760" height="620"></canvas>
    <div class="at-b tabular"><span class="pill p-tl">LIVE FROST LINE</span><span d="f"></span> · 1:1 BASIN</div></div>
    <div class="at-l"><div><h2>ALPINE BASIN ATLAS</h2>
      <div class="at-f fx tabular"><span>FREEZE DESCENT: 40 m/MIN</span><span d="e"></span></div>
      <div class="at-s tabular" style="margin-top:7px"><strong d="ct" style="font-size:13.5px"></strong><span d="cp"></span></div></div>
      <div class="at-g tabular">${ts}</div>
      <div>${routeBtn('r1', 'hi', '[1] HIGH PASS', 'hi', 'FAST', 'p-gld')}${routeBtn('r2', 'va', '[2] VALLEY ROAD', 'va', 'CLEAR', 'p-tl')}</div>
      <div class="at-leg">${[['24a6e8', 'Live Frost Line'], ['e39b22', 'High Pass'],
        ['148c96', 'Valley Road'], ['d93d26', 'Truck / Landmark']].map((a) => lg(...a)).join('')}</div>
      <button class="btn pri" d="x">[M] RETURN TO BASIN</button></div></div>`, {
    r1: () => cb?.onSelectRoute?.('high'), r2: () => cb?.onSelectRoute?.('valley'), x: () => cb?.onToggleAtlas?.()
  });
  const c = K.cv.getContext('2d'); const setVisible = (v) => el.classList.toggle('hidden', !v); setVisible(false);
  return {
    setVisible,
    render(st) {
      const vis = st.mode === 'atlas'; setVisible(vis); if (!vis) return;
      const { width: w, height: h } = K.cv; drawTopographicOverlay(c, st, w, h, { detailed: true });
      c.fillStyle = '#f6f1e4eb'; c.strokeStyle = '#17263452'; c.lineWidth = 1.5;
      c.fillRect(14, h - 42, 134, 28); c.strokeRect(14, h - 42, 134, 28);
      c.fillStyle = '#172634'; c.fillRect(24, h - 24, 72, 4); c.font = '800 11px sans-serif'; c.fillText('1.0 KM', 102, h - 20);
      const fm = fmtN(st.frostElevation); const rs = st.routeStats || {}; const ct = st.activeContract || {};
      setTxt(K, {
        f: `${fm} m ↓`, e: `${fm} m`, ct: `ACTIVE: ${ct.title}`,
        cp: `HIGH PASS FREEZES ${formatFreezeCountdown(rs.freezeSec || 0)} · ${ct.cargo || 'MEDICINE'}`,
        d: `${st.discoveryCount} / 144`, j: `${st.activeContractIndex + 1} / 108`,
        r: `${st.ownedUpgrades.size} / 24`, c: `${Math.round(st.credits)} CR`,
        hi: `${(rs.highKm || 0).toFixed(1)} km · +${rs.highReward || 0} CR`,
        va: `${(rs.valleyKm || 0).toFixed(1)} km · +${rs.valleyReward || 0} CR`
      });
    }
  };
}
