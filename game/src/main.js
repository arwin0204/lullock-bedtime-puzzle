// Lullock — main.js: the session itself. It wires the canvas, the input, the
// sound and the puzzle together, and runs the one slow loop: the ring turns,
// the motes settle, the dusk deepens, and at the end the breathing cue closes
// the night. With ?shot= in the address it stages one scene and holds it
// still, so a screenshot is a real frame of the game.

import { createAudio, playChime, setAudioDusk, startAudio, toggleMute } from './audio.js';
import { createBreath, stepBreath } from './breath.js';
import { createInput } from './input.js';
import { PHASE_AFTER_LAST, PHASE_BREATH, PHASE_GOODNIGHT, PHASE_PLAY, PHASE_TITLE, createPuzzle, resetPuzzle, stepPuzzle } from './puzzle.js';
import { seedFromQuery } from './random.js';
import { drawScene } from './render.js';
import { shotFromQuery, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const seed = seedFromQuery(window.location.search);
let puzzle = createPuzzle(seed);
let breath = null;
let dragSpeed = 0;
const audio = createAudio();
let mutedNote = '';

/** Fit the canvas to the window, crisply, on every resize. */
function resize() {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener('resize', resize);
resize();

/** Say, quietly, where the night stands — for screen readers, never a score. */
function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

const input = createInput(canvas, {
  begin() {
    startAudio(audio);
    if (puzzle.phase === PHASE_TITLE) {
      puzzle.phase = PHASE_PLAY;
      announce('Lullock has begun. Turn the ring slowly; settle each mote into its crescent.');
    }
  },
  turn(speed) {
    dragSpeed = speed;
  },
  key(name) {
    if (name === 'm') {
      const muted = toggleMute(audio);
      mutedNote = muted ? ' (sound off)' : '';
      announce(muted ? 'Sound off.' : 'Sound on.');
    } else if (name === 'r') {
      if (puzzle.phase === PHASE_GOODNIGHT || puzzle.phase === PHASE_BREATH) {
        puzzle = resetPuzzle(puzzle);
        breath = null;
        announce('A new night begins.');
      }
    } else if (name === 'enter' || name === ' ') {
      if (puzzle.phase === PHASE_TITLE) {
        startAudio(audio);
        puzzle.phase = PHASE_PLAY;
        announce('Lullock has begun.');
      }
    }
  },
});

/** One frame of the night: turn, settle, dim, breathe. */
function frame(now) {
  const dt = Math.min(0.05, (now - frame.last) / 1000 || 0.016);
  frame.last = now;
  const turn = input.isDragging() ? dragSpeed : input.keyTurn();
  if (puzzle.phase === PHASE_PLAY || puzzle.phase === PHASE_AFTER_LAST) {
    const settled = stepPuzzle(puzzle, turn, dt);
    if (settled >= 0) {
      playChime(audio, settled);
      setAudioDusk(audio, puzzle.dusk);
      announce(
        puzzle.settledCount >= 8
          ? 'All motes settled. The night is dark now.'
          : `A mote settled home. ${8 - puzzle.settledCount} still drift.`,
      );
    }
    if (puzzle.phase === PHASE_BREATH && breath === null) {
      breath = createBreath();
      announce('Breathe in… breathe out. Four slow breaths.');
    }
  } else if (puzzle.phase === PHASE_BREATH && breath !== null) {
    stepBreath(breath, dt);
    if (breath.done) {
      puzzle.phase = PHASE_GOODNIGHT;
      announce('Sleep well.');
    }
  }
  drawScene(ctx, puzzle, breath, window.innerWidth, window.innerHeight, now / 1000);
  // A whisper in the corner: sound on or off, and nothing else.
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = 'rgba(226, 224, 238, 0.4)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`M sound${mutedNote ? ' — off' : ''} · R begin again`, window.innerWidth - 16, window.innerHeight - 14);
  requestAnimationFrame(frame);
}
frame.last = performance.now();

// A screenshot scene is staged once and held still: no loop, no drift.
const shot = shotFromQuery(window.location.search);
if (shot) {
  const staged = stageShot(shot, puzzle);
  puzzle = staged.puzzle;
  breath = staged.breath;
  drawScene(ctx, puzzle, breath, window.innerWidth, window.innerHeight, 2.5);
  announce(`Lullock, ${shot} scene.`);
} else {
  requestAnimationFrame(frame);
}
