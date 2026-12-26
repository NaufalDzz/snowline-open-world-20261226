// Alpine wind bed and frost bell chimes.
import { getAudioContext, getMasterGain } from './diesel-engine-and-gravel-audio.js';

let wf = null; let wg = null; let ok = false; let lb = 1600;

export function playFrostChime(hz = 880) {
  const c = getAudioContext(); const m = getMasterGain();
  if (!c || !m || c.state !== 'running') return;
  const t = c.currentTime; const o = c.createOscillator(); const g = c.createGain();
  o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * 1.5, t + 0.35);
  g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(1e-4, t + 0.45);
  o.connect(g).connect(m); o.start(t); o.stop(t + 0.48);
}

export function updateAlpineWindAudio(s) {
  const c = getAudioContext(); const m = getMasterGain();
  if (!c || !m || c.state !== 'running') return;
  if (!ok) {
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
    const sr = c.createBufferSource(); sr.buffer = b; sr.loop = true;
    wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 340; wf.Q.value = 2.4;
    wg = c.createGain(); wg.gain.value = 1e-4; sr.connect(wf).connect(wg).connect(m); sr.start(); ok = true;
  }
  const t = c.currentTime; const w = Math.min(1, s.weather.windSpeedMs / 18);
  wf.frequency.setTargetAtTime(240 + w * 580, t, 0.25);
  wg.gain.setTargetAtTime(s.mode === 'play' ? 0.025 + w * 0.065 : 0.015, t, 0.25);
  if (lb - s.frostElevation >= 40) { lb = s.frostElevation; playFrostChime(740); }
}
