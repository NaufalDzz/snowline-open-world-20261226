// UI clicks, discovery/delivery stingers, audio sync.
import { getAudioContext, getMasterGain, unlockAudioOnGesture, updateEngineAudio } from './diesel-engine-and-gravel-audio.js';
import { updateAlpineWindAudio } from './alpine-wind-and-frost-chimes.js';

function tone(hz, off, dur, pk = 0.085, type = 'triangle') {
  const c = getAudioContext(); const m = getMasterGain();
  if (!c || !m || c.state !== 'running') return;
  const t = c.currentTime + off;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(hz, t);
  g.gain.setValueAtTime(1e-4, t); g.gain.linearRampToValueAtTime(pk, t + 0.015);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  o.connect(g).connect(m); o.start(t); o.stop(t + dur + 0.02);
}

export const unlockAudio = (s) => unlockAudioOnGesture(s);
export const audioStateName = () => (getAudioContext() ? getAudioContext().state : 'idle');
export const syncAllAudio = (s) => { updateEngineAudio(s); updateAlpineWindAudio(s); };
export const playUiClick = () => tone(520, 0, 0.07, 0.055);
export const playRouteSwitchTone = (hi) => { tone(hi ? 440 : 392, 0, 0.1, 0.07); tone(hi ? 660 : 523, 0.07, 0.14, 0.07); };
export const playDiscoveryStinger = () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.2));
export const playDeliverySuccessStinger = () => [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.08, 0.28));
export const playUpgradeInstallTone = () => { tone(294, 0, 0.09, 0.08, 'square'); tone(587, 0.08, 0.2, 0.085); };
