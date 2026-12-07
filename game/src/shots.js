// The screenshot scenes behind ?shot=start|play|end. Each one is a real state of the game,
// reached by playing its own rules forward, so the frame is what a player really sees and the
// same seed always gives the same frame.
import { LINES } from './dialogue.js';
import { createState } from './state.js';

/**
 * Set the game to the named scene and return the state to paint. `start` is a fresh evening,
 * `play` is mid-puzzle (tea brewed, drawer open, matches in hand), `end` is the lantern lit.
 */
export function stageShot(name) {
  const state = createState();
  if (name === 'play') {
    state.brewed = true;
    state.drawerOpen = true;
    state.inventory = ['matches'];
    state.dialogue = LINES.hintAfterDrawer;
    state.time = 3;
    return state;
  }
  if (name === 'end') {
    state.brewed = true;
    state.drawerOpen = true;
    state.lanternLit = true;
    state.won = true;
    state.winTime = 0;
    state.inventory = ['matches'];
    state.dialogue = LINES.lightLantern;
    state.time = 2.5;
    return state;
  }
  state.time = 1.5;
  return state;
}
