// Boot and the one loop: the canvas is scaled to the window, the scene is painted every frame,
// and the state advances in real time (steam curls, the lantern sways, the markers pulse).
//
// ?seed=N fixes nothing random in this game — the scene is hand-painted, not generated — but the
// parameter is accepted. ?shot=start|play|end (with &seed=N) stages that scene instead of
// running the loop, paints it once and sets window.__shotReady for a screenshot.
import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { createState } from './state.js';
import { paintFrame } from './paint.js';
import { createInput, ACTION_RESTART } from './input.js';
import { playSound } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

let state = shot !== null ? stageShot(shot) : createState();

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
}

function announce() {
  status.textContent = state.dialogue;
}

function restart() {
  // Keep the same object: the input handlers hold a reference to it.
  Object.assign(state, createState());
  announce();
}

createInput(canvas, state, (action) => {
  if (action === ACTION_RESTART) {
    restart();
    return;
  }
  if (action === 'act' && state.won) playSound('win');
  else if (action === 'act') playSound('act');
  else if (action === 'select') playSound('select');
  announce();
});
announce();

function paint() {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  paintFrame(ctx, state);
}

if (shot !== null) {
  // A staged screenshot: paint the scene once and say it is ready.
  resizeCanvas();
  paint();
  window.__shotReady = true;
} else {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  let last = performance.now();
  function frame(now) {
    const delta = Math.min(0.1, (now - last) / 1000);
    last = now;
    state.time += delta;
    paint();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
