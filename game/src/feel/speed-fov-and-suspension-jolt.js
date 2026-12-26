// Dynamic speed FOV and suspension jolt.
const { abs, max, min, sin } = Math;

export function computeDynamicFov(s) {
  const m = s.traversalMode;
  if (m === 'glider') return 62 + min(8, abs(s.courier.speedMs) * 0.3);
  if (m === 'foot') return 53 + min(4, abs(s.courier.speedMs) * 0.45);
  return 55 + min(1, abs(s.truck.speedMs) / 24) * 9.5;
}

export function updateSuspensionJolt(s, dt) {
  const c = s.camera; const m = s.traversalMode;
  if (m === 'truck') {
    const v = abs(s.truck.speedMs);
    const r = sin(s.timeSec * (11 + v * 0.6)) * (s.truck.onRoad ? 0.04 : 0.11) * min(1, v / 12);
    c.jolt = c.jolt * max(0, 1 - dt * 8) + s.truck.suspensionOffset * 0.55 + r;
  } else if (m === 'foot') {
    c.jolt = sin(s.courier.stridePhase * 2) * 0.08 * min(1, abs(s.courier.speedMs) / 4);
  } else {
    c.jolt = sin(s.timeSec * 2.4) * 0.06;
  }
  return c.jolt;
}

export function triggerCameraImpact(s, k) {
  s.camera.jolt = max(-0.55, min(0.55, s.camera.jolt - k * 0.45));
}
