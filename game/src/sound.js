// Small sounds, made with the Web Audio oscillator — no audio files, no network. A soft chime
// when something is used, a low note when it does not fit, and a little arpeggio when the
// lantern lights. Silent until the player's first click, as browsers require.
let audio = null;

function ensureAudio() {
  if (audio !== null) return audio;
  try {
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (Context === undefined) return null;
    audio = new Context();
    return audio;
  } catch {
    return null;
  }
}

function note(frequency, start, length, volume) {
  const ctx = ensureAudio();
  if (ctx === null) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, ctx.currentTime + start);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.05);
  } catch {
    // Sound is garnish; a silent game is still a game.
  }
}

/** A sound for what just happened: 'select', 'act', 'solve' or 'win'. */
export function playSound(kind) {
  if (kind === 'select') note(660, 0, 0.12, 0.08);
  else if (kind === 'act') note(440, 0, 0.1, 0.06);
  else if (kind === 'solve') {
    note(523, 0, 0.18, 0.1);
    note(659, 0.09, 0.18, 0.1);
  } else if (kind === 'win') {
    note(523, 0, 0.25, 0.1);
    note(659, 0.12, 0.25, 0.1);
    note(784, 0.24, 0.4, 0.1);
  }
}
