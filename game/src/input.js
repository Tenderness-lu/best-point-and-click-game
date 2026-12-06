// input.js — mouse-first point and click, with keyboard shortcuts.
// A click answers at once: Wren thinks the verb aloud while she walks,
// and the action itself fires the moment she arrives. No waiting rooms.

import { G, SCENE_TOP, SCENE_BOTTOM, INVENTORY_TOP, resetGame, think, say } from './state.js';
import { hotspotAt, hotspotById } from './scenes.js';
import { slotRect } from './inventory.js';
import { useHotspot, combineItems, examineItem } from './puzzles.js';
import { choiceRects, START_BUTTON, AGAIN_BUTTON, cursorLine } from './render.js';
import { wakeAudio, sfx } from './audio.js';

function inside(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

export function inventoryItemAt(x, y) {
  for (let i = 0; i < G.inventory.length; i++) {
    if (inside(slotRect(i), x, y)) return G.inventory[i];
  }
  return null;
}

export function updateHover(x, y) {
  G.mouse.x = x; G.mouse.y = y;
  G.hoverItem = y >= INVENTORY_TOP ? inventoryItemAt(x, y) : null;
  const h = y >= SCENE_TOP && y <= SCENE_BOTTOM ? hotspotAt(G.scene, x, y) : null;
  G.hover = h ? h.id : null;
}

export function walkTo(x, y, pending) {
  const w = G.wren;
  w.tx = Math.min(Math.max(x, 60), 1220);
  w.ty = Math.min(Math.max(y, 470), 592);
  w.facing = w.tx >= w.x ? 1 : -1;
  w.walking = Math.hypot(w.tx - w.x, w.ty - w.y) > 6;
  w.pending = pending || null;
  if (!w.walking && w.pending) arrive();
}

export function arrive() {
  const w = G.wren;
  w.walking = false;
  const pending = w.pending;
  w.pending = null;
  think('');
  if (pending) useHotspot(pending.id, pending.held);
}

export function stepWalker(dt) {
  const w = G.wren;
  if (!w.walking) return;
  const dx = w.tx - w.x, dy = w.ty - w.y;
  const dist = Math.hypot(dx, dy);
  const speed = 460; // brisk: a click should feel answered, not queued
  if (dist <= speed * dt) {
    w.x = w.tx; w.y = w.ty;
    arrive();
  } else {
    w.x += (dx / dist) * speed * dt;
    w.y += (dy / dist) * speed * dt;
    w.facing = dx >= 0 ? 1 : -1;
  }
}

export function handleClick(x, y, button) {
  wakeAudio();
  updateHover(x, y);
  if (G.mode === 'title') {
    if (inside(START_BUTTON, x, y)) {
      resetGame();
      sfx('talk');
      say('Wren', 'Dusk, a dark lamp, and one ship trusting us. Mabel first — through the kitchen door. '
        + 'Though the mint bed and that crate look useful too.');
    }
    return;
  }
  if (G.mode === 'help') { G.mode = 'play'; return; }
  if (G.mode === 'ending') {
    if (inside(AGAIN_BUTTON, x, y)) { resetGame(); say('Wren', 'Again, then. Tea first.'); }
    return;
  }
  // Dialogue choices answer before anything underneath them.
  for (const r of choiceRects()) {
    if (inside(r, x, y)) { sfx('talk'); r.choice.act(); return; }
  }
  if (y >= INVENTORY_TOP) {
    const item = inventoryItemAt(x, y);
    if (item) {
      if (button === 2) { examineItem(item); return; }
      if (G.selected && G.selected !== item) {
        const held = G.selected;
        G.selected = null;
        combineItems(held, item);
      } else {
        G.selected = G.selected === item ? null : item;
        if (G.selected) think('Holding the ' + item + '…');
        else think('');
        sfx('pickup');
      }
    }
    return;
  }
  if (y < SCENE_TOP || y > SCENE_BOTTOM) return;
  const h = hotspotAt(G.scene, x, y);
  if (h) {
    const held = G.selected;
    G.selected = null;
    think(cursorLine() + '…');
    walkTo(h.standX, h.standY, { id: h.id, held });
  } else {
    think('');
    walkTo(x, y, null);
  }
}

export function handleKey(key) {
  wakeAudio();
  const k = key.toLowerCase();
  if (k === 'h' || k === 'escape') {
    if (G.mode === 'play') G.mode = 'help';
    else if (G.mode === 'help') G.mode = 'play';
  } else if (k === 'r' && G.mode !== 'title') {
    resetGame();
    say('Wren', 'Again, then. Tea first.');
  } else if (k === 'enter' && G.mode === 'title') {
    handleClick(START_BUTTON.x + 10, START_BUTTON.y + 10, 0);
  } else if (k >= '1' && k <= '8') {
    const item = G.inventory[Number(k) - 1];
    if (item) G.selected = G.selected === item ? null : item;
  }
}

export function verbFor(id) {
  const h = hotspotById(G.scene, id);
  return h ? h.verb + ' ' + h.label : '';
}
