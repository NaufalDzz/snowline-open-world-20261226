// 12 landmarks, 12 settlements, 6 regions.
import { terrainElevation } from './basin-heightfield-terrain.js';

export const REGIONS = 'Lago Verde|Vermilion Gorge|Solstice Ridge|Spillway Glen|Alpenglow Crest|Thermal Terraces'
  .split('|').map((name, i) => ({ id: `reg-${i}`, name }));
const el = (x, z) => Math.round(terrainElevation(x, z));

export const LANDMARK_SITES = `iron-viaduct|IRON VIADUCT|160|-155|46|#c8422b
observatory-dome|OBSERVATORY DOME|520|-780|34|#cc5330
twin-hydro-dam|HYDRO DAM|-540|-575|58|#d7cfc2
copper-cable-car|CABLE-CAR TOWER|-422|-312|42|#b86a3b
abbey-bell-spire|ABBEY SPIRE|-620|420|48|#dfd6c2
basalt-arch|BASALT ARCH|-840|120|38|#5b595f
limestone-quarry|QUARRY|780|110|36|#d7b57d
pine-sawmill|SAWMILL|-720|-180|26|#8f5a38
hotspring-terrace|HOTSPRINGS|-280|680|22|#39a4a8
glacier-radio-mast|RADIO MAST|80|-960|64|#d84534
covered-clock-bridge|CLOCK BRIDGE|65|295|24|#a85334
summit-survey-cairn|SUMMIT CAIRN|-185|-860|28|#c48f3d`.split('\n').map((l) => {
  const [id, name, x, z, h, color] = l.split('|');
  return { id, name, x: +x, z: +z, heightM: +h, color, elevM: el(+x, +z) };
});

export const SETTLEMENTS = `Lago Depot|195|115|1|7;Clock Wharf|52|330|0|5;Viaduct Yard|270|-190|1|5;Quarry Camp|745|155|0|4
Solstice Post|495|-740|1|4;Timberline|560|-340|0|4;Spillway Stn|-495|-535|1|5;Cedar Mill|-690|-150|0|4
Glacier Relay|65|-910|0|3;Cairn Refuge|-175|-815|1|3;Abbey Bells|-585|455|0|6;Thermal Baths|-245|650|1|6`
  .replace(/\n/g, ';').split(';').map((l, i) => {
    const [name, x, z, w, ch] = l.split('|');
    return { id: `st-${i}`, name, x: +x, z: +z, workshop: w === '1', chalets: +ch, elevM: el(+x, +z) };
  });
