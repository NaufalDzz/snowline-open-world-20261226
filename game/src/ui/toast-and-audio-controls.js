export const fmtN = (v, fb = 0) => Math.round(v ?? fb).toLocaleString('en-US');
export const tileHtml = (a, v, l) => `<div class="at-s"><strong ${a}>${v}</strong><span>${l}</span></div>`;
export const routeBtn = (d, c, l, s, t, p) =>
  `<button class="cb fx ${c}" d="${d}"><div><strong>${l}</strong><small d="${s}"></small></div><span class="pill ${p}">${t}</span></button>`;

export function setTxt(K, map) {
  for (const [k, v] of Object.entries(map)) if (K[k]) K[k].textContent = v;
}

export function mountPanel(el, html, clicks = {}) {
  el.innerHTML = html;
  const K = Object.fromEntries([...el.querySelectorAll('[d]')].map((n) => [n.getAttribute('d'), n]));
  for (const [k, fn] of Object.entries(clicks)) if (K[k]) K[k].onclick = fn;
  return K;
}

export function createToastAndAudioUi(el, cb) {
  const K = mountPanel(
    el,
    '<div class="toast card hidden" d="t"></div><button class="achip interactive" d="a">SOUND ON</button>',
    { a: () => cb?.onToggleMute?.() }
  );
  return {
    update(st) {
      K.a.classList.toggle('hidden', st.mode !== 'play');
      K.a.textContent = st.audioMuted ? 'SOUND OFF' : 'SOUND ON';
      const cur = (st.toasts || []).at(-1);
      const show = !!(cur && cur.ttl > 0 && st.mode !== 'title');
      K.t.classList.toggle('hidden', !show);
      if (show) K.t.textContent = cur.text || String(cur);
    }
  };
}
