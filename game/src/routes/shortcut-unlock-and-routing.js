// Unlockable Alpine shortcuts revealed by reaching Survey Cairns.
import { getRoadById } from '../world/road-network-and-passes.js';

export const SHORTCUT_ROAD_IDS = ['r22', 'r23', 'r24', 'r25', 'r34'];

export function unlockShortcutRoad(s, id) {
  const r = getRoadById(id);
  if (!r) return { unlocked: false, message: 'Unknown shortcut' };
  const had = s.unlockedShortcuts.has(r.id);
  s.unlockedShortcuts.add(r.id);
  r.unlocked = true;
  if (!had) s.stats.passesCleared += 1;
  return {
    unlocked: true,
    already: had,
    road: r,
    message: had ? `${r.name} charted` : `Shortcut mapped: ${r.name}`,
  };
}

export const isShortcutUnlocked = (s, id) => s.unlockedShortcuts.has(id);
