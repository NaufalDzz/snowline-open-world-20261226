import { formatFreezeCountdown } from '../world/freeze-line-drops-every-minute.js';
import { mountPanel, fmtN, setTxt, routeBtn } from './toast-and-audio-controls.js';

export function createOnfootDiscoveryPanel(el, cb) {
  const K = mountPanel(el, `<div class="disc card interactive"><div class="fx">
    <span class="pill p-gld" d="b"></span><span class="pill p-tl" d="c"></span></div>
    <h2 d="t"></h2><p class="tabular" d="d"></p>
    ${routeBtn('r1', 'hi tabular', '[1] CROSS FROZEN PASS', 'hi', 'RISK', 'p-gld')}
    ${routeBtn('r2', 'va tabular', '[2] WINCH TO VALLEY', 'va', 'SAFE', 'p-tl')}
    <div class="row8"><button class="btn f1" d="e">[E] BOARD 4×4</button>
      <button class="btn pri f1" d="g">[G] RIDGE GLIDER</button></div></div>`, {
    r1: () => cb?.onSelectRoute?.('high'), r2: () => cb?.onSelectRoute?.('valley'),
    e: () => cb?.onDismountToggle?.(), g: () => cb?.onDeployGlider?.()
  });
  return {
    update(st) {
      const vis = st.mode === 'play' && st.traversalMode === 'foot' && !!st.activeDiscovery;
      el.classList.toggle('hidden', !vis); if (!vis) return;
      const d = st.activeDiscovery; const rs = st.routeStats || {};
      const cut = (d.summary || 'SPILLWAY WINCH CUT').replace(/^SHORTCUT MAPPED\s*·\s*/i, '');
      setTxt(K, {
        b: `CAIRN #${d.number || st.cairnsFound || 19} FOUND`, c: `${st.discoveryCount ?? 19} / 144`,
        t: 'SPILLWAY SHORTCUT MAPPED', d: `FROST LINE ${fmtN(st.frostElevation, 1420)} m ↓ · ${cut}`,
        hi: `+${rs.highReward ?? 240} CR · FREEZES ${formatFreezeCountdown(rs.freezeSec ?? 72)}`,
        va: `+${rs.valleyReward ?? 140} CR · SAFE CLEAR ROAD`
      });
    }
  };
}
