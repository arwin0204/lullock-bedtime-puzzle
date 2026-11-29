// Lullock — input.js: the player's hands. Drag the ring around its centre, or
// hold ← / → (or A / D) to turn it that way. A drag is read as the angle the
// pointer sweeps around the ring, so a slow hand makes a slow turn and a fast
// flick still only asks for the ring's own gentle top speed.

import { angleAt } from './render.js';

/**
 * Wire the canvas up. `handlers` gets: begin() on the first gesture (the audio
 * may start), turn(speed) while the ring should turn, and key(name) for the
 * quiet keys: m to mute, r to begin again.
 */
export function createInput(canvas, handlers) {
  const state = {
    dragging: false,
    lastAngle: 0,
    keys: new Set(),
  };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    return angleAt(null, event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
  }

  canvas.addEventListener('pointerdown', (event) => {
    handlers.begin();
    state.dragging = true;
    state.lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!state.dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - state.lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    state.lastAngle = angle;
    // A drag of one radian in a frame is a wild flick: cap what it may ask.
    handlers.turn(Math.max(-2.5, Math.min(2.5, delta * 30)));
  });

  function endDrag() {
    state.dragging = false;
    handlers.turn(0);
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'a' && event.key !== 'A' && event.key !== 'd' && event.key !== 'D') return;
    handlers.begin();
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a' || key === 'arrowright' || key === 'd') {
      state.keys.add(key);
      event.preventDefault();
    } else if (key === 'm' || key === 'r') {
      handlers.key(key);
    } else {
      handlers.key(key);
    }
  });

  window.addEventListener('keyup', (event) => {
    state.keys.delete(event.key.toLowerCase());
  });

  /** The keyboard's turn, -1, 0 or 1, for this frame. */
  state.keyTurn = function keyTurn() {
    let turn = 0;
    if (state.keys.has('arrowleft') || state.keys.has('a')) turn -= 1;
    if (state.keys.has('arrowright') || state.keys.has('d')) turn += 1;
    return turn;
  };

  /** True while the pointer is holding the ring. */
  state.isDragging = function isDragging() {
    return state.dragging;
  };

  return state;
}
