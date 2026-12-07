// The teahouse's fixed geometry and palette: every painter and input handler reads the same
// numbers, so a hotspot's painted shape and its clickable shape always agree.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// The scene fills the top of the frame; the dialogue box and the inventory strip live below it.
export const SCENE_HEIGHT = 560;
export const DIALOGUE_Y = 566;
export const DIALOGUE_HEIGHT = 74;
export const INVENTORY_Y = 646;
export const INVENTORY_HEIGHT = 66;

export const PALETTE = {
  wallTop: '#7a4a2b',
  wallBottom: '#4a2c1a',
  floor: '#3a2415',
  woodDark: '#5a3a20',
  wood: '#7c4f2a',
  woodLight: '#a06a38',
  duskSky: '#3d2b5c',
  duskHorizon: '#e8804a',
  lanternRed: '#d84a2a',
  lanternGlow: '#ffb347',
  brass: '#d9a441',
  brassDark: '#9c6f1f',
  cream: '#f7e8c8',
  ink: '#2e1d12',
  parchment: '#f3e2b8',
  parchmentDark: '#d9bd85',
};

// Hotspots, in canvas coordinates. Each one is a place the player can click, hover and use items on.
export const HOTSPOTS = {
  teapot: { id: 'teapot', label: 'Brass Teapot', x: 396, y: 340, w: 150, h: 118 },
  lantern: { id: 'lantern', label: 'Paper Lantern', x: 572, y: 64, w: 136, h: 158 },
  drawer: { id: 'drawer', label: 'Wooden Drawer', x: 756, y: 466, w: 156, h: 78 },
};
export const HOTSPOT_ORDER = ['teapot', 'lantern', 'drawer'];

// The keeper stands behind the counter on the right of the scene.
export const KEEPER = { x: 1000, y: 250, w: 150, h: 220 };

// Inventory slots, left to right in the strip at the bottom of the frame.
export const INVENTORY_SLOTS = [
  { x: 36, y: INVENTORY_Y + 4, size: 48 },
  { x: 98, y: INVENTORY_Y + 4, size: 48 },
  { x: 160, y: INVENTORY_Y + 4, size: 48 },
];

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'A small brass key, warm from your pocket.' },
  pouch: { id: 'pouch', name: 'Tea-Leaf Pouch', blurb: 'Iron Goddess leaves, still fragrant.' },
  matches: { id: 'matches', name: 'Matchbox', blurb: "Mui's husband's matches, struck once a day." },
};
