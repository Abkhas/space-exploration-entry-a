// HELIOFALL — bootstrap + game loop + play.
// Reads ?shot=cover|decision|ledger|discovery (default: cover) and freezes
// that framing on the one save state, so every screenshot is the same game.
// Playable live: thrust with WASD, SCAN with Space (answers with a named
// find and writes it to the log), choose the slingshot with 1 or 2 — fuel,
// time and hull move, and the log records the choice.
import * as THREE from 'three';
import { SAVE, DECISION, LOG, checkLedger } from './state.js';
import { buildScene } from './scene.js';
import { SHOTS, SHIP_POS, SHIP_LOOK } from './shots.js';
import { buildHUD } from './hud.js';

const params = new URLSearchParams(location.search);
const shotName = SHOTS[params.get('shot')] ? params.get('shot') : 'cover';
const shot = SHOTS[shotName];

const bad = checkLedger();
if (bad.length) document.body.innerHTML = '<pre>LEDGER ERROR: ' + bad.join('\n') + '</pre>';

const app = buildScene();
document.getElementById('scene').appendChild(app.renderer.domElement);

app.ship.position.copy(shot.shipPos ?? SHIP_POS);
// The slingshot arc, the direct route and the drift vector all start at the
// ship: they are built around the origin, so translate them to the ship.
app.arc.position.copy(app.ship.position);
app.direct.position.copy(app.ship.position);
app.drift.position.copy(app.ship.position);
app.ship.lookAt(shot.shipLook ?? SHIP_LOOK);
app.ship.rotateY(shot.shipRotY); // relative 3/4 tweak; nose stays on the target
app.ship.rotateX(0.06); // slight dive
app.camera.fov = shot.fov ?? 55;
app.camera.updateProjectionMatrix();
app.camera.position.copy(shot.camera);
app.camera.lookAt(shot.lookAt);
app.arc.material.opacity = 0.95 * shot.arcGlow;
app.direct.visible = shotName === 'decision' || shotName === 'cover';
app.derelict.visible = !!shot.derelict;
if (shot.scanPulse) app.triggerScan();

buildHUD(shot);

// ---------- live state (starts at the save state, moves when you play) ----------
const live = {
  fuel: SAVE.fuel, hull: SAVE.hull, salvage: SAVE.salvage,
  score: SAVE.score, time: SAVE.time, decided: false,
};
const logEl = () => document.querySelector('.log');
function logLine(t, text) {
  const panel = logEl();
  if (!panel) return;
  const d = document.createElement('div');
  d.className = 'log-line';
  d.innerHTML = `<span class="log-t">${t}</span> ${text}`;
  panel.insertBefore(d, panel.children[1]);
  while (panel.querySelectorAll('.log-line').length > 5) panel.removeChild(panel.lastChild);
}
function refreshResources() {
  const res = document.querySelector('.resources');
  if (!res) return;
  const rows = res.querySelectorAll('.res-row b');
  if (rows[0]) rows[0].textContent = `${live.fuel}/${SAVE.fuelMax}`;
  if (rows[1]) rows[1].textContent = `${live.hull}%`;
  if (rows[2]) rows[2].textContent = live.salvage.toLocaleString('en-US');
  const fills = res.querySelectorAll('.bar-fill');
  if (fills[0]) fills[0].style.width = `${live.fuel}%`;
  if (fills[1]) fills[1].style.width = `${live.hull}%`;
}

const SCAN_FINDS = [
  'SCAN VESK-3 — ICE MOON, +40 SALVAGE',
  'SCAN KARTHA BELT — WRECK FIELD, +65 SALVAGE',
  'SCAN ORPHEUS — SIGNAL CACHE, +85 SALVAGE',
  'SCAN THALOS RING — ICE SHARDS, +30 SALVAGE',
];
let scanIdx = 0;
function doScan() {
  app.triggerScan();
  const find = SCAN_FINDS[scanIdx % SCAN_FINDS.length]; scanIdx++;
  const gain = Number(find.match(/\+(\d+)/)[1]);
  live.salvage += gain; live.score += gain * 10;
  logLine(live.time, find);
  refreshResources();
}
function decide(which) {
  if (live.decided) return;
  live.decided = true;
  const d = which === 1 ? DECISION.burn : DECISION.ride;
  live.fuel = Math.max(0, live.fuel + d.fuel);
  if (which === 2) live.hull = Math.max(0, live.hull - 3);
  live.score += which === 1 ? 120 : 200;
  logLine(live.time, (which === 1 ? 'BURN CHOSEN — DIRECT TO VESK, −12 FUEL' : 'RIDE CHOSEN — SLINGSHOT KARTHA, 0 FUEL, −3% HULL'));
  refreshResources();
  const opts = document.querySelectorAll('.dec-opt');
  opts.forEach((o) => { o.style.opacity = '0.45'; });
  if (opts[which - 1]) opts[which - 1].style.opacity = '1';
}

// ---------- input ----------
const keys = {};
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  keys[e.code] = true;
  if (e.code === 'Space') { e.preventDefault(); doScan(); }
  if (e.code === 'Digit1') decide(1);
  if (e.code === 'Digit2') decide(2);
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
document.querySelectorAll('.dec-opt').forEach((o, i) => {
  o.addEventListener('click', () => decide(i + 1));
});

// ---------- loop: slow ambient drift + thrust you can see ----------
const clock = new THREE.Clock();
let frames = 0;
function loop() {
  requestAnimationFrame(loop);
  const t = clock.getElapsedTime();
  // Thrust: WASD nudges the ship; the plume answers.
  const thrust = new THREE.Vector3(
    (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0),
    (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), 0,
  );
  if (thrust.lengthSq() > 0) {
    app.ship.position.addScaledVector(thrust.normalize(), 0.35);
    app.plume.scale.setScalar(1.35);
  } else {
    app.plume.scale.setScalar(1);
  }
  // The ship always drifts along its drift vector — thrust and drift visible.
  app.ship.position.addScaledVector(new THREE.Vector3(-0.55, 0.12, -0.82).normalize(), 0.004);
  app.ship.position.y += Math.sin(t * 0.8) * 0.002;
  app.update(t);
  app.renderer.render(app.scene, app.camera);
  if (++frames === 5) window.__ready = true; // real frames rendered
}
loop();
