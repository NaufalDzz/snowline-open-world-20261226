// 24 vehicle and courier upgrades.
const D = `studded-chains|1|STUDDED CHAINS|160|+38% ice grip;ice-winch|2|ICE WINCH|180|95m winch
roof-plow|3|ROOF PLOW|220|-62% snow drag;steel-crampons||CRAMPONS|140|52° climb
thermal-parka||PARKA|130|-58% chill;ridge-glider||GLIDER|260|Glide+
diesel-turbo||TURBO|240|+18% torque;locking-diff||DIFF LOCK|190|+15% pull
aux-fuel-tank||AUX TANK|150|-32% burn;alpine-treads||TREADS|145|+6% grip
trekking-poles||POLES|110|Snow walk;cargo-straps||STRAPS|120|-50% shock
insulated-crates||CRATES|135|Cold-safe;heated-windshield||HEATER|115|Defrost
amber-strobes||STROBES|95|Beacon;altimeter-beacon||ALTIMETER|125|Alerts
avalanche-transceiver||RADAR|155|+45% scan;tow-shackles||SHACKLES|105|Winch+
copper-lantern||LANTERN|90|Glow;glacier-goggles||GOGGLES|100|Visor
thermos-flask||THERMOS|85|+25% regen;skid-plate||SKID PLATE|165|Armor
coil-springs||SPRINGS|175|Rebound;topographic-compass||COMPASS|140|Map+`;

const UPGRADES = D.replace(/\n/g, ';').split(';').map((l, i) => {
  const [id, key, name, cost, summary] = l.split('|');
  return { id, key, name, cost: +cost, summary, featured: i < 3 };
});

export const getFeaturedUpgrades = (s) => UPGRADES.slice(0, 3).map((u) => {
  const owned = s.ownedUpgrades.has(u.id); const maxed = owned && s.ownedUpgrades.has(`${u.id}-mk2`);
  return { ...u, owned, maxed, displayCost: u.cost, badge: maxed ? 'MAXED' : (owned ? 'MK-II' : `${u.cost} CR`) };
});

export function purchaseUpgrade(s, id) {
  const u = UPGRADES.find((x) => x.id === id); if (!u) return { ok: false, message: 'Unknown rig' };
  const k = s.ownedUpgrades.has(id) ? `${id}-mk2` : id;
  if (s.ownedUpgrades.has(k)) return { ok: false, message: `${u.name} maxed` };
  if (s.credits < u.cost) return { ok: false, message: `Need ${u.cost} CR` };
  s.credits -= u.cost; s.ownedUpgrades.add(k);
  if (id === 'studded-chains') s.truck.chainsActive = true;
  if (id === 'roof-plow') s.truck.plowActive = true;
  return { ok: true, item: u, credits: s.credits, message: `Fitted ${u.name} (-${u.cost} CR)` };
}
