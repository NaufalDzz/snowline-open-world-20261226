# SNOWLINE — 3D Alpine Open-World Winter Courier

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/NaufalDzz/snowline-open-world-20261226/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/NaufalDzz/snowline-open-world-20261226/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

> **THE FREEZE LINE DROPS 40 m/MIN — HIGH PASSES CLOSE FIRST, VALLEY ROADS STAY OPEN, AND TRACKS YOU CUT STAY IN THE SNOW.**

`SNOWLINE` is an original 3D sunlit Alpine open-world game built with vendored Three.js r170, running 100% offline in a desktop browser with zero external requests.

## World & Playable Systems
- **Live Descending Freeze Line (`40 m/min`):** A shimmering silver-blue frost transition wraps the mountains and actively alters tire traction, snow drag, on-foot warmth, and pass availability.
- **3 Seamless Traversal Modes:** Drive the sculpted **4×4 Alpine Post-Truck** (`WASD`/Arrows, Space brake, `F` Ice Winch, `C` Studded Chains, `P` Roof Plow), dismount **On Foot** (`E`, `V` Crampon Ledge Vault) to climb Survey Cairns, or deploy the **Ridge Glider** (`G`) across sunlit gorges.
- **12 Major Horizon Landmarks & 12 Settlements across 6 Highland Regions:** Iron Viaduct, Red Observatory Dome, Twin Hydro Dam, Copper Cable-Car Tower, Abbey Bell Spire, Basalt Arch, Limestone Quarry, Sawmill Waterwheel, Hotspring Terrace, Glacier Radio Mast, Covered Clock Bridge, and Summit Survey Cairn.
- **1:1 Topographic Contour Atlas (`M`):** Generated live from the analytical basin heightfield (`terrainElevation`) with the descending freeze contour, 36 named passes & roads, 108 winter courier contracts (`1`/`2` High Pass vs Valley tradeoff), 144 world discoveries, and 24 Outpost Workshop rigs (`O`).

## Run Locally
```bash
node serve.ts
# Open http://localhost:8080 or http://localhost:8080/?autostart=1
```

## Build Dossier
```bash
mkdir -p /tmp/snowline-out
MAKEFUN_OUTPUT_DIR=/tmp/snowline-out node main.ts
```

Built for the [make.fun Best Open World Game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).
