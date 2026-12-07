// Every line Auntie Mui speaks. She remembers what the player has already done, so the same
// hotspot answers differently as the evening's work gets finished.
export const LINES = {
  welcome:
    'Evening, traveller. The teahouse opens at dusk — but the pot is cold, the drawer is locked, and the lantern is dark. Help an old keeper, will you?',
  examineTeapotCold:
    'The brass pot is cold as river stone. It needs leaves — good ones. That pouch of yours smells like Iron Goddess…',
  examineTeapotBrewed:
    'Listen — the pot is singing. First brew of the evening, and it is all yours to pour.',
  examineLanternDark:
    'The paper lantern waits for a flame. No light, no evening crowd — the street will walk straight past us.',
  examineLanternLit:
    'Look at her glow! The whole street can see us now. My husband painted that lantern himself, you know.',
  examineDrawerLocked:
    "That drawer holds my late husband's matches. Locked tight — and the key is somewhere safe… oh. It is in your hand, isn't it?",
  examineDrawerOpen:
    'The drawer stands open, just as he left it. Take the matches, dear — a lantern will not light itself.',
  wrongUse:
    "Hmm, that won't do — try it where it belongs. The pot wants leaves, the drawer wants its key, the lantern wants a flame.",
  brewTea:
    'Ah — Iron Goddess leaves! The pot sings already, steam and all. One step closer to evening.',
  unlockDrawer:
    "The drawer! My husband's matches, right where he left them. Take them, dear — and mind the flame.",
  lightLantern:
    'Light! Oh, look at her glow… the teahouse is ready, and so am I. Evening service begins!',
  hintAfterBrew:
    'The tea is brewed. Now — the drawer, dear. Its key is the one in your pocket.',
  hintAfterDrawer:
    'Matches in hand, and the lantern still dark? You know what to do.',
  winTitle: 'The Teahouse at Dusk',
  winLine:
    'The lantern glows, the tea steams, and the first guests are already at the door. Thank you, traveller — this evening is yours.',
};

/** The line Mui says when the player looks at a hotspot, given what has already happened. */
export function examineLine(hotspotId, state) {
  if (hotspotId === 'teapot') return state.brewed ? LINES.examineTeapotBrewed : LINES.examineTeapotCold;
  if (hotspotId === 'lantern') return state.lanternLit ? LINES.examineLanternLit : LINES.examineLanternDark;
  if (hotspotId === 'drawer') return state.drawerOpen ? LINES.examineDrawerOpen : LINES.examineDrawerLocked;
  return LINES.welcome;
}

/** The line Mui says after the player uses an item on a hotspot, or null when it does not fit. */
export function useLine(itemId, hotspotId, state) {
  if (itemId === 'pouch' && hotspotId === 'teapot' && !state.brewed) return LINES.brewTea;
  if (itemId === 'key' && hotspotId === 'drawer' && !state.drawerOpen) return LINES.unlockDrawer;
  if (itemId === 'matches' && hotspotId === 'lantern' && !state.lanternLit) return LINES.lightLantern;
  return null;
}

/** A nudge toward the next unsolved step, for when the player clicks around without progress. */
export function hintLine(state) {
  if (!state.brewed) return LINES.examineTeapotCold;
  if (!state.drawerOpen) return LINES.hintAfterBrew;
  if (!state.lanternLit) return LINES.hintAfterDrawer;
  return LINES.winLine;
}
