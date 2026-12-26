// Alpine elevation biome bands for terrain classification and telemetry.
import { LAKE_LEVEL_M } from './glacial-lake-and-river-bed.js';

export const BIOME_BANDS = [
  ['glacial-lake', 'Glacial Water', LAKE_LEVEL_M + 2, '#2898a8'],
  ['emerald-meadow', 'Alpine Meadow', 1110, '#52874c'],
  ['spruce-timberline', 'Spruce Timberline', 1320, '#3d6e47'],
  ['limestone-scree', 'Ochre Limestone', 1560, '#b59d78'],
  ['alpenglow-crag', 'High Crag & Snow', 2200, '#dce6ef'],
].map(([id, name, maxElevM, hex]) => ({ id, name, maxElevM, hex }));

export function biomeAtElevation(e, f = 1420) {
  if (e <= LAKE_LEVEL_M + 1.5) return BIOME_BANDS[0];
  if (e >= f + 22) return BIOME_BANDS[4];
  for (let i = 1; i < 5; i += 1) {
    if (e <= BIOME_BANDS[i].maxElevM) return BIOME_BANDS[i];
  }
  return BIOME_BANDS[4];
}

export const biomeColorAt = (e, f = 1420) => biomeAtElevation(e, f).hex;
