// main.js — boot, canvas fitting, and the frame loop.
// The game is a fixed 1280x800 stage scaled to the window; all input is
// converted back into stage coordinates before the input module sees it.

import { G, VIEW_W, VIEW_H, say } from './state.js';
import { drawFrame } from './render.js';
import { handleClick, handleKey, updateHover, stepWalker } from './input.js';
import { stageShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + 'px';
  canvas.style.height = Math.floor(VIEW_H * scale) + 'px';
}

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = stagePoint(event);
  updateHover(p.x, p.y);
});
canvas.addEventListener('mousedown', (event) => {
  const p = stagePoint(event);
  handleClick(p.x, p.y, event.button);
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
window.addEventListener('keydown', (event) => handleKey(event.key));
window.addEventListener('resize', fitCanvas);

const shot = shotFromUrl();
if (shot) {
  stageShot(shot);
} else {
  G.mode = 'title';
  G.scene = 'garden';
  G.wren.x = 505; G.wren.y = 556;
  say('Wren', 'Dusk, a dark lamp, and one ship trusting us.');
}

fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!G.frozen) {
    G.time += dt;
    if (G.mode === 'play') stepWalker(dt);
  }
  drawFrame(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-tests: read-only state, no cheats.
window.lastLighthouseTea = {
  get state() {
    return {
      mode: G.mode, scene: G.scene, inventory: [...G.inventory],
      selected: G.selected, flags: { ...G.flags }, moves: G.moves,
      stingCount: G.stingCount, mabelMood: G.mabelMood,
      dialogue: G.dialogue ? G.dialogue.speaker + ': ' + G.dialogue.text : null,
      choices: G.dialogue && G.dialogue.choices ? G.dialogue.choices.map((c) => c.label) : [],
      wren: { x: Math.round(G.wren.x), y: Math.round(G.wren.y), walking: G.wren.walking },
      goal: G.goal,
    };
  },
};
