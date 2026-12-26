// Elevation, frost line, and grip telemetry.
const { max, min, round, sin } = Math;
let acc = 0;

export function seedTelemetryHistory(s) {
  s.telemetrySamples.length = 0;
  for (let i = 0; i < 32; i += 1) {
    const u = i / 31;
    const elevM = round(1040 + sin(u * Math.PI * 0.92) * 440 + sin(u * 5.2) * 32);
    const frostM = round(1560 - u * 168); const m = frostM - elevM;
    s.telemetrySamples.push({ t: round(u * 252), elevM, frostM, gripPct: round(max(46, min(96, m > 20 ? 92 - u * 6 : 64 + m * 0.45))) });
  }
}

export function recordTelemetrySample(s, dt) {
  if (s.mode !== 'play' || (acc += dt) < 1.2) return;
  acc = 0; const tr = s.traversalMode === 'truck'; const a = tr ? s.truck : s.courier;
  s.telemetrySamples.push({
    t: round(s.timeSec), elevM: round(a.elevM), frostM: round(s.frostElevation),
    gripPct: tr ? s.truck.gripPct : round(s.courier.staminaPct),
  });
  if (s.telemetrySamples.length > 64) s.telemetrySamples.shift();
}

export function telemetrySummary(xs) {
  if (!xs?.length) return { peakElevM: 1215, avgGripPct: 88, beatFreezeSec: 46 };
  let pk = 0; let g = 0;
  xs.forEach((x) => { pk = max(pk, x.elevM); g += x.gripPct; });
  return { peakElevM: pk, avgGripPct: round(g / xs.length), beatFreezeSec: max(12, round((xs[xs.length - 1].frostM - 1350) * 1.15)) };
}
