// Lullock — shots.js: the scenes behind ?shot=start|play|dim|breath. Each one
// plays the real rules forward from a fresh night for a fixed number of settled
// motes, steered by a simple autopilot that turns the ring toward the nearest
// unsettled mote and slows down as it lines up — the same way a calm player
// would. The frame a screenshot takes is therefore a frame the game really
// reaches, and the same seed always deals the same frame.

import { BREATH_IN_SECONDS } from './config.js';
import { createBreath, stepBreath } from './breath.js';
import { PHASE_BREATH, PHASE_GOODNIGHT, PHASE_PLAY, PHASE_TITLE, createPuzzle, socketAngle, stepPuzzle } from './puzzle.js';
import { wrapAngle } from './random.js';

const STEP = 1 / 60;
const MAX_SECONDS = 900;
const PLAY_SETTLED = 3;
const DIM_SETTLED = 7;

/** How the autopilot asks the ring to turn: toward the nearest unsettled mote. */
function autopilot(puzzle) {
  let best = null;
  let bestGap = Infinity;
  for (const mote of puzzle.motes) {
    if (mote.settled || mote.settling) continue;
    const socket = puzzle.sockets[mote.index];
    const desired = wrapAngle(mote.angle - socket.baseAngle);
    const gap = Math.abs(wrapAngle(desired - puzzle.ringAngle));
    if (gap < bestGap) {
      bestGap = gap;
      best = desired;
    }
  }
  if (best === null) return 0;
  const delta = wrapAngle(best - puzzle.ringAngle);
  // Slow right down as the socket lines up, so the ring is gentle enough for
  // the mote to settle — the same patience the game asks of a player.
  const speed = Math.abs(delta) < 0.08 ? delta * 0.6 : delta * 2.2;
  return Math.max(-1, Math.min(1, speed));
}

/** Run the puzzle forward until `target` motes have settled, or time runs out. */
function playUntil(puzzle, target) {
  for (let t = 0; t < MAX_SECONDS; t += STEP) {
    if (puzzle.settledCount >= target) return;
    stepPuzzle(puzzle, autopilot(puzzle), STEP);
  }
}

/**
 * Set `puzzle` to the named scene and return the screen to draw over it and
 * the breathing cue to draw with it (null outside the breathing scene).
 * start: the bright title, nothing settled. play: three motes home, dusk
 * part-way. dim: seven motes home, the night nearly dark. breath: all eight
 * home and the first slow inhale halfway through.
 */
export function stageShot(name, puzzle) {
  const fresh = createPuzzle(puzzle.seed);
  if (name !== 'play' && name !== 'dim' && name !== 'breath') {
    fresh.phase = PHASE_TITLE;
    return { puzzle: fresh, breath: null };
  }
  fresh.phase = PHASE_PLAY;
  const target = name === 'play' ? PLAY_SETTLED : name === 'dim' ? DIM_SETTLED : 8;
  playUntil(fresh, target);
  if (name !== 'breath') return { puzzle: fresh, breath: null };
  // Wait out the quiet pause, then breathe: halfway through the first inhale,
  // so the circle is visibly open and the words read clearly.
  for (let t = 0; t < 3; t += STEP) stepPuzzle(fresh, 0, STEP);
  const breath = createBreath();
  for (let t = 0; t < BREATH_IN_SECONDS / 2; t += STEP) stepBreath(breath, STEP);
  return { puzzle: fresh, breath };
}

/** The shot name from the page's query, or null for a normal game. */
export function shotFromQuery(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'play' || shot === 'dim' || shot === 'breath') return shot;
  return null;
}

// Re-exported so main.js reads the phases from one place.
export { PHASE_BREATH, PHASE_GOODNIGHT, PHASE_PLAY, PHASE_TITLE };
