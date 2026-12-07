// The game's state and its puzzle rules: what the player has solved, what they carry, what Mui
// is saying, and which hotspot or inventory slot the pointer is over right now.
import { LINES, examineLine, useLine } from './dialogue.js';
import { HOTSPOTS } from './config.js';

/** A fresh evening: cold pot, locked drawer, dark lantern, two objects in the pocket. */
export function createState() {
  return {
    brewed: false,
    drawerOpen: false,
    lanternLit: false,
    won: false,
    selected: null,
    inventory: ['key', 'pouch'],
    speaker: 'Mui 梅姨',
    dialogue: LINES.welcome,
    hover: null,
    focusIndex: -1,
    time: 0,
    winTime: 0,
  };
}

/** Which hotspot, if any, holds the point (in canvas coordinates). */
export function hotspotAt(x, y) {
  for (const id of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[id];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

/**
 * Use the selected inventory item on a hotspot. Returns true when the pair solved something:
 * leaves into the pot, the key into the drawer, the matches onto the lantern.
 */
export function useItemOn(state, itemId, hotspotId) {
  const line = useLine(itemId, hotspotId, state);
  if (line === null) {
    state.dialogue = LINES.wrongUse;
    return false;
  }
  state.dialogue = line;
  if (itemId === 'pouch' && hotspotId === 'teapot') {
    state.brewed = true;
    state.inventory = state.inventory.filter((item) => item !== 'pouch');
  }
  if (itemId === 'key' && hotspotId === 'drawer') {
    state.drawerOpen = true;
    state.inventory = state.inventory.filter((item) => item !== 'key');
    if (!state.inventory.includes('matches')) state.inventory.push('matches');
  }
  if (itemId === 'matches' && hotspotId === 'lantern') {
    state.lanternLit = true;
    state.won = true;
    state.winTime = state.time;
  }
  state.selected = null;
  return true;
}

/** Look at a hotspot: Mui answers, remembering what the player has already done. */
export function examine(state, hotspotId) {
  state.dialogue = examineLine(hotspotId, state);
}

/** Pick up (select) an inventory item, or put it back down when it is already selected. */
export function toggleSelect(state, itemId) {
  state.selected = state.selected === itemId ? null : itemId;
}
