// SNOWLINE entry point.
import { createInitialState } from './state.js';
import { createInputController } from './input-keyboard-and-mouse.js';
import { parseLaunchParams, applyLaunchStaging, attachDebugBridge } from './shot-staging-and-hooks.js';
import { stepWorldEnvironment, computeSunState } from '../world/daylight-and-alpenglow-cycle.js';
import * as trav from '../traversal/vehicle-dismount-and-handoff.js';
import { selectRouteChoice } from '../routes/route-tradeoff-decisions.js';
import { activateContract } from '../tasks/winter-courier-contracts.js';
import { buildDeliveryDebrief } from '../tasks/delivery-grade-and-debrief.js';
import { purchaseUpgrade } from '../tasks/outpost-upgrades-and-rigs.js';
import { computeExpeditionRank, stepExpeditionSystems } from '../tasks/expedition-journal-and-ranks.js';
import * as feel from '../feel/camera-frames-the-horizon.js';
import * as sfx from '../audio/ui-and-contract-stingers.js';
import { createSceneContext } from '../render/three-scene-and-renderer.js';
import { createAlpineSky } from '../render/alpine-sky-and-clouds.js';
import { createTerrainMesh } from '../render/terrain-and-frost-shader.js';
import { createWaterSystem } from '../render/water-and-lake-mesh.js';
import { createRoadsAndTracks } from '../render/roads-tracks-and-route-ribbons.js';
import { createForestsAndRocks } from '../render/alpine-forests-and-rocks.js';
import { createPostTruckMesh } from '../render/post-truck-vehicle-mesh.js';
import { createCourierMesh } from '../render/courier-character-mesh.js';
import { createOutpostWorkshop } from '../render/outpost-workshop-diorama.js';
import { createWeatherParticles } from '../render/particles-and-weather-fx.js';
import { buildAllLandmarks } from '../landmarks/landmark-catalog.js';
import { createCornerMinimap } from '../map/corner-minimap-canvas.js';
import { createTopographicAtlas } from '../map/full-topographic-atlas.js';
import { createHorizonHud } from '../ui/horizon-hud-and-landmarks.js';
import { createOnfootDiscoveryPanel } from '../ui/onfoot-discovery-panel.js';
import { createOutpostDebriefPanel } from '../ui/outpost-debrief-and-chart.js';
import { createTitleOverlay } from '../ui/title-and-controls-overlay.js';
import { createToastAndAudioUi } from '../ui/toast-and-audio-controls.js';

const p = parseLaunchParams(); const s = createInitialState(p.seed); applyLaunchStaging(s, p);
const $ = (id) => document.getElementById(id);
const g = createSceneContext($('viewport-canvas')); const dock = $('minimap-dock');
const mini = createCornerMinimap($('minimap-canvas')); const pv = g.camera.position.clone();
const views = [
  createAlpineSky, createTerrainMesh, createWaterSystem, createRoadsAndTracks, createForestsAndRocks,
  buildAllLandmarks, createPostTruckMesh, createCourierMesh, createOutpostWorkshop, createWeatherParticles,
].map((f) => f(g.scene));

const say = (text, ttl = 2.6) => { s.toasts.push({ text, ttl }); if (s.toasts.length > 4) s.toasts.shift(); };
const go = (f, lv = 0) => (...a) => { sfx.unlockAudio(s); if (lv) s.shotMode = null; if (lv > 1) s.freezePaused = false; f(...a); };
const ck = () => sfx.playUiClick();
const tog = (k) => { s.mode = s.mode === k ? 'play' : k; ck(); };

const cb = {
  onStart: go(() => { s.mode = 'play'; feel.snapCameraToActor(s); ck(); }, 2),
  onSelectRoute: go((t) => { sfx.playRouteSwitchTone(t === 'high'); say(selectRouteChoice(s, t).message); }),
  onToggleAtlas: go(() => tog('atlas'), 1),
  onToggleOutpost: go(() => { if (s.mode !== 'outpost' && !s.lastDebrief) s.lastDebrief = buildDeliveryDebrief(s, 46); tog('outpost'); }, 1),
  onDismountToggle: go(() => { ck(); say(trav.toggleVehicleDismount(s).message); }, 2),
  onDeployGlider: go(() => { ck(); say(trav.deployRidgeGlider(s).message); }, 2),
  onBuyUpgrade: go((id) => {
    const r = purchaseUpgrade(s, id); if (r.ok) { sfx.playUpgradeInstallTone(); computeExpeditionRank(s); }
    say(r.message);
  }),
  onNextContract: go(() => {
    activateContract(s, s.activeContractIndex + 1); s.mode = 'play';
    feel.snapCameraToActor(s); ck(); say(`#${s.activeContract.number} ${s.activeContract.title}`);
  }, 2),
  onToggleMute: go(() => { s.audioMuted = !s.audioMuted; ck(); }),
};

const atlas = createTopographicAtlas($('atlas-layer'), cb); const hud = createHorizonHud($('hud-layer'), cb);
const ui = [
  ['onfoot-layer', createOnfootDiscoveryPanel], ['outpost-layer', createOutpostDebriefPanel],
  ['title-layer', createTitleOverlay], ['toast-layer', createToastAndAudioUi],
].map(([id, f]) => f($(id), cb));

const UP = { choice1: 'studded-chains', choice2: 'ice-winch', choice3: 'roof-plow' };
const input = createInputController(document.body, (a) => {
  const m = s.mode;
  if (a === 'confirm') return m === 'title' ? cb.onStart() : (m === 'outpost' && cb.onNextContract());
  if (a === 'escape' && m !== 'play' && m !== 'title') { s.mode = 'play'; return; }
  if (a === 'atlas') return cb.onToggleAtlas(); if (a === 'outpost') return cb.onToggleOutpost();
  if (UP[a] && m === 'outpost') return cb.onBuyUpgrade(UP[a]);
  if (a === 'choice1' || a === 'choice2') return cb.onSelectRoute(a === 'choice1' ? 'high' : 'valley');
  if (m !== 'play') return;
  if (a === 'dismount') cb.onDismountToggle(); else if (a === 'glider') cb.onDeployGlider();
  else { const msg = trav.runTraversalUtility(s, a); if (msg) say(msg); }
}, () => sfx.unlockAudio(s));

const proj = (x, y, z) => {
  pv.set(x, y, z).project(g.camera);
  return { visible: pv.z > -1 && pv.z < 1, sx: (pv.x * 0.5 + 0.5) * innerWidth, sy: (-pv.y * 0.5 + 0.5) * innerHeight };
};

function stepSimulation(dt) {
  s.dt = dt; s.timeSec += dt; s.toasts = s.toasts.filter((t) => (t.ttl -= dt) > 0);
  stepWorldEnvironment(s, dt);
  let imp = 0;
  if (s.mode === 'play' && !s.shotMode) {
    const tr = trav.stepPlayerTraversal(s, input.held, dt); imp = tr.impact; if (tr.landed) say('Landed on snow');
  }
  const ev = stepExpeditionSystems(s, imp, dt);
  if (ev.discovery) { sfx.playDiscoveryStinger(); feel.markDiscoveryFeel(s); say(ev.discovery.message, 3.6); }
  if (ev.delivery) { sfx.playDeliverySuccessStinger(); say(`${ev.delivery.grade} +${ev.delivery.totalReward} CR`, 4); }
  feel.stepFeelAndCamera(s, imp, dt);
  const a = trav.activePlayerPosition(s); const u = computeSunState(s.dayHour).dir;
  g.sunLight.position.set(a.x + u.x * 520, u.y * 520, a.z + u.z * 520); g.sunLight.target.position.set(a.x, a.y, a.z);
  views.forEach((v) => v.update(s));
  const c = s.camera; const cam = g.camera;
  cam.fov = c.fov || 56; cam.updateProjectionMatrix();
  cam.position.set(c.x, c.y, c.z); cam.lookAt(c.lookX, c.lookY, c.lookZ); cam.updateMatrixWorld();
  s.visibleLandmarks = feel.selectHorizonLandmarks(s, proj, innerWidth, innerHeight);
  g.renderer.render(g.scene, cam);
  dock.classList.toggle('hidden', s.mode !== 'play');
  if (s.mode === 'play') mini.render(s);
  atlas.render(s); hud.update(s, cam, innerWidth, innerHeight); ui.forEach((x) => x.update(s)); sfx.syncAllAudio(s);
}

attachDebugBridge(s, { ...cb, input, stepSimulation, getAudioState: sfx.audioStateName });
addEventListener('resize', () => g.resize(innerWidth, innerHeight));
dock.addEventListener('click', () => cb.onToggleAtlas());
let last = performance.now();
const loop = (t) => { stepSimulation(Math.min(0.05, Math.max(0.001, (t - last) / 1000))); last = t; requestAnimationFrame(loop); };
stepSimulation(1 / 60); requestAnimationFrame(loop);
