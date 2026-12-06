// inventory.js — the objects Wren can carry, and how each is drawn.
// Icons are painted with canvas shapes; there are no image assets at all.

export const ITEMS = {
  mint:     { name: 'mint bundle',    hint: 'Sharp, green, calming. Bees hate the smoke of it; keepers love the tea.' },
  jar:      { name: 'empty jam jar',  hint: 'Clean, dry, and exactly honey-sized.' },
  honey:    { name: 'jar of honey',   hint: 'Amber and slow. Mabel calls this liquid courage.' },
  kettle:   { name: 'copper kettle',  hint: 'Empty. It wants water first, then everything else.' },
  fullKettle:{ name: 'kettle of water', hint: 'Full of cold well water. Mint and honey could go in.' },
  tea:      { name: 'storm tea',      hint: 'Mint, honey, and steam. Brewed for a keeper with cold hands.' },
  brassKey: { name: 'brass key',      hint: 'Heavy, warm from Mabel\u2019s pocket. It fits the lamp-room stairs.' },
  cloth:    { name: 'lens cloth',     hint: 'Soft as a moth. For glass that must shine.' },
  oil:      { name: 'oil can',        hint: 'Lamp oil, smelling of pennies and patience.' },
};

export function itemName(id) { return ITEMS[id] ? ITEMS[id].name : id; }

// Slot geometry for the strip along the bottom of the screen.
export const SLOT = { x0: 196, y: 716, size: 72, gap: 14 };

export function slotRect(index) {
  return { x: SLOT.x0 + index * (SLOT.size + SLOT.gap), y: SLOT.y, w: SLOT.size, h: SLOT.size };
}

export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = Math.max(2, s * 0.055);
  ctx.lineJoin = 'round';
  if (id === 'mint') {
    ctx.strokeStyle = '#2e7d4f';
    ctx.beginPath(); ctx.moveTo(0, s * 0.42); ctx.quadraticCurveTo(s * 0.05, 0, 0, -s * 0.4); ctx.stroke();
    for (const [dx, dy, r] of [[-0.24, -0.18, -0.7], [0.24, -0.3, 0.7], [-0.2, 0.08, -0.9], [0.2, -0.02, 0.9]]) {
      ctx.save(); ctx.translate(dx * s, dy * s); ctx.rotate(r);
      ctx.fillStyle = '#43b06c';
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.24, s * 0.11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (id === 'jar' || id === 'honey') {
    ctx.fillStyle = id === 'honey' ? '#e79a1e' : 'rgba(190,225,235,0.55)';
    ctx.strokeStyle = '#d9eef5';
    roundRect(ctx, -s * 0.26, -s * 0.3, s * 0.52, s * 0.68, s * 0.1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b8433a';
    roundRect(ctx, -s * 0.3, -s * 0.44, s * 0.6, s * 0.16, s * 0.05); ctx.fill();
    if (id === 'honey') {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.2, s * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === 'kettle' || id === 'fullKettle' || id === 'tea') {
    ctx.fillStyle = id === 'tea' ? '#c96f2e' : '#b87333';
    ctx.strokeStyle = '#7c4a1e';
    ctx.beginPath();
    ctx.moveTo(-s * 0.34, s * 0.36);
    ctx.quadraticCurveTo(-s * 0.4, -s * 0.12, -s * 0.14, -s * 0.24);
    ctx.lineTo(s * 0.18, -s * 0.24);
    ctx.quadraticCurveTo(s * 0.4, -s * 0.1, s * 0.34, s * 0.36);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.08); ctx.lineTo(s * 0.52, -s * 0.34); ctx.lineTo(s * 0.4, s * 0.02); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -s * 0.26, s * 0.26, Math.PI, 0); ctx.stroke();
    if (id !== 'kettle') {
      ctx.strokeStyle = id === 'tea' ? '#ffe3b3' : '#bfe3f2';
      for (const dx of [-0.14, 0.08]) {
        ctx.beginPath();
        ctx.moveTo(dx * s, -s * 0.42);
        ctx.quadraticCurveTo((dx + 0.1) * s, -s * 0.56, dx * s, -s * 0.68);
        ctx.stroke();
      }
    }
  } else if (id === 'brassKey') {
    ctx.strokeStyle = '#e3b341';
    ctx.fillStyle = '#e3b341';
    ctx.beginPath(); ctx.arc(-s * 0.24, -s * 0.2, s * 0.17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.08); ctx.lineTo(s * 0.34, s * 0.38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.2, s * 0.24); ctx.lineTo(s * 0.38, s * 0.16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.34); ctx.lineTo(s * 0.48, s * 0.26); ctx.stroke();
  } else if (id === 'cloth') {
    ctx.fillStyle = '#f3ead8';
    ctx.strokeStyle = '#c9b896';
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, -s * 0.28);
    ctx.quadraticCurveTo(0, -s * 0.44, s * 0.36, -s * 0.24);
    ctx.quadraticCurveTo(s * 0.28, s * 0.2, s * 0.38, s * 0.38);
    ctx.quadraticCurveTo(0, s * 0.24, -s * 0.36, s * 0.4);
    ctx.quadraticCurveTo(-s * 0.26, 0, -s * 0.36, -s * 0.28);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d8c9a8';
    ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.2); ctx.quadraticCurveTo(0, s * 0.05, s * 0.18, s * 0.28); ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#5b7a8c';
    ctx.strokeStyle = '#33505f';
    roundRect(ctx, -s * 0.3, -s * 0.05, s * 0.6, s * 0.44, s * 0.08); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.05); ctx.lineTo(s * 0.42, -s * 0.46); ctx.lineTo(s * 0.5, -s * 0.38); ctx.lineTo(s * 0.24, -s * 0.02); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(0, s * 0.17, s * 0.11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
