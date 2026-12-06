// state.js — the whole game state in one plain object, plus tiny helpers.
// Everything is deterministic: no Math.random anywhere in the game; sparkles
// and waves are sine functions of the clock, so a screenshot is reproducible.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const SCENE_TOP = 54;
export const SCENE_BOTTOM = 612;
export const DIALOGUE_TOP = 612;
export const INVENTORY_TOP = 702;

export const G = {
  mode: 'title',            // title | play | help | ending
  scene: 'garden',          // garden | kitchen | lamp
  time: 0,
  frozen: false,            // true in ?shot= staging so frames are identical
  wren: { x: 430, y: 540, tx: 430, ty: 540, facing: 1, walking: false, pending: null },
  inventory: [],            // item ids, in pickup order
  selected: null,           // item id held on the cursor, or null
  hover: null,              // hotspot id under the mouse
  hoverItem: null,          // inventory item id under the mouse
  mouse: { x: 0, y: 0 },
  dialogue: null,           // { speaker, text, choices: [{label, act}] | null }
  thought: '',              // instant one-liner shown while Wren walks
  flags: {},
  goal: 'Find out why the lighthouse lamp is dark.',
  moves: 0,
  stingCount: 0,
  metMabel: false,
  mabelMood: null,          // 'kind' | 'teasing' — she remembers this
  promisedTea: false,
  endingLine: '',
};

export function resetGame() {
  G.mode = 'play';
  G.scene = 'garden';
  G.wren = { x: 430, y: 540, tx: 430, ty: 540, facing: 1, walking: false, pending: null };
  G.inventory = [];
  G.selected = null;
  G.hover = null;
  G.hoverItem = null;
  G.dialogue = null;
  G.thought = '';
  G.flags = {};
  G.goal = 'Find out why the lighthouse lamp is dark.';
  G.moves = 0;
  G.stingCount = 0;
  G.metMabel = false;
  G.mabelMood = null;
  G.promisedTea = false;
  G.endingLine = '';
}

export function has(item) { return G.inventory.includes(item); }

export function give(item) {
  if (!has(item)) G.inventory.push(item);
}

export function take(item) {
  G.inventory = G.inventory.filter((i) => i !== item);
  if (G.selected === item) G.selected = null;
}

export function swap(oldItem, newItem) {
  const at = G.inventory.indexOf(oldItem);
  if (at >= 0) G.inventory[at] = newItem;
  else give(newItem);
  if (G.selected === oldItem) G.selected = null;
}

export function setGoal(text) { G.goal = text; }

// A spoken line in the dialogue box. choices is an optional array of
// { label, act } rendered as clickable buttons under the line.
export function say(speaker, text, choices = null) {
  G.dialogue = { speaker, text, choices };
  const el = document.getElementById('status');
  if (el) el.textContent = speaker + ': ' + text;
}

export function think(text) { G.thought = text; }
