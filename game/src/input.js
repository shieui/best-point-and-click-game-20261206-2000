// Pointer and keyboard input: hover a hotspot or an inventory slot, click to look or to use,
// number keys pick up objects, Escape puts one down, R starts the evening over, Tab walks the
// hotspots for keyboard-only play. Coordinates are translated into the canvas's own 1280×720.
import { INVENTORY_SLOTS, HOTSPOT_ORDER } from './config.js';
import { examine, hotspotAt, toggleSelect, useItemOn } from './state.js';

export const ACTION_RESTART = 'restart';

/**
 * Wire the canvas up. `onChange` runs after anything the player does, so the main loop can
 * announce the new line and play its sound. Returns a function that undoes the listeners.
 */
export function createInput(canvas, state, onChange) {
  let mouse = { x: 0, y: 0 };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function slotAt(point) {
    for (let index = 0; index < INVENTORY_SLOTS.length; index += 1) {
      const slot = INVENTORY_SLOTS[index];
      if (point.x >= slot.x && point.x <= slot.x + slot.size && point.y >= slot.y && point.y <= slot.y + slot.size) {
        return index;
      }
    }
    return -1;
  }

  function onPointerMove(event) {
    mouse = toCanvas(event);
    state.mouse = mouse;
    const hotspot = hotspotAt(mouse.x, mouse.y);
    const slot = hotspot === null ? slotAt(mouse) : -1;
    state.hover = hotspot !== null ? hotspot : slot >= 0 && state.inventory[slot] !== undefined ? `slot:${slot}` : null;
    canvas.style.cursor = state.hover !== null ? 'pointer' : 'default';
  }

  function onPointerDown(event) {
    const point = toCanvas(event);
    mouse = point;
    state.mouse = point;
    if (state.won) {
      onChange(ACTION_RESTART);
      return;
    }
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot !== null) {
      if (state.selected !== null) {
        useItemOn(state, state.selected, hotspot);
      } else {
        examine(state, hotspot);
      }
      onChange('act');
      return;
    }
    const slot = slotAt(point);
    if (slot >= 0 && state.inventory[slot] !== undefined) {
      toggleSelect(state, state.inventory[slot]);
      onChange('select');
    }
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      state.selected = null;
      onChange('select');
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      onChange(ACTION_RESTART);
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= INVENTORY_SLOTS.length && state.inventory[digit - 1] !== undefined) {
      toggleSelect(state, state.inventory[digit - 1]);
      onChange('select');
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      state.focusIndex = (state.focusIndex + 1) % HOTSPOT_ORDER.length;
      state.hover = HOTSPOT_ORDER[state.focusIndex];
      onChange('focus');
      return;
    }
    if (event.key === 'Enter' && state.focusIndex >= 0) {
      const hotspot = HOTSPOT_ORDER[state.focusIndex];
      if (state.selected !== null) useItemOn(state, state.selected, hotspot);
      else examine(state, hotspot);
      onChange('act');
    }
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);
  return () => {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('keydown', onKeyDown);
  };
}
