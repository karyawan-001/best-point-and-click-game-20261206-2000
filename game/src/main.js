// Boot and frame loop for The Last Lighthouse.
// ?shot=<name>&seed=1 renders one fixed frame for screenshots; otherwise
// the game runs live with requestAnimationFrame.
import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, currentObjective, updateWorld, say } from './world.js';
import { LINES } from './config.js';
import { renderGame } from './render.js';
import { attachInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

const world = createWorld();
const audio = createAudio();
const input = attachInput(canvas, world, audio);
window.__world = world;

let lastLampLit = false;

function frame(now) {
  const dt = Math.min(0.05, (now - frame.last) / 1000 || 0.016);
  frame.last = now;
  updateWorld(world, dt);
  input.update();
  if (world.flags.lampLit && !lastLampLit) {
    lastLampLit = true;
    audio.playFoghorn();
    audio.startLampHum();
  }
  renderGame(ctx, world, currentObjective(world));
  if (status) status.textContent = `The Last Lighthouse — ${currentObjective(world)}`;
  requestAnimationFrame(frame);
}
frame.last = performance.now();

if (shotName) {
  // Screenshot mode: stage the world, paint one frame at a fixed time,
  // and hold it still so the capture is deterministic.
  stageShot(shotName, world);
  world.time = 1.6 + seed * 0.01;
  updateWorld(world, 0);
  renderGame(ctx, world, currentObjective(world));
  document.title = `The Last Lighthouse — shot ${shotName}`;
  window.__shotReady = true;
} else {
  say(world, 'Mara', LINES.intro);
  requestAnimationFrame(frame);
}
