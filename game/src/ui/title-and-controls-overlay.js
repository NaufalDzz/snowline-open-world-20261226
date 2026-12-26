import { mountPanel } from './toast-and-audio-controls.js';

export function createTitleOverlay(el, cb) {
  const k = (b, l) => `<span><span class="kbd">${b}</span> ${l}</span>`;
  mountPanel(el, `<div class="to interactive"><div>
    <span class="pill p-red" style="margin-bottom:14px">ALPINE OPEN-WORLD COURIER</span>
    <h1>SNOWLINE</h1>
    <p>The freeze drops <strong>40 m/min</strong>. Race your 4×4 post-truck across high passes before ice seals them,
    dismount to map Survey Cairn shortcuts, or glide over Lago Verde.</p>
    <div class="row8">
      <button class="btn pri" style="padding:11px 22px;font-size:14px" d="go">[ENTER] START EXPEDITION</button>
      <button class="btn" style="padding:11px 16px;font-size:13px" d="mp">[M] BASIN ATLAS</button>
    </div></div>
    <div class="tbar">${[['WASD', 'Drive / Walk'], ['E', 'On Foot'], ['G', 'Glider'],
      ['1/2', 'Pass / Valley'], ['M', 'Atlas'], ['O', 'Outpost']].map((a) => k(...a)).join('')}
    </div></div>`, {
    go: () => cb?.onStart?.(),
    mp: () => { cb?.onStart?.(); cb?.onToggleAtlas?.(); }
  });
  return {
    update(st) { el.classList.toggle('hidden', st.mode !== 'title'); }
  };
}
