// scenes.js — where everything clickable lives, scene by scene.
// Each hotspot: a box to hover, a label + verb for the cursor line, and a
// stand point Wren walks to before the puzzle code answers.

export const SCENES = {
  garden: {
    name: 'Cliff Tea Garden',
    hotspots: [
      { id: 'herbBed', label: 'mint bed', verb: 'Pick', x: 92, y: 428, w: 238, h: 112, standX: 250, standY: 556 },
      { id: 'beehive', label: 'beehive', verb: 'Open', x: 386, y: 356, w: 118, h: 150, standX: 470, standY: 548 },
      { id: 'crate', label: 'jam-jar crate', verb: 'Search', x: 548, y: 462, w: 132, h: 82, standX: 600, standY: 566 },
      { id: 'well', label: 'old well', verb: 'Look down', x: 716, y: 372, w: 150, h: 142, standX: 782, standY: 552 },
      { id: 'kitchenDoor', label: 'kitchen door', verb: 'Enter', x: 1012, y: 300, w: 128, h: 238, standX: 1046, standY: 556 },
      { id: 'ship', label: 'approaching ship', verb: 'Watch', x: 118, y: 150, w: 250, h: 92, standX: 300, standY: 540 },
    ],
  },
  kitchen: {
    name: "Mabel's Tea Kitchen",
    hotspots: [
      { id: 'mabel', label: 'Mabel the keeper', verb: 'Talk to', x: 842, y: 238, w: 150, h: 292, standX: 800, standY: 556 },
      { id: 'sink', label: 'deep sink', verb: 'Use', x: 96, y: 356, w: 210, h: 140, standX: 210, standY: 548 },
      { id: 'kettleHook', label: 'copper kettle', verb: 'Take', x: 356, y: 300, w: 118, h: 118, standX: 420, standY: 548 },
      { id: 'stove', label: 'iron stove', verb: 'Use', x: 520, y: 330, w: 190, h: 190, standX: 612, standY: 556 },
      { id: 'clothHook', label: 'lens cloth', verb: 'Take', x: 742, y: 292, w: 74, h: 108, standX: 760, standY: 548 },
      { id: 'gardenDoor', label: 'garden door', verb: 'Leave', x: 24, y: 250, w: 92, h: 262, standX: 130, standY: 556 },
      { id: 'stairsDoor', label: 'lamp-room stairs', verb: 'Climb', x: 1072, y: 222, w: 150, h: 316, standX: 1060, standY: 556 },
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    hotspots: [
      { id: 'lens', label: 'great lens', verb: 'Inspect', x: 452, y: 128, w: 376, h: 330, standX: 640, standY: 560 },
      { id: 'oilCan', label: 'oil can', verb: 'Take', x: 320, y: 440, w: 96, h: 104, standX: 380, standY: 562 },
      { id: 'crank', label: 'brass crank', verb: 'Turn', x: 934, y: 392, w: 150, h: 150, standX: 950, standY: 560 },
      { id: 'telescope', label: 'telescope', verb: 'Look through', x: 104, y: 238, w: 220, h: 190, standX: 300, standY: 552 },
      { id: 'stairsDown', label: 'stairs down', verb: 'Descend', x: 1120, y: 300, w: 120, h: 240, standX: 1110, standY: 560 },
    ],
  },
};

export function hotspotsHere(sceneId) {
  return SCENES[sceneId].hotspots;
}

export function hotspotById(sceneId, id) {
  return SCENES[sceneId].hotspots.find((h) => h.id === id) || null;
}

export function hotspotAt(sceneId, x, y) {
  // Later hotspots win, so small things drawn on top of big ones stay clickable.
  const list = SCENES[sceneId].hotspots;
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
