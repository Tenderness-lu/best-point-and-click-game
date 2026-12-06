// render.js — all painting: three scenes, two characters, and the frame
// of goal bar, dialogue box and inventory strip around them. Flat painted
// shapes with big silhouettes, readable when a screenshot is shrunk.

import { G, VIEW_W, VIEW_H, SCENE_TOP, SCENE_BOTTOM, DIALOGUE_TOP, INVENTORY_TOP } from './state.js';
import { SCENES, hotspotsHere } from './scenes.js';
import { ITEMS, drawItemIcon, roundRect, slotRect } from './inventory.js';

const INK = '#17233a';
const PAPER = '#fdf6e3';

export function drawFrame(ctx) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (G.scene === 'garden') paintGarden(ctx);
  else if (G.scene === 'kitchen') paintKitchen(ctx);
  else paintLampRoom(ctx);
  drawHotspotMarks(ctx);
  if (G.scene === 'kitchen') drawMabel(ctx, 917, 530);
  drawWren(ctx);
  drawGoalBar(ctx);
  drawDialogue(ctx);
  drawInventory(ctx);
  drawCursorLine(ctx);
  if (G.mode === 'title') drawTitle(ctx);
  if (G.mode === 'help') drawHelp(ctx);
  if (G.mode === 'ending') drawEnding(ctx);
}

// ---------------------------------------------------------------- helpers

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function blob(ctx, cx, cy, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fill();
}

function labelPill(ctx, cx, cy, text, hot) {
  ctx.font = '700 21px Georgia, serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = hot ? '#ffd166' : 'rgba(16,24,40,0.82)';
  roundRect(ctx, cx - w / 2, cy - 17, w, 34, 17); ctx.fill();
  ctx.strokeStyle = hot ? '#8a5a00' : 'rgba(253,246,227,0.65)';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = hot ? '#3a2a00' : PAPER;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
}

function sparkle(ctx, x, y, r, phase) {
  const s = r * (0.75 + 0.25 * Math.sin(G.time * 3 + phase));
  ctx.strokeStyle = 'rgba(255,225,140,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s); ctx.lineTo(x, y + s);
  ctx.stroke();
  blob(ctx, x, y, 3.5, 3.5, '#fff3c4');
}

// ---------------------------------------------------------------- garden

function paintGarden(ctx) {
  // Dusk sky over the sea, the ship feeling for the harbour.
  ctx.fillStyle = grad(ctx, 0, SCENE_TOP, 0, 430, [[0, '#2b3a63'], [0.55, '#7a5a7e'], [1, '#e08a5a']]);
  ctx.fillRect(0, SCENE_TOP, VIEW_W, 380);
  blob(ctx, 1120, 150, 46, 46, '#f7e8b0');
  blob(ctx, 1102, 138, 40, 40, '#46507c');
  for (let i = 0; i < 26; i++) {
    const sx = (i * 173) % 1240 + 20, sy = 80 + (i * 61) % 150;
    blob(ctx, sx, sy, 2.2, 2.2, 'rgba(255,244,200,0.8)');
  }
  ctx.fillStyle = grad(ctx, 0, 330, 0, 470, [[0, '#31556e'], [1, '#1d3a52']]);
  ctx.fillRect(0, 330, VIEW_W, 140);
  ctx.strokeStyle = 'rgba(190,225,240,0.5)'; ctx.lineWidth = 3;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 32) {
      const y = 356 + r * 30 + Math.sin(x / 90 + G.time * 1.4 + r) * 5;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  drawShip(ctx, 235, 268);
  // Cliff-top grass the garden sits on.
  poly(ctx, [[0, 452], [360, 420], [760, 438], [1280, 414], [1280, SCENE_BOTTOM], [0, SCENE_BOTTOM]], '#3d6b4f');
  poly(ctx, [[0, 500], [420, 472], [900, 492], [1280, 468], [1280, SCENE_BOTTOM], [0, SCENE_BOTTOM]], '#2f5741');
  // Stone path to the kitchen door.
  poly(ctx, [[560, SCENE_BOTTOM], [900, 500], [1060, 500], [900, SCENE_BOTTOM]], '#8d8574');
  for (let i = 0; i < 6; i++) blob(ctx, 760 + i * 46, 596 - i * 16, 34, 10, '#a39a86');
  drawLighthouseTower(ctx);
  drawMintBed(ctx);
  drawBeehive(ctx);
  drawCrate(ctx);
  drawWell(ctx);
}

function drawShip(ctx, cx, cy, scale = 1) {
  const bob = Math.sin(G.time * 1.2) * 4;
  ctx.save(); ctx.translate(cx, cy + bob); ctx.scale(scale, scale);
  poly(ctx, [[-105, 34], [105, 34], [72, 66], [-72, 66]], '#26324a');
  ctx.fillStyle = '#f3ead8';
  poly(ctx, [[-6, -88], [-6, 30], [-72, 30]], '#e9dfc8');
  poly(ctx, [[6, -104], [6, 30], [78, 30]], '#f7efdb');
  ctx.strokeStyle = '#17233a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -108); ctx.lineTo(0, 36); ctx.stroke();
  blob(ctx, 88, 6, 9, 9, '#ffd166');
  blob(ctx, 88, 6, 20, 20, 'rgba(255,209,102,0.25)');
  ctx.restore();
}

function drawLighthouseTower(ctx) {
  // The tower rises behind the kitchen cottage on the right.
  poly(ctx, [[1058, 330], [1082, 96], [1160, 96], [1184, 330]], '#e8e0cc');
  poly(ctx, [[1066, 252], [1176, 252], [1180, 300], [1062, 300]], '#b8433a');
  poly(ctx, [[1074, 160], [1168, 160], [1171, 204], [1071, 204]], '#b8433a');
  ctx.fillStyle = '#26324a';
  roundRect(ctx, 1078, 62, 86, 42, 8); ctx.fill();
  const lit = G.flags.lampLit;
  blob(ctx, 1121, 83, 15, 15, lit ? '#ffe9a3' : '#5a6a86');
  if (lit) {
    poly(ctx, [[1121, 83], [180, 190], [180, 300]], 'rgba(255,233,163,0.30)');
    blob(ctx, 1121, 83, 34, 34, 'rgba(255,233,163,0.45)');
  }
  poly(ctx, [[1068, 62], [1121, 26], [1174, 62]], '#8c322c');
  // Cottage wall + the kitchen door hotspot.
  ctx.fillStyle = '#c9b18c';
  ctx.fillRect(962, 300, 250, 238);
  poly(ctx, [[948, 302], [1087, 238], [1226, 302]], '#7a4a3a');
  ctx.fillStyle = '#5d3a2a';
  roundRect(ctx, 1012, 330, 128, 208, 10); ctx.fill();
  ctx.strokeStyle = '#3f2718'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffd166';
  roundRect(ctx, 1036, 356, 80, 64, 8); ctx.fill();
  ctx.strokeStyle = '#5d3a2a';
  ctx.beginPath(); ctx.moveTo(1076, 356); ctx.lineTo(1076, 420); ctx.moveTo(1036, 388); ctx.lineTo(1116, 388); ctx.stroke();
  blob(ctx, 1118, 452, 8, 8, '#e3b341');
  labelPill(ctx, 1076, 292, 'kitchen door', G.hover === 'kitchenDoor');
}

function drawMintBed(ctx) {
  ctx.fillStyle = '#5d4630';
  roundRect(ctx, 92, 486, 238, 54, 12); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const x = 118 + i * 26, sway = Math.sin(G.time * 2 + i) * 3;
    ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 492); ctx.quadraticCurveTo(x + sway, 462, x + sway * 2, 440); ctx.stroke();
    blob(ctx, x + sway * 2 - 10, 448, 13, 7, '#43b06c');
    blob(ctx, x + sway * 2 + 10, 438, 13, 7, '#57c47e');
  }
  labelPill(ctx, 211, 416, 'mint bed', G.hover === 'herbBed');
}

function drawBeehive(ctx) {
  ctx.fillStyle = '#6b4f35';
  ctx.fillRect(438, 492, 14, 44);
  const tiers = ['#e0a83e', '#d99a2b', '#e8b84b', '#d99a2b'];
  tiers.forEach((c, i) => {
    ctx.fillStyle = c;
    roundRect(ctx, 392 + i * 6, 356 + i * 36, 106 - i * 12, 38, 16); ctx.fill();
    ctx.strokeStyle = '#9a6a1a'; ctx.lineWidth = 3; ctx.stroke();
  });
  blob(ctx, 445, 472, 12, 8, '#4a3418');
  if (!G.flags.beesCalm) {
    for (let i = 0; i < 5; i++) {
      const a = G.time * 2.6 + i * 1.7;
      const bx = 445 + Math.cos(a) * (52 + i * 7), by = 400 + Math.sin(a * 1.3) * 34;
      blob(ctx, bx, by, 7, 5, '#f2c230');
      blob(ctx, bx - 2, by - 6, 6, 3, 'rgba(255,255,255,0.8)');
    }
  } else {
    ctx.fillStyle = PAPER; ctx.font = '700 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('z z', 512, 356);
  }
  labelPill(ctx, 445, 338, 'beehive', G.hover === 'beehive');
}

function drawCrate(ctx) {
  ctx.fillStyle = '#8a6844';
  roundRect(ctx, 548, 462, 132, 82, 8); ctx.fill();
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(548, 490); ctx.lineTo(680, 490); ctx.moveTo(548, 518); ctx.lineTo(680, 518); ctx.stroke();
  if (!G.flags.jarTaken) drawItemIcon(ctx, 'jar', 614, 452, 54);
  labelPill(ctx, 614, 446 - 34, 'jam-jar crate', G.hover === 'crate');
}

function drawWell(ctx) {
  ctx.fillStyle = '#7d8794';
  roundRect(ctx, 724, 452, 134, 76, 12); ctx.fill();
  ctx.strokeStyle = '#4c5766'; ctx.lineWidth = 4; ctx.stroke();
  blob(ctx, 791, 456, 58, 14, '#22364a');
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(736, 458); ctx.lineTo(736, 384); ctx.moveTo(846, 458); ctx.lineTo(846, 384); ctx.stroke();
  poly(ctx, [[716, 388], [791, 348], [866, 388]], '#8c4a3a');
  ctx.strokeStyle = '#d9c9a3'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(791, 388); ctx.lineTo(791, 446); ctx.stroke();
  ctx.fillStyle = '#6b4f35';
  roundRect(ctx, 768, 440, 46, 34, 6); ctx.fill();
  labelPill(ctx, 791, 338, 'old well', G.hover === 'well');
}

// ---------------------------------------------------------------- kitchen

function paintKitchen(ctx) {
  ctx.fillStyle = grad(ctx, 0, SCENE_TOP, 0, SCENE_BOTTOM, [[0, '#6e4a35'], [1, '#4a3226']]);
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  // Plaster wall band + window with the storm outside.
  ctx.fillStyle = '#e6d3ae'; ctx.fillRect(0, SCENE_TOP, VIEW_W, 300);
  ctx.fillStyle = '#2b3a63'; roundRect(ctx, 180, 96, 230, 190, 14); ctx.fill();
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(295, 96); ctx.lineTo(295, 286); ctx.moveTo(180, 191); ctx.lineTo(410, 191); ctx.stroke();
  blob(ctx, 352, 140, 24, 24, '#f7e8b0');
  ctx.save();
  roundRect(ctx, 186, 102, 218, 178, 10); ctx.clip();
  drawShip(ctx, 262, 226, 0.52);
  ctx.restore();
  ctx.strokeStyle = 'rgba(190,225,240,0.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const x = 196 + (i * 37) % 200, y = 110 + ((i * 53 + Math.floor(G.time * 90)) % 160);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 16); ctx.stroke();
  }
  // Floor boards.
  ctx.fillStyle = '#7a5a3a'; ctx.fillRect(0, 500, VIEW_W, SCENE_BOTTOM - 500);
  ctx.strokeStyle = 'rgba(60,40,24,0.55)'; ctx.lineWidth = 3;
  for (let x = 40; x < VIEW_W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x - 30, SCENE_BOTTOM); ctx.stroke(); }
  blob(ctx, 640, 566, 300, 34, '#9a4a42');
  blob(ctx, 640, 566, 252, 26, '#b85c50');
  drawGardenDoor(ctx);
  drawSink(ctx);
  drawKettleHook(ctx);
  drawStove(ctx);
  drawClothHook(ctx);
  drawStairsDoor(ctx);
  // Shelf of jars + a painted sign, the room's memory.
  ctx.fillStyle = '#7a5a3a'; ctx.fillRect(470, 150, 330, 14);
  for (let i = 0; i < 5; i++) drawItemIcon(ctx, i % 2 ? 'honey' : 'jar', 512 + i * 66, 118, 44);
  ctx.fillStyle = '#fdf6e3'; roundRect(ctx, 1010, 96, 220, 62, 10); ctx.fill();
  ctx.fillStyle = INK; ctx.font = '700 25px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TEA FIRST.', 1120, 122);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('then the light.', 1120, 148);
}

function drawGardenDoor(ctx) {
  ctx.fillStyle = '#4f6b4a';
  roundRect(ctx, 24, 250, 92, 262, 10); ctx.fill();
  ctx.strokeStyle = '#31462e'; ctx.lineWidth = 4; ctx.stroke();
  blob(ctx, 96, 386, 8, 8, '#e3b341');
  labelPill(ctx, 70, 234, 'garden', G.hover === 'gardenDoor');
}

function drawSink(ctx) {
  ctx.fillStyle = '#8a6844'; roundRect(ctx, 96, 430, 210, 92, 8); ctx.fill();
  ctx.fillStyle = '#dfe9ec'; roundRect(ctx, 104, 392, 194, 52, 16); ctx.fill();
  ctx.strokeStyle = '#9db4bc'; ctx.lineWidth = 4; ctx.stroke();
  blob(ctx, 201, 414, 76, 15, '#7fb6c9');
  ctx.strokeStyle = '#5b7a8c'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(201, 392); ctx.lineTo(201, 340); ctx.quadraticCurveTo(201, 322, 228, 326); ctx.stroke();
  blob(ctx, 232, 332, 7, 10, '#bfe3f2');
  labelPill(ctx, 201, 306, 'deep sink', G.hover === 'sink');
}

function drawKettleHook(ctx) {
  ctx.strokeStyle = '#4c3a28'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(415, 268); ctx.lineTo(415, 316); ctx.stroke();
  if (!G.flags.kettleTaken) drawItemIcon(ctx, 'kettle', 415, 368, 104);
  labelPill(ctx, 415, 252, 'copper kettle', G.hover === 'kettleHook');
}

function drawStove(ctx) {
  ctx.fillStyle = '#33393f';
  roundRect(ctx, 528, 372, 174, 150, 16); ctx.fill();
  ctx.strokeStyle = '#171c20'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#22282e'; ctx.fillRect(548, 330, 134, 46);
  blob(ctx, 615, 452, 44, 40, '#1c2126');
  blob(ctx, 615, 458, 30, 26, '#e06a2e');
  blob(ctx, 615, 464, 17, 15, '#ffb347');
  const flick = Math.sin(G.time * 9) * 3;
  poly(ctx, [[600, 470], [615, 424 + flick], [632, 470]], 'rgba(255,150,60,0.85)');
  ctx.strokeStyle = '#171c20'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(668, 372); ctx.lineTo(668, 268); ctx.stroke();
  labelPill(ctx, 615, 306, 'iron stove', G.hover === 'stove');
}

function drawClothHook(ctx) {
  ctx.strokeStyle = '#4c3a28'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(779, 268); ctx.lineTo(779, 306); ctx.stroke();
  if (!G.flags.clothTaken) drawItemIcon(ctx, 'cloth', 779, 352, 88);
  labelPill(ctx, 779, 252, 'lens cloth', G.hover === 'clothHook');
}

function drawStairsDoor(ctx) {
  ctx.fillStyle = G.flags.stairsOpen ? '#2e4a63' : '#5d4630';
  roundRect(ctx, 1072, 222, 150, 316, 12); ctx.fill();
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 5; ctx.stroke();
  if (G.flags.stairsOpen) {
    ctx.fillStyle = '#9db8cc';
    for (let i = 0; i < 5; i++) ctx.fillRect(1092 + i * 8, 486 - i * 52, 112 - i * 8, 16);
    blob(ctx, 1147, 300, 30, 30, 'rgba(255,233,163,0.8)');
  } else {
    ctx.strokeStyle = '#3f2d1e'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(1096 + i * 34, 240); ctx.lineTo(1096 + i * 34, 520); ctx.stroke(); }
    blob(ctx, 1147, 392, 17, 17, '#e3b341');
    ctx.fillStyle = '#7c5a10'; ctx.fillRect(1142, 392, 10, 24);
  }
  labelPill(ctx, 1147, 204, 'lamp-room stairs', G.hover === 'stairsDoor');
}

// ---------------------------------------------------------------- lamp room

function paintLampRoom(ctx) {
  ctx.fillStyle = grad(ctx, 0, SCENE_TOP, 0, SCENE_BOTTOM, [[0, '#1d2c4a'], [1, '#31456b']]);
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  // Glass panes all round, storm sea beyond.
  ctx.strokeStyle = 'rgba(160,195,220,0.55)'; ctx.lineWidth = 6;
  for (let x = 90; x < VIEW_W; x += 150) { ctx.beginPath(); ctx.moveTo(x, SCENE_TOP); ctx.lineTo(x - 40, 470); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(VIEW_W, 240); ctx.stroke();
  blob(ctx, 150, 128, 34, 34, '#f7e8b0');
  drawShip(ctx, 196, 356, 0.72);
  ctx.fillStyle = '#3a4658'; ctx.fillRect(0, 500, VIEW_W, SCENE_BOTTOM - 500);
  ctx.strokeStyle = 'rgba(16,24,40,0.6)'; ctx.lineWidth = 3;
  for (let x = 60; x < VIEW_W; x += 110) { ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x - 24, SCENE_BOTTOM); ctx.stroke(); }
  if (G.flags.lampLit) {
    poly(ctx, [[640, 290], [60, 150], [60, 400]], 'rgba(255,233,163,0.28)');
    poly(ctx, [[640, 290], [1220, 150], [1220, 400]], 'rgba(255,233,163,0.28)');
  }
  drawTelescope(ctx);
  drawGreatLens(ctx);
  drawOilCanSpot(ctx);
  drawCrank(ctx);
  drawStairsDown(ctx);
}

function drawGreatLens(ctx) {
  const cx = 640, cy = 292;
  ctx.fillStyle = '#26324a';
  roundRect(ctx, cx - 90, 448, 180, 62, 10); ctx.fill();
  const glow = G.flags.lampLit;
  blob(ctx, cx, cy, 178, 168, glow ? 'rgba(255,220,130,0.92)' : 'rgba(150,180,205,0.85)');
  ctx.strokeStyle = '#e3b341'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(cx, cy, 178, 168, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(227,179,65,0.8)';
  for (const r of [128, 82, 40]) { ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.94, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 38);
    ctx.lineTo(cx + Math.cos(a) * 176, cy + Math.sin(a) * 166);
    ctx.stroke();
  }
  blob(ctx, cx, cy, 34, 34, glow ? '#fff6d8' : '#6a7f96');
  if (!G.flags.lensClean) {
    blob(ctx, cx - 90, cy - 60, 62, 34, 'rgba(120,125,115,0.55)');
    blob(ctx, cx + 80, cy + 50, 72, 38, 'rgba(120,125,115,0.5)');
    blob(ctx, cx + 30, cy - 105, 54, 28, 'rgba(140,145,135,0.5)');
  }
  labelPill(ctx, cx, 104, 'great lens', G.hover === 'lens');
}

function drawTelescope(ctx) {
  ctx.save(); ctx.translate(212, 340); ctx.rotate(-0.32);
  ctx.fillStyle = '#8a5a2e'; roundRect(ctx, -110, -17, 220, 34, 15); ctx.fill();
  ctx.fillStyle = '#e3b341'; roundRect(ctx, 74, -20, 40, 40, 8); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#4c3a28'; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(212, 356); ctx.lineTo(168, 500);
  ctx.moveTo(212, 356); ctx.lineTo(258, 500);
  ctx.moveTo(212, 356); ctx.lineTo(212, 500);
  ctx.stroke();
  labelPill(ctx, 212, 222, 'telescope', G.hover === 'telescope');
}

function drawOilCanSpot(ctx) {
  if (!G.flags.oilTaken) drawItemIcon(ctx, 'oil', 368, 492, 96);
  else blob(ctx, 368, 528, 44, 9, 'rgba(20,28,44,0.45)');
  labelPill(ctx, 368, 424, 'oil can', G.hover === 'oilCan');
}

function drawCrank(ctx) {
  ctx.fillStyle = '#26324a';
  roundRect(ctx, 958, 452, 104, 62, 10); ctx.fill();
  blob(ctx, 1010, 452, 40, 14, G.flags.oiled ? '#e79a1e' : '#46586e');
  const a = G.flags.lampLit ? 0.8 : -0.5;
  ctx.strokeStyle = '#e3b341'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(1010, 452, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1010, 452);
  ctx.lineTo(1010 + Math.cos(a) * 52, 452 + Math.sin(a) * 52);
  ctx.stroke();
  blob(ctx, 1010 + Math.cos(a) * 62, 452 + Math.sin(a) * 62, 15, 15, '#8c4a3a');
  labelPill(ctx, 1010, 372, 'brass crank', G.hover === 'crank');
}

function drawStairsDown(ctx) {
  ctx.fillStyle = '#2e4a63';
  roundRect(ctx, 1120, 300, 120, 240, 12); ctx.fill();
  ctx.strokeStyle = '#17233a'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#9db8cc';
  for (let i = 0; i < 4; i++) ctx.fillRect(1136, 486 - i * 44, 88 - i * 10, 14);
  labelPill(ctx, 1180, 282, 'stairs down', G.hover === 'stairsDown');
}

// ---------------------------------------------------------------- people

export function drawWren(ctx) {
  const w = G.wren;
  const bob = w.walking ? Math.abs(Math.sin(G.time * 11)) * 7 : Math.sin(G.time * 2) * 2;
  const swing = w.walking ? Math.sin(G.time * 11) * 20 : 0;
  ctx.save();
  ctx.translate(w.x, w.y - bob);
  ctx.scale(w.facing, 1);
  blob(ctx, 0, bob + 4, 42, 9, 'rgba(10,16,28,0.35)');
  // Legs + boots, swinging while walking.
  ctx.strokeStyle = '#31456b'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -58); ctx.lineTo(-10 + swing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -58); ctx.lineTo(14 - swing, -6); ctx.stroke();
  ctx.fillStyle = '#26324a';
  roundRect(ctx, -24 + swing, -14, 30, 13, 6); ctx.fill();
  roundRect(ctx, 2 - swing, -14, 30, 13, 6); ctx.fill();
  // The yellow raincoat: Wren's silhouette, readable across the room.
  poly(ctx, [[-34, -52], [-26, -138], [0, -152], [28, -138], [36, -52], [14, -44], [-14, -44]], '#f2b705');
  ctx.strokeStyle = '#b97e04'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(2, -148); ctx.lineTo(4, -48); ctx.stroke();
  blob(ctx, 4, -112, 5, 5, '#8a5a00'); blob(ctx, 4, -84, 5, 5, '#8a5a00');
  // Arm, swinging opposite the legs.
  ctx.strokeStyle = '#e0a404'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(22, -128); ctx.quadraticCurveTo(40, -96, 34 - swing * 0.7, -66); ctx.stroke();
  blob(ctx, 34 - swing * 0.7, -62, 9, 9, '#f2c49b');
  // Head, hair, hood rim.
  blob(ctx, 2, -172, 27, 29, '#f2c49b');
  ctx.fillStyle = '#5d3a2a';
  ctx.beginPath(); ctx.arc(-2, -182, 27, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  blob(ctx, -24, -158, 10, 16, '#5d3a2a');
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(0, -170, 32, Math.PI * 0.7, Math.PI * 1.75); ctx.stroke();
  blob(ctx, 15, -172, 3.4, 4.2, INK);
  ctx.strokeStyle = '#a86a4a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(14, -158, 8, 0.15, Math.PI * 0.75); ctx.stroke();
  blob(ctx, 20, -162, 6, 4, 'rgba(232,130,110,0.65)');
  ctx.restore();
  if (G.thought && G.mode === 'play') {
    ctx.font = 'italic 700 22px Georgia, serif';
    const tw = ctx.measureText(G.thought).width + 30;
    const tx = Math.min(Math.max(w.x, tw / 2 + 8), VIEW_W - tw / 2 - 8);
    ctx.fillStyle = 'rgba(253,246,227,0.96)';
    roundRect(ctx, tx - tw / 2, w.y - 268, tw, 40, 20); ctx.fill();
    ctx.strokeStyle = '#b9a678'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(G.thought, tx, w.y - 247);
  }
}

export function drawMabel(ctx, x, y) {
  const sway = Math.sin(G.time * 1.6) * 2;
  ctx.save(); ctx.translate(x, y);
  blob(ctx, 0, 6, 48, 10, 'rgba(40,24,14,0.35)');
  // Long skirt + teal shawl: a triangle silhouette, nothing like Wren.
  poly(ctx, [[-46, 0], [-24, -128], [24, -128], [48, 0]], '#5b4a7a');
  poly(ctx, [[-40, -96], [-20, -176], [22, -176], [42, -96], [16, -84], [-16, -84]], '#1f7a72');
  ctx.strokeStyle = '#155e57'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -172); ctx.lineTo(0, -88); ctx.stroke();
  // Arms folded round an empty cup, waiting for tea.
  ctx.strokeStyle = '#1a6a62'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30, -150); ctx.quadraticCurveTo(-6, -112, 12, -118 + sway); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(32, -150); ctx.quadraticCurveTo(16, -110, 2, -116 + sway); ctx.stroke();
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, -4, -132 + sway, 30, 24, 6); ctx.fill();
  ctx.strokeStyle = '#b9a678'; ctx.lineWidth = 3; ctx.stroke();
  if (G.flags.teaServed) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(8, -138 + sway); ctx.quadraticCurveTo(16, -154 + sway, 8, -168 + sway); ctx.stroke();
  }
  // Head, grey bun, spectacles.
  blob(ctx, 0, -202, 28, 30, '#e8b48f');
  blob(ctx, 0, -236, 15, 13, '#cfd4d8');
  ctx.fillStyle = '#b9c0c6';
  ctx.beginPath(); ctx.arc(0, -212, 28, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.strokeStyle = '#4c3a28'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-11, -202, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(12, -202, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1, -202); ctx.lineTo(2, -202); ctx.stroke();
  blob(ctx, -11, -202, 3, 3.6, INK); blob(ctx, 12, -202, 3, 3.6, INK);
  ctx.strokeStyle = '#a86a4a';
  ctx.beginPath(); ctx.arc(0, -184, 9, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
  labelPill(ctx, x, y - 272, 'Mabel the keeper', G.hover === 'mabel');
}

// ---------------------------------------------------------------- frame UI

function drawHotspotMarks(ctx) {
  for (const h of hotspotsHere(G.scene)) {
    const hot = G.hover === h.id;
    if (hot) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
      roundRect(ctx, h.x, h.y, h.w, h.h, 18); ctx.stroke();
      ctx.fillStyle = 'rgba(255,209,102,0.14)';
      roundRect(ctx, h.x, h.y, h.w, h.h, 18); ctx.fill();
    }
    // A gentle sparkle says "this answers" even before the mouse arrives.
    sparkle(ctx, h.x + h.w - 14, h.y + 16, 11, h.x * 0.01);
  }
  if (G.scene === 'garden') labelPill(ctx, 235, 132, 'approaching ship', G.hover === 'ship');
}

function drawGoalBar(ctx) {
  ctx.fillStyle = '#101827'; ctx.fillRect(0, 0, VIEW_W, SCENE_TOP);
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 24px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('The Last Lighthouse Tea', 22, 28);
  ctx.fillStyle = PAPER; ctx.font = '600 21px Georgia, serif';
  ctx.fillText(fitText(ctx, 'Goal: ' + G.goal, 700), 340, 28);
  ctx.textAlign = 'right'; ctx.font = '700 20px Georgia, serif'; ctx.fillStyle = '#9db8cc';
  ctx.fillText('[H] help  [R] restart', VIEW_W - 20, 28);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

export function choiceRects() {
  if (!G.dialogue || !G.dialogue.choices) return [];
  return G.dialogue.choices.map((c, i) => ({ x: 640 + i * 308, y: DIALOGUE_TOP + 52, w: 296, h: 34, choice: c }));
}

function drawDialogue(ctx) {
  ctx.fillStyle = '#1a2740'; ctx.fillRect(0, DIALOGUE_TOP, VIEW_W, INVENTORY_TOP - DIALOGUE_TOP);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(0, DIALOGUE_TOP, VIEW_W, 4);
  const d = G.dialogue;
  ctx.textBaseline = 'alphabetic';
  if (!d) {
    ctx.fillStyle = '#9db8cc'; ctx.font = 'italic 24px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('Click the ground to walk. Click a labelled thing to use it. Click an item, then a thing, to use the item there.', 28, DIALOGUE_TOP + 56);
    return;
  }
  // Speaker portrait chip.
  const isMabel = d.speaker === 'Mabel';
  blob(ctx, 52, DIALOGUE_TOP + 45, 30, 30, isMabel ? '#1f7a72' : '#f2b705');
  blob(ctx, 52, DIALOGUE_TOP + 38, 16, 17, isMabel ? '#e8b48f' : '#f2c49b');
  if (isMabel) blob(ctx, 52, DIALOGUE_TOP + 18, 9, 8, '#cfd4d8');
  else { ctx.fillStyle = '#5d3a2a'; ctx.beginPath(); ctx.arc(52, DIALOGUE_TOP + 32, 16, Math.PI, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ffd166'; ctx.font = '700 23px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(d.speaker, 96, DIALOGUE_TOP + 28);
  // With choices on the right, the spoken line gets the left half and two
  // smaller lines; without them it runs the full width of the box.
  ctx.fillStyle = PAPER;
  ctx.font = d.choices ? '23px Georgia, serif' : '25px Georgia, serif';
  const lines = wrapText(ctx, d.text, d.choices ? 525 : 1150);
  lines.slice(0, 2).forEach((line, i) =>
    ctx.fillText(line, 96, DIALOGUE_TOP + 54 + i * 26));
  for (const r of choiceRects()) {
    const hot = G.mouse.x >= r.x && G.mouse.x <= r.x + r.w && G.mouse.y >= r.y && G.mouse.y <= r.y + r.h;
    ctx.fillStyle = hot ? '#ffd166' : '#fdf6e3';
    roundRect(ctx, r.x, r.y, r.w, r.h, 17); ctx.fill();
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '700 18px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(fitText(ctx, r.choice.label, r.w - 20), r.x + r.w / 2, r.y + 23);
  }
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 4 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1);
  return t + '…';
}

function drawInventory(ctx) {
  ctx.fillStyle = '#101827'; ctx.fillRect(0, INVENTORY_TOP, VIEW_W, VIEW_H - INVENTORY_TOP);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(0, INVENTORY_TOP, VIEW_W, 4);
  ctx.fillStyle = PAPER; ctx.font = '700 23px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 24, INVENTORY_TOP + 34);
  ctx.fillStyle = '#9db8cc'; ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(G.selected ? 'using: ' + ITEMS[G.selected].name : 'click to hold', 24, INVENTORY_TOP + 66);
  for (let i = 0; i < 8; i++) {
    const r = slotRect(i);
    const item = G.inventory[i];
    ctx.fillStyle = item ? '#fdf6e3' : 'rgba(253,246,227,0.10)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.strokeStyle = G.selected === item && item ? '#ffd166' : 'rgba(253,246,227,0.4)';
    ctx.lineWidth = G.selected === item && item ? 5 : 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + r.h / 2 - 4, 56);
      const short = { mint: 'mint', jar: 'jam jar', honey: 'honey', kettle: 'kettle',
        fullKettle: 'water', tea: 'storm tea', brassKey: 'brass key', cloth: 'cloth', oil: 'oil can' }[item];
      ctx.fillStyle = INK; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(short || ITEMS[item].name, r.x + r.w / 2, r.y + r.h - 9);
    }
  }
  // Right-hand verb readout: the cursor always says what answers back.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd166'; ctx.font = '700 24px Georgia, serif';
  ctx.fillText(cursorLine(), VIEW_W - 24, INVENTORY_TOP + 40);
  ctx.fillStyle = '#9db8cc'; ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('right-click an item to examine it', VIEW_W - 24, INVENTORY_TOP + 70);
}

export function cursorLine() {
  if (G.mode === 'title') return 'Click START to play';
  if (G.hoverItem) return (G.selected && G.selected !== G.hoverItem ? 'Use ' + ITEMS[G.selected].name + ' with ' : 'Hold ') + ITEMS[G.hoverItem].name;
  if (G.hover) {
    const h = hotspotsHere(G.scene).find((x) => x.id === G.hover);
    if (h) return G.selected ? 'Use ' + ITEMS[G.selected].name + ' on ' + h.label : h.verb + ' ' + h.label;
  }
  if (G.selected) return 'Use ' + ITEMS[G.selected].name + ' on…';
  return 'Walk here';
}

function drawCursorLine(ctx) {
  if (G.mode !== 'play' || (!G.hover && !G.hoverItem)) return;
  const text = cursorLine();
  ctx.font = '700 22px Georgia, serif';
  const w = ctx.measureText(text).width + 28;
  const x = Math.min(Math.max(G.mouse.x, w / 2 + 6), VIEW_W - w / 2 - 6);
  const y = Math.max(G.mouse.y - 34, SCENE_TOP + 26);
  ctx.fillStyle = '#ffd166';
  roundRect(ctx, x - w / 2, y - 19, w, 38, 19); ctx.fill();
  ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#3a2a00'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

// ---------------------------------------------------------------- overlays

export const START_BUTTON = { x: 490, y: 560, w: 300, h: 72 };
export const AGAIN_BUTTON = { x: 490, y: 524, w: 300, h: 64 };

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(10,16,28,0.55)';
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAPER; ctx.font = '700 76px Georgia, serif';
  ctx.fillText('The Last Lighthouse Tea', VIEW_W / 2, 210);
  ctx.fillStyle = '#ffd166'; ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('The lamp is dark. A ship is coming. Mabel needs tea.', VIEW_W / 2, 262);
  ctx.fillStyle = PAPER; ctx.font = '25px Georgia, serif';
  ctx.fillText('A point-and-click story in three rooms: pick mint, calm bees, brew storm tea,', VIEW_W / 2, 322);
  ctx.fillText('trade it for the brass key, then clean, oil and light the great lens.', VIEW_W / 2, 358);
  const b = START_BUTTON;
  const hot = G.mouse.x >= b.x && G.mouse.x <= b.x + b.w && G.mouse.y >= b.y && G.mouse.y <= b.y + b.h;
  ctx.fillStyle = hot ? '#ffe08a' : '#ffd166';
  roundRect(ctx, b.x, b.y, b.w, b.h, 36); ctx.fill();
  ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#3a2a00'; ctx.font = '700 34px Georgia, serif'; ctx.textBaseline = 'middle';
  ctx.fillText('▶  START', VIEW_W / 2, b.y + b.h / 2 + 2);
  ctx.fillStyle = '#cfe0ee'; ctx.font = '21px Georgia, serif';
  ctx.fillText('Mouse: walk, use, talk  ·  H: help  ·  R: restart', VIEW_W / 2, 676);
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10,16,28,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, 290, 150, 700, 470, 24); ctx.fill();
  ctx.fillStyle = INK; ctx.textAlign = 'left';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('How to play', 340, 218);
  ctx.font = '26px Georgia, serif';
  const lines = [
    '• Click the ground: Wren walks there.',
    '• Click a labelled thing: Wren walks over and uses it.',
    '• Click an inventory item to hold it, then click a',
    '   thing — or another item — to use it there.',
    '• Right-click an item to examine it.',
    '• Talk to Mabel. She remembers how you spoke to her,',
    '   and whether the bees stung you.',
    '• The chain: mint → calm bees → honey → kettle →',
    '   sink → stove → tea → brass key → lens, oil, crank.',
    '',
    'Press H or click anywhere to return. R restarts.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 340, 272 + i * 34));
}

function drawEnding(ctx) {
  ctx.fillStyle = 'rgba(10,16,28,0.45)';
  ctx.fillRect(0, SCENE_TOP, VIEW_W, 300);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a3'; ctx.font = '700 72px Georgia, serif';
  ctx.fillText('The lamp is lit.', VIEW_W / 2, 196);
  ctx.fillStyle = PAPER; ctx.font = 'italic 29px Georgia, serif';
  ctx.fillText(G.endingLine, VIEW_W / 2, 248);
  ctx.font = '25px Georgia, serif';
  ctx.fillText('The ship turns for harbour, lantern answering lantern. You did it in ' + G.moves + ' moves.', VIEW_W / 2, 296);
  const b = AGAIN_BUTTON;
  const hot = G.mouse.x >= b.x && G.mouse.x <= b.x + b.w && G.mouse.y >= b.y && G.mouse.y <= b.y + b.h;
  // The button sits over the dialogue/inventory seam; draw it last, on top.
  ctx.fillStyle = hot ? '#ffe08a' : '#ffd166';
  roundRect(ctx, b.x, b.y, b.w, b.h, 32); ctx.fill();
  ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#3a2a00'; ctx.font = '700 30px Georgia, serif'; ctx.textBaseline = 'middle';
  ctx.fillText('↻  PLAY AGAIN', VIEW_W / 2, b.y + b.h / 2 + 2);
}
