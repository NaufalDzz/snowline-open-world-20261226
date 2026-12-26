import { drawTopographicOverlay } from './live-frost-line-map-overlay.js';

export function createCornerMinimap(canvas) {
  const c = canvas.getContext('2d');
  canvas.width = canvas.height = 220;

  return {
    render(st) {
      const { width: w, height: h } = canvas;
      drawTopographicOverlay(c, st, w, h, { detailed: false });
      c.fillStyle = '#172634cc'; c.fillRect(w - 26, 6, 20, 18);
      c.fillStyle = '#fffdf8'; c.font = '800 11px sans-serif';
      c.textAlign = 'center'; c.fillText('N', w - 16, 19);
      c.textAlign = 'left';

      const fm = Math.round(st.frostElevation ?? 1420);
      c.fillStyle = '#12567ee0'; c.fillRect(6, h - 22, 92, 16);
      c.fillStyle = '#e6f7ff'; c.font = '800 10px sans-serif';
      c.fillText(`FROST ${fm} m`, 11, h - 10);
    }
  };
}
