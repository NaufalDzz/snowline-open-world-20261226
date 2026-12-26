// Gesture-gated diesel engine and gravel synth.
let c = null; let m = null; let osc = null; let eg = null; let gg = null; let ok = false;
export const getAudioContext = () => c;
export const getMasterGain = () => m;

export function unlockAudioOnGesture(s) {
  const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  const ua = typeof navigator !== 'undefined' && navigator.userActivation;
  if (!C || (ua && !ua.isActive && !ua.hasBeenActive)) return null;
  if (!c) { c = new C(); m = c.createGain(); m.gain.value = s.audioMuted ? 0 : 0.32; m.connect(c.destination); }
  if (c.state === 'suspended') c.resume().catch(() => {});
  if (!ok) {
    osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 54;
    const lp = c.createBiquadFilter(); lp.frequency.value = 210;
    eg = c.createGain(); eg.gain.value = 1e-4; osc.connect(lp).connect(eg).connect(m); osc.start();
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * 0.4;
    const sr = c.createBufferSource(); sr.buffer = b; sr.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 780;
    gg = c.createGain(); gg.gain.value = 1e-4; sr.connect(bp).connect(gg).connect(m); sr.start(); ok = true;
  }
  s.audioUnlocked = true; return c;
}

export function updateEngineAudio(s) {
  if (!c || !m || !osc || !eg) return;
  const t = c.currentTime; const on = s.mode === 'play' && s.traversalMode === 'truck';
  m.gain.setTargetAtTime(s.audioMuted ? 0 : 0.32, t, 0.06);
  osc.frequency.setTargetAtTime(Math.max(36, Math.min(165, 42 + (s.truck.rpm - 850) * 0.032)), t, 0.08);
  eg.gain.setTargetAtTime(on ? 0.095 : 1e-4, t, 0.12);
  gg.gain.setTargetAtTime(on ? Math.min(1, Math.abs(s.truck.speedMs) / 20) * 0.055 : 1e-4, t, 0.1);
}
