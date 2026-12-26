// 108 winter courier contracts.
import { planContractRoutes } from '../routes/high-pass-vs-valley-planner.js';
import { SETTLEMENTS } from '../world/settlements-and-outposts.js';

const PH = [['Thaw', 1], ['Rime', 1.1], ['Frost', 1.2], ['Squall', 1.3], ['Freeze', 1.45], ['Ice', 1.6]];
const RS = `VALLEY MAIL|0|1|r01,r21|r10|150|100
SUMMIT MEDICINE|0|4|r01,r02,r03|r21,r10,r17,r18,r20|240|140|1352
TURBINE PARTS|2|6|r02,r08,r07|r09,r10,r15,r16|260|155
RADIO CELLS|4|8|r04|r20,r19,r06,r05|290|175
MILL BLADES|3|7|r28,r19,r08|r17,r10,r14,r15|230|140
BATH LINENS|0|11|r21,r26|r10,r11|165|110
ABBEY BELLS|2|10|r02,r01,r13|r09,r10,r11,r12|215|135
CAIRN RATIONS|6|9|r06|r16,r15,r04,r05|275|160
QUARRY CAPS|0|3|r09,r28|r17|195|120
OPTICS GLASS|1|4|r21,r01,r03|r10,r17,r18,r20|280|165
DAM VALVES|7|6|r30|r16|205|130
CLOCK GEARS|10|1|r13,r21|r12,r11|175|115
WINTER DIESEL|2|8|r03,r04|r19,r18,r32|300|180
LARCH LOGS|7|5|r16,r07,r02|r15,r10,r17,r18|255|150
DAM SENSORS|9|6|r06|r05,r04,r07|265|155
ROAD SALT|11|0|r26,r01|r11,r10|180|115
CABLE SHEAVES|0|6|r21,r08,r07|r10,r12,r15,r16|250|145
METEO SONDES|5|9|r20,r04,r05|r19,r02,r06|285|170`.split('\n').map((l) => l.split('|'));

export const CONTRACTS = Array.from({ length: 108 }, (_, i) => {
  const p = (i / 18) | 0; const h = i === 13; const r = h ? RS[1] : RS[i % 18]; const m = PH[p][1];
  return {
    id: `ct-${i + 1}`, number: i + 1, total: 108, phase: PH[p][0], title: r[0],
    fromIdx: +r[1], toIdx: +r[2], highRoadIds: r[3].split(','), valleyRoadIds: r[4].split(','),
    highReward: h ? 240 : Math.round(+r[5] * m), valleyReward: h ? 140 : Math.round(+r[6] * m),
    passControlElevM: r[7] ? +r[7] : null,
  };
});

export function activateContract(s, idx) {
  const c = CONTRACTS[((idx % 108) + 108) % 108]; s.activeContractIndex = c.number - 1;
  const dst = SETTLEMENTS[c.toIdx] || SETTLEMENTS[4];
  s.activeContract = { ...c, fromName: (SETTLEMENTS[c.fromIdx] || SETTLEMENTS[0]).name, toName: dst.name, toPos: dst };
  s.cargoIntegrityPct = 100; planContractRoutes(s, c); return s.activeContract;
}
