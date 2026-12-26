import { formatFreezeCountdown } from '../world/freeze-line-drops-every-minute.js';
import { mountPanel, fmtN, setTxt } from './toast-and-audio-controls.js';

const R = (v) => Math.round(v || 0);

export function createHorizonHud(el, cb) {
  const sm = [['sp', 'u'], ['g', 'ch'], ['gr', 'gl']].map(([a, b]) => `<span class="sm"><strong d="${a}"></strong><small d="${b}"></small></span>`);
  const rb = (d, c, k, l, e) =>
    `<button class="ro fx ${c} tabular" d="${d}"><span><span class="kbd">${k}</span> ${l}</span><em d="${e}"></em></button>`;
  const K = mountPanel(el, `<div class="hm" d="hd"><div class="hm-r"><h1>SNOWLINE</h1><span class="hm-f tabular" d="f"></span></div>
    <p>THE FREEZE DROPS 40 m/MIN · HIGH PASSES CLOSE FIRST · TRACKS STAY IN THE SNOW</p></div>
    <div class="stems" d="st"></div>
    <div class="hc interactive" d="c"><div class="hc-h fx tabular"><span d="n"></span><span d="cr"></span></div>
    <div class="hc-t" d="t"></div><div class="hc-l">${rb('r1', 'hi', 1, 'HIGH PASS', 'hi')}${rb('r2', '', 2, 'VALLEY', 'va')}</div></div>
    <div class="strip interactive tabular"><span class="pill p-red" d="m"></span>${sm.join('<span class="sep"></span>')}
    <span class="sep"></span><button class="btn bsm" d="ft"></button><button class="btn bsm" d="mp">[M] ATLAS</button></div>`, {
    r1: () => cb?.onSelectRoute?.('high'), r2: () => cb?.onSelectRoute?.('valley'),
    ft: () => cb?.onDismountToggle?.(), mp: () => cb?.onToggleAtlas?.()
  });
  const stms = [0, 1, 2].map(() => {
    const n = document.createElement('div'); n.className = 'stem hidden';
    n.innerHTML = '<div class="stag"></div><div class="sline"></div><div class="sdot"></div>'; return K.st.appendChild(n);
  });
  return {
    update(st, _c, w = innerWidth, h = innerHeight) {
      const vis = st.mode === 'play'; el.classList.toggle('hidden', !vis); if (!vis) return;
      const ds = st.traversalMode === 'foot' && !!st.activeDiscovery;
      K.c.classList.toggle('hidden', ds); K.hd.classList.toggle('hidden', ds);
      const { activeContract: ct = {}, routeStats: rs = {}, truck: t, courier: c } = st;
      const tr = st.traversalMode === 'truck'; const gl = st.traversalMode === 'glider';
      setTxt(K, {
        f: `FROST LINE ${fmtN(st.frostElevation)} m ↓`, n: `CONTRACT ${ct.number}/${ct.total || 108}`,
        cr: `${R(st.credits)} CR`, t: ct.title || '',
        hi: `${(rs.highKm || 0).toFixed(1)} km · ${formatFreezeCountdown(rs.freezeSec || 0)} · +${rs.highReward || 0} CR`,
        va: `${(rs.valleyKm || 0).toFixed(1)} km · CLEAR · +${rs.valleyReward || 0} CR`,
        m: tr ? '4×4 TRUCK' : (gl ? 'GLIDER' : 'ON FOOT'), u: tr || gl ? 'KM/H' : 'M ALT',
        sp: `${tr ? R(t.speedKmh) : (gl ? R((c.speedMs || 18) * 3.6) : R(c.elevM))}`,
        g: tr ? `G${t.gear || 1}` : `${R(c.staminaPct)}%`, ch: tr ? (t.chainsActive ? 'CHAINS ON' : 'STD TIRES') : 'STAMINA',
        gr: `${R(tr ? t.gripPct : c.warmthPct)}%`, gl: tr ? 'GRIP' : 'WARMTH',
        ft: tr ? '[E] ON FOOT' : (gl ? '[G] LAND' : '[E] TRUCK')
      });
      const va = st.selectedRouteChoice === 'valley';
      K.r1.className = `ro fx tabular${va ? '' : ' hi'}`; K.r2.className = `ro fx tabular${va ? ' va' : ''}`;
      K.m.className = `pill ${tr ? 'p-red' : (gl ? 'p-tl' : 'p-gld')}`;
      const raw = (st.visibleLandmarks || []).filter((l) => l.sx > 110 && l.sx < w - (ds ? 390 : 325));
      stms.forEach((n, i) => {
        const it = i < (ds ? 2 : 3) ? raw[i] : null; n.classList.toggle('hidden', !it); if (!it) return;
        n.style.left = `${R(it.sx)}px`; n.style.top = `${R(Math.max(92, Math.min(h * .46, it.sy)))}px`;
        n.firstChild.innerHTML = `${it.name}<span>${it.distanceLabel}</span>`;
      });
    }
  };
}
