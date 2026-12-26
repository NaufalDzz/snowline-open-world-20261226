// 144-entry Alpine discovery catalog.
import { SURVEY_CAIRNS, SCENIC_OVERLOOKS } from './survey-cairns-and-vistas.js';
import { TRAVELERS_AND_CACHES, applyCacheSupplies } from './stranded-travelers-and-caches.js';
import { unlockShortcutRoad } from '../routes/shortcut-unlock-and-routing.js';

export const ALL_DISCOVERIES = [...SURVEY_CAIRNS, ...SCENIC_OVERLOOKS, ...TRAVELERS_AND_CACHES];
export const getDiscoveryById = (id) => ALL_DISCOVERIES.find((d) => d.id === id) || null;

export function claimDiscovery(s, it) {
  if (!it) return { claimed: false };
  const had = s.discoveredIds.has(it.id); s.activeDiscovery = it;
  if (had) return { claimed: false, already: true, discovery: it };
  s.discoveredIds.add(it.id);
  s.discoveryCount = Math.min(144, s.discoveryCount + 1);
  s.credits += it.rewardCr || 40;
  if (it.kind === 'cairn') {
    s.cairnsFound += 1; if (it.shortcutRoadId) unlockShortcutRoad(s, it.shortcutRoadId);
  } else if (it.kind === 'overlook') s.overlooksFound += 1;
  else if (it.kind === 'cache') { s.cachesFound += 1; applyCacheSupplies(s, it); }
  return { claimed: true, already: false, discovery: it, message: `${it.title} · +${it.rewardCr} CR` };
}
