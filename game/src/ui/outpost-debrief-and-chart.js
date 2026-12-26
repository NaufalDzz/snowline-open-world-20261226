import { getFeaturedUpgrades } from '../tasks/outpost-upgrades-and-rigs.js';
import { mountPanel, fmtN, setTxt, tileHtml } from './toast-and-audio-controls.js';

function drawChart(can, sm) {
  const c = can.getContext('2d'); const { width: w, height: h } = can;
  const tx = (col, f, s, x, y) => { c.fillStyle = col; c.font = `${f}px sans-serif`; c.fillText(s, x, y); };
  c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1726341f'; c.lineWidth = 1;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(34, i * h * .25); c.lineTo(w - 30, i * h * .25); c.stroke(); }
  const ls = sm?.length > 1 ? sm : [{ elevM: 1020, frostM: 1580, gripPct: 95 }, { elevM: 1480, frostM: 1420, gripPct: 78 }];
  const xAt = (i) => 38 + (i / (ls.length - 1)) * (w - 72);
  const yAt = (v, lo, hi) => h - 12 - Math.max(0, Math.min(1, (v - lo) / (hi - lo))) * (h - 24);
  const f1 = ls.findIndex((s) => s.elevM >= s.frostM); const f2 = ls.findLastIndex((s) => s.elevM >= s.frostM);
  if (f1 >= 0 && f2 > f1) {
    c.fillStyle = '#24a6e824'; c.fillRect(xAt(f1), 6, xAt(f2) - xAt(f1), h - 12); tx('#106d9c', '800 8.5', 'FROST ZONE', xAt(f1) + 4, 15);
  }
  for (const [s, y] of [['1800m', 15], ['1400m', h * .52], ['1000m', h - 8]]) tx('#627485', '700 9', s, 2, y);
  for (const [s, x, y] of [['100%', w - 27, 15], ['50%', w - 24, h * .65]]) tx('#148c96', '700 9', s, x, y);
  for (const [k, lo, hi, col, lw] of [
    ['frostM', 950, 1850, '#24a6e8', 3.4], ['elevM', 950, 1850, '#d98e22', 3.4], ['gripPct', 25, 100, '#148c96', 2.8]
  ]) {
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    ls.forEach((s, i) => (i ? c.lineTo : c.moveTo).call(c, xAt(i), yAt(s[k], lo, hi))); c.stroke();
  }
}

export function createOutpostDebriefPanel(el, cb) {
  const b = (c, t) => `<b style="color:#${c}">■ ${t}</b>`;
  const ts = [['pk', 'PEAK ELEV'], ['gp', 'AVG GRIP'], ['cg', 'CARGO SAFE']].map(([d, l]) => tileHtml(`d="${d}"`, '', l)).join('');
  const K = mountPanel(el, `<div class="op card interactive"><div class="fx"><div>
    <span class="pill p-tl" d="ct"></span><h2 d="t"></h2><p class="op-sub tabular" d="s"></p></div>
    <div class="rk" d="r"></div></div><div class="ug tabular">${ts}</div>
    <div class="tel"><div class="tel-h fx"><span>TELEMETRY</span>
      <span>${b('d98e22', 'ELEV')} ${b('24a6e8', 'FROST')} ${b('148c96', 'GRIP')}</span></div>
      <canvas class="tel-c" d="cv" width="416" height="148"></canvas></div>
    <div><div class="tel-h fx"><span>WORKSHOP · 24 RIGS</span><span class="tabular" d="cr" style="color:#d93d26"></span></div>
      <div class="ug" d="g"></div></div>
    <div class="row8"><button class="btn f1" d="m">[M] ATLAS</button>
      <button class="btn pri f14" d="n">[ENTER] NEXT CONTRACT →</button></div></div>`, {
    m: () => cb?.onToggleAtlas?.(), n: () => cb?.onNextContract?.()
  });
  let last = '';
  return {
    update(st) {
      const vis = st.mode === 'outpost'; el.classList.toggle('hidden', !vis); if (!vis) return;
      const d = st.lastDebrief || {}; const g = d.grade || 'S'; const bs = d.baseReward || 240; const bn = Math.max(0, (d.totalReward || 320) - bs);
      setTxt(K, {
        ct: `CONTRACT ${d.contractNumber}/${d.contractTotal || 108} DELIVERED`, t: `${d.title} · ${g}-RANK`,
        s: `BEAT FREEZE ${d.beatFreezeLabel} · +${bs}${bn ? `+${bn} ${g}` : ''}=+${bs + bn} CR`,
        pk: `${fmtN(d.peakElevM)} m`, gp: `${Math.round(d.avgGripPct)}%`,
        cg: `${Math.round(d.cargoIntegrityPct)}%`, cr: `${Math.round(st.credits)} CR`
      });
      K.r.innerHTML = `${g}<small>RANK</small>`; drawChart(K.cv, st.telemetrySamples);
      const sig = `${st.credits}|${[...st.ownedUpgrades]}`; if (sig === last) return; last = sig;
      K.g.innerHTML = getFeaturedUpgrades(st).map((u) => `<button class="uc ${u.owned ? 'own' : ''}" data-b="${u.id}">
        <span class="kbd dk">${u.key}</span><strong>${u.name}</strong><span>${u.summary}</span>
        <div class="up tabular">${u.owned && u.cost ? `${u.badge}·${u.cost} CR` : u.badge}</div></button>`).join('');
      K.g.querySelectorAll('[data-b]').forEach((x) => { x.onclick = () => cb?.onBuyUpgrade?.(x.dataset.b); });
    }
  };
}
