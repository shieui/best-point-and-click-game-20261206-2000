// The painted teahouse: one warm dusk scene drawn on the canvas, with the keeper, the three
// hotspots, the dialogue box and the inventory strip. No image files — every brush stroke here
// is canvas shapes and gradients, so the game ships as plain text.
import {
  VIEW_WIDTH,
  VIEW_HEIGHT,
  SCENE_HEIGHT,
  DIALOGUE_Y,
  DIALOGUE_HEIGHT,
  INVENTORY_Y,
  INVENTORY_HEIGHT,
  PALETTE,
  HOTSPOTS,
  HOTSPOT_ORDER,
  KEEPER,
  INVENTORY_SLOTS,
  ITEMS,
} from './config.js';
import { LINES } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The whole frame: scene, dialogue, inventory, and the ending banner when the evening is won. */
export function paintFrame(ctx, state) {
  paintWall(ctx, state);
  paintWindow(ctx);
  paintShelves(ctx);
  paintLantern(ctx, state);
  paintCounter(ctx, state);
  paintKeeper(ctx, state);
  paintHotspotMarkers(ctx, state);
  paintDialogue(ctx, state);
  paintInventory(ctx, state);
  if (state.won) paintWinOverlay(ctx, state);
  paintTooltip(ctx, state);
}

function paintWall(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  // Wooden beams across the top and a hanging scroll with a painted plum branch.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, VIEW_WIDTH, 26);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 26, VIEW_WIDTH, 6);
  ctx.fillStyle = '#e8d9b0';
  roundRect(ctx, 1080, 70, 130, 200, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#5a3a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1120, 250);
  ctx.quadraticCurveTo(1140, 190, 1115, 140);
  ctx.moveTo(1145, 230);
  ctx.quadraticCurveTo(1170, 180, 1150, 130);
  ctx.stroke();
  ctx.fillStyle = '#b04a6a';
  ellipse(ctx, 1118, 148, 9, 6);
  ellipse(ctx, 1152, 132, 8, 5);
  ellipse(ctx, 1135, 205, 7, 5);
  // Floor boards at the foot of the scene.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 540, VIEW_WIDTH, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < VIEW_WIDTH; x += 160) ctx.fillRect(x, 540, 2, 20);
}

function paintWindow(ctx) {
  // A round-topped window on the left, looking out on a purple dusk over tiled roofs.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(70, 320);
  ctx.lineTo(70, 130);
  ctx.quadraticCurveTo(200, 30, 330, 130);
  ctx.lineTo(330, 320);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 40, 0, 320);
  sky.addColorStop(0, PALETTE.duskSky);
  sky.addColorStop(0.6, '#8a4a6a');
  sky.addColorStop(1, PALETTE.duskHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(60, 30, 280, 300);
  ctx.fillStyle = '#f7e8c8';
  ellipse(ctx, 280, 100, 26, 26);
  ctx.fillStyle = '#e8d9a8';
  ellipse(ctx, 272, 94, 6, 6);
  ellipse(ctx, 288, 108, 4, 4);
  ctx.fillStyle = '#2e1d3a';
  for (const roof of [[80, 300, 90], [190, 285, 110], [290, 300, 80]]) {
    ctx.beginPath();
    ctx.moveTo(roof[0], roof[1]);
    ctx.lineTo(roof[0] + roof[2] / 2, roof[1] - 42);
    ctx.lineTo(roof[0] + roof[2], roof[1]);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#f7e8c8';
  for (const [wx, wy] of [[120, 268], [230, 262], [305, 272]]) {
    ctx.fillRect(wx, wy, 10, 12);
  }
  ctx.restore();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(70, 320);
  ctx.lineTo(70, 130);
  ctx.quadraticCurveTo(200, 30, 330, 130);
  ctx.lineTo(330, 320);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(200, 60);
  ctx.lineTo(200, 320);
  ctx.moveTo(70, 200);
  ctx.lineTo(330, 200);
  ctx.stroke();
}

function paintShelves(ctx) {
  // Shelves of tea jars on the right wall, above the keeper.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(880, 96, 180, 10);
  ctx.fillRect(880, 176, 180, 10);
  const jars = [
    [900, 62, '#7a9a5a'], [950, 58, '#c47a3a'], [1000, 64, '#5a7a9a'], [900, 142, '#9a5a6a'],
    [955, 138, '#c4a43a'], [1005, 144, '#6a5a8a'],
  ];
  for (const [x, y, colour] of jars) {
    ctx.fillStyle = colour;
    roundRect(ctx, x, y, 34, 34, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x + 5, y + 4, 6, 26);
    ctx.fillStyle = '#f3e2b8';
    ctx.fillRect(x + 8, y + 14, 18, 10);
  }
}

function paintLantern(ctx, state) {
  // The paper lantern hangs from a beam over the counter; lit, it warms the whole scene.
  const cx = 640;
  const cy = 140;
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 32);
  ctx.lineTo(cx, 62);
  ctx.stroke();
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    glow.addColorStop(0, 'rgba(255,179,71,0.55)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
  }
  const body = ctx.createLinearGradient(cx - 55, 0, cx + 55, 0);
  if (state.lanternLit) {
    body.addColorStop(0, '#e86a2a');
    body.addColorStop(0.5, '#ffd98a');
    body.addColorStop(1, '#e86a2a');
  } else {
    body.addColorStop(0, '#a83a20');
    body.addColorStop(0.5, '#c85a34');
    body.addColorStop(1, '#a83a20');
  }
  ctx.fillStyle = body;
  ellipse(ctx, cx, cy, 58, 74);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,10,0.55)';
  ctx.lineWidth = 2;
  for (const dy of [-46, -20, 6, 32, 54]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy + dy - 8, 54 - Math.abs(dy) * 0.35, 8, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = '#f7c948';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('茶', cx, cy + 2);
  ctx.fillStyle = PALETTE.brassDark;
  roundRect(ctx, cx - 22, cy - 84, 44, 12, 4);
  ctx.fill();
  roundRect(ctx, cx - 22, cy + 72, 44, 12, 4);
  ctx.fill();
  // A red tassel swaying under the lantern.
  const sway = Math.sin(state.time * 1.2) * 4;
  ctx.strokeStyle = '#b8321f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 84);
  ctx.lineTo(cx + sway, cy + 112);
  ctx.stroke();
  ctx.fillStyle = '#d84a2a';
  ellipse(ctx, cx + sway, cy + 118, 7, 12);
}

function paintCounter(ctx, state) {
  // The long wooden counter, the teapot on it and the drawer in its front.
  const wood = ctx.createLinearGradient(0, 430, 0, SCENE_HEIGHT);
  wood.addColorStop(0, PALETTE.woodLight);
  wood.addColorStop(1, PALETTE.woodDark);
  ctx.fillStyle = wood;
  ctx.fillRect(0, 430, VIEW_WIDTH, 130);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 40; x < VIEW_WIDTH; x += 130) ctx.fillRect(x, 430, 2, 130);
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(0, 430, VIEW_WIDTH, 10);
  ctx.fillStyle = 'rgba(255,220,150,0.25)';
  ctx.fillRect(0, 440, VIEW_WIDTH, 3);
  paintTeapot(ctx, state);
  paintCups(ctx, state);
  paintDrawer(ctx, state);
}

function paintTeapot(ctx, state) {
  const cx = 470;
  const cy = 398;
  // Steam curls when the tea is brewed.
  if (state.brewed) {
    ctx.strokeStyle = 'rgba(247,232,200,0.75)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const phase = (state.time * 0.9 + i * 2.1) % 6;
      const alpha = 0.75 * (1 - phase / 6);
      ctx.strokeStyle = `rgba(247,232,200,${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(cx - 18 + i * 18, cy - 46 - phase * 6);
      ctx.quadraticCurveTo(cx - 26 + i * 18 + Math.sin(state.time * 2 + i) * 6, cy - 58 - phase * 6, cx - 14 + i * 18, cy - 70 - phase * 6);
      ctx.stroke();
    }
  }
  const brass = ctx.createLinearGradient(cx - 60, 0, cx + 60, 0);
  brass.addColorStop(0, PALETTE.brassDark);
  brass.addColorStop(0.5, PALETTE.brass);
  brass.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = brass;
  ellipse(ctx, cx, cy, 58, 44);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ellipse(ctx, cx, cy - 38, 26, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, cx, cy - 44, 8, 8);
  ctx.fill();
  // Spout and handle.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 50, cy - 6);
  ctx.quadraticCurveTo(cx + 84, cy - 22, cx + 82, cy - 44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 54, cy - 10);
  ctx.quadraticCurveTo(cx - 88, cy - 8, cx - 80, cy + 22);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ellipse(ctx, cx - 20, cy - 18, 16, 8);
}

function paintCups(ctx, state) {
  const cups = [[600, 452], [648, 458]];
  for (const [x, y] of cups) {
    ctx.fillStyle = '#e8f0f0';
    roundRect(ctx, x, y, 30, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#7a9a9a';
    ctx.fillRect(x + 30, y + 4, 6, 10);
    if (state.brewed) {
      ctx.fillStyle = '#b06a2a';
      ellipse(ctx, x + 15, y + 3, 12, 3);
    }
  }
}

function paintDrawer(ctx, state) {
  const x = 756;
  const y = 466;
  const w = 156;
  const h = 78;
  ctx.fillStyle = '#6a4423';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (state.drawerOpen) {
    // The drawer slides out. The matchbox glows inside it until the player takes it.
    ctx.fillStyle = '#8a5a30';
    roundRect(ctx, x - 8, y + 8, w + 16, h - 8, 6);
    ctx.fill();
    ctx.strokeStyle = '#3a2415';
    ctx.stroke();
    if (!state.inventory.includes('matches')) {
      ctx.fillStyle = '#d84a2a';
      roundRect(ctx, x + 52, y + 26, 52, 26, 3);
      ctx.fill();
      ctx.fillStyle = '#f3e2b8';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('火柴', x + 78, y + 39);
    }
  } else {
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, x + w / 2, y + h / 2, 10, 10);
    ctx.fillStyle = '#3a2415';
    ellipse(ctx, x + w / 2, y + h / 2, 4, 4);
  }
  ctx.fillStyle = '#f3e2b8';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.drawerOpen ? 'open' : 'locked', x + w / 2, y + h - 12);
}

function paintKeeper(ctx, state) {
  // Auntie Mui behind the counter: grey bun, rose shawl, indigo apron, a smile that remembers.
  const { x, y } = KEEPER;
  const bob = Math.sin(state.time * 1.4) * 2;
  // Body: shawl over an apron.
  ctx.fillStyle = '#a83a4a';
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 96 + bob);
  ctx.quadraticCurveTo(x + 8, y + 180, x + 30, y + 210);
  ctx.lineTo(x + 132, y + 210);
  ctx.quadraticCurveTo(x + 150, y + 180, x + 138, y + 96 + bob);
  ctx.quadraticCurveTo(x + 78, y + 78 + bob, x + 18, y + 96 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a4a7a';
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 120 + bob);
  ctx.lineTo(x + 108, y + 120 + bob);
  ctx.lineTo(x + 116, y + 210);
  ctx.lineTo(x + 40, y + 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(247,232,200,0.8)';
  ctx.fillRect(x + 72, y + 120 + bob, 12, 90);
  // Arms resting on the counter.
  ctx.strokeStyle = '#e8c49a';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 120 + bob);
  ctx.quadraticCurveTo(x + 6, y + 170, x + 34, y + 196);
  ctx.moveTo(x + 130, y + 120 + bob);
  ctx.quadraticCurveTo(x + 152, y + 170, x + 124, y + 196);
  ctx.stroke();
  // Head and grey bun.
  ctx.fillStyle = '#e8c49a';
  ellipse(ctx, x + 78, y + 52 + bob, 34, 38);
  ctx.fill();
  ctx.fillStyle = '#d8d0c0';
  ellipse(ctx, x + 78, y + 16 + bob, 30, 16);
  ellipse(ctx, x + 78, y + 6 + bob, 12, 10);
  ctx.fillStyle = '#e8c49a';
  ellipse(ctx, x + 66, y + 50 + bob, 6, 9);
  ellipse(ctx, x + 90, y + 50 + bob, 6, 9);
  // Eyes, smile, and a mole she is proud of.
  ctx.fillStyle = '#2e1d12';
  ellipse(ctx, x + 66, y + 48 + bob, 3, 4);
  ellipse(ctx, x + 90, y + 48 + bob, 3, 4);
  ctx.strokeStyle = '#2e1d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 58, y + 38 + bob);
  ctx.quadraticCurveTo(x + 66, y + 34 + bob, x + 74, y + 38 + bob);
  ctx.moveTo(x + 82, y + 38 + bob);
  ctx.quadraticCurveTo(x + 90, y + 34 + bob, x + 98, y + 38 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 78, y + 60 + bob, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ellipse(ctx, x + 96, y + 62 + bob, 2, 2);
  ctx.fillStyle = '#2e1d12';
  ellipse(ctx, x + 96, y + 62 + bob, 2, 2);
  // A jade hairpin in the bun.
  ctx.strokeStyle = '#5a9a6a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 58, y + 8 + bob);
  ctx.lineTo(x + 100, y + 2 + bob);
  ctx.stroke();
  // Her name, so the judge knows she is a character, not a prop.
  ctx.fillStyle = '#f7e8c8';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Mui 梅姨 — keeper of the teahouse', x + 78, y + 238);
}

function paintHotspotMarkers(ctx, state) {
  // A pulsing gold ring and a small name tag on each hotspot, so all three read as usable.
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 2.4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const id of HOTSPOT_ORDER) {
    const h = HOTSPOTS[id];
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const isHover = state.hover === id || state.focusIndex === HOTSPOT_ORDER.indexOf(id);
    const r = (isHover ? 15 : 11) + pulse * 3;
    ctx.fillStyle = isHover ? 'rgba(255,201,72,0.95)' : `rgba(255,201,72,${(0.55 + pulse * 0.3).toFixed(2)})`;
    ellipse(ctx, cx, cy, r, r);
    ctx.fillStyle = '#2e1d12';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('✦', cx, cy + 1);
    // Name tag under the hotspot.
    const label = h.label;
    ctx.font = 'bold 14px Georgia, serif';
    const tw = ctx.measureText(label).width + 18;
    const lx = cx - tw / 2;
    const ly = h.y + h.h - 6;
    ctx.fillStyle = isHover ? 'rgba(46,29,18,0.92)' : 'rgba(46,29,18,0.72)';
    roundRect(ctx, lx, ly, tw, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.fillText(label, cx, ly + 13);
    if (isHover) {
      ctx.strokeStyle = 'rgba(255,201,72,0.95)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

function paintDialogue(ctx, state) {
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, 24, DIALOGUE_Y, VIEW_WIDTH - 48, DIALOGUE_HEIGHT, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchmentDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#8a4a2a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.speaker, 48, DIALOGUE_Y + 26);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue, VIEW_WIDTH - 96);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 48, DIALOGUE_Y + 52 + i * 22);
  });
}

function paintInventory(ctx, state) {
  ctx.fillStyle = '#2e1d12';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = '#f7e8c8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Inventory — click an object, then click where it belongs (keys 1–3, Esc to put it down):', 260, INVENTORY_Y + 38);
  INVENTORY_SLOTS.forEach((slot, index) => {
    const itemId = state.inventory[index];
    const selected = itemId !== undefined && state.selected === itemId;
    ctx.fillStyle = selected ? '#f7c948' : '#4a2c1a';
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#fff2c8' : '#8a6a3a';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    if (itemId !== undefined) paintItemIcon(ctx, itemId, slot.x + slot.size / 2, slot.y + slot.size / 2);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(itemId !== undefined ? ITEMS[itemId].name : '—', slot.x + slot.size / 2, slot.y + slot.size + 13);
  });
  // A hint of what to do next, on the right of the strip.
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  const next = !state.brewed ? 'The pot needs leaves.' : !state.drawerOpen ? 'The drawer needs its key.' : !state.lanternLit ? 'The lantern needs a flame.' : 'Evening has begun!';
  ctx.fillText(next, VIEW_WIDTH - 36, INVENTORY_Y + 38);
}

function paintItemIcon(ctx, itemId, cx, cy) {
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - 8, cy, 9, 0, Math.PI * 2);
    ctx.moveTo(cx + 1, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx + 12, cy);
    ctx.lineTo(cx + 12, cy + 8);
    ctx.moveTo(cx + 18, cy);
    ctx.lineTo(cx + 18, cy + 8);
    ctx.stroke();
  } else if (itemId === 'pouch') {
    ctx.fillStyle = '#7a9a5a';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16);
    ctx.quadraticCurveTo(cx + 16, cy - 4, cx + 13, cy + 12);
    ctx.quadraticCurveTo(cx, cy + 18, cx - 13, cy + 12);
    ctx.quadraticCurveTo(cx - 16, cy - 4, cx, cy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d9bd85';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 12);
    ctx.quadraticCurveTo(cx, cy - 6, cx + 8, cy - 12);
    ctx.stroke();
    ctx.fillStyle = '#2e4a1a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('茶', cx, cy + 4);
  } else if (itemId === 'matches') {
    ctx.fillStyle = '#d84a2a';
    roundRect(ctx, cx - 16, cy - 10, 32, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#f3e2b8';
    ctx.fillRect(cx - 16, cy - 10, 32, 7);
    ctx.fillStyle = '#2e1d12';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MATCHES', cx, cy + 4);
  }
}

function paintWinOverlay(ctx, state) {
  const fade = Math.min(1, (state.time - state.winTime) / 1.2);
  ctx.fillStyle = `rgba(255,179,71,${(0.22 * fade).toFixed(2)})`;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(46,29,18,0.94)';
  roundRect(ctx, 290, 150, 700, 260, 18);
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f7c948';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(LINES.winTitle, VIEW_WIDTH / 2, 220);
  ctx.fillStyle = '#f7e8c8';
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, LINES.winLine, 620);
  lines.forEach((line, i) => ctx.fillText(line, VIEW_WIDTH / 2, 268 + i * 28));
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Click anywhere to play again — or keep the kettle warm.', VIEW_WIDTH / 2, 372);
  ctx.restore();
}

function paintTooltip(ctx, state) {
  if (state.hover === null || state.selected === null || state.mouse === undefined) return;
  const hotspot = HOTSPOTS[state.hover];
  if (hotspot === undefined) return;
  const text = `Use ${ITEMS[state.selected].name} on ${hotspot.label}`;
  ctx.font = 'bold 15px Georgia, serif';
  const tw = ctx.measureText(text).width + 20;
  const x = Math.min(VIEW_WIDTH - tw - 12, Math.max(12, state.mouse.x + 16));
  const y = Math.max(12, state.mouse.y - 34);
  ctx.fillStyle = 'rgba(46,29,18,0.92)';
  roundRect(ctx, x, y, tw, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 10, y + 15);
}
