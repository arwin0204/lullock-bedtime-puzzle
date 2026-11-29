// Lullock — puzzle.js: the one slow puzzle. A ring turns under the player's hand;
// eight motes drift around it, each one the colour of one crescent socket on the
// ring. Turn the ring gently until a mote meets its socket, and it settles home:
// the night grows one step darker and one step quieter. There is no score, no
// timer and no way to fail — only the ring, the motes, and the dusk they bring.

import {
  AFTER_LAST_SECONDS,
  DUSK_PER_MOTE,
  HUES,
  MOTE_COUNT,
  MOTE_DRIFT_MAX,
  MOTE_DRIFT_MIN,
  RING_EASE,
  RING_MAX_SPEED,
  SETTLE_GLIDE_SECONDS,
  SETTLE_SPEED_LIMIT,
  SETTLE_WINDOW,
} from './config.js';
import { makeRandom, range, wrapAngle } from './random.js';

/** The phases of one session, in the order a tired player meets them. */
export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_AFTER_LAST = 'after-last';
export const PHASE_BREATH = 'breath';
export const PHASE_GOODNIGHT = 'goodnight';

/** Deal a fresh night: sockets evenly spaced, motes scattered, nothing settled. */
export function createPuzzle(seed) {
  const random = makeRandom(seed);
  const sockets = [];
  const motes = [];
  for (let index = 0; index < MOTE_COUNT; index += 1) {
    const baseAngle = (index / MOTE_COUNT) * Math.PI * 2 - Math.PI / 2;
    sockets.push({ index, baseAngle, hue: HUES[index] });
    // Each mote starts well away from its socket, drifting slowly either way.
    let angle = baseAngle + Math.PI + range(random, -0.9, 0.9);
    angle = wrapAngle(angle);
    motes.push({
      index,
      hue: HUES[index],
      angle,
      drift: range(random, MOTE_DRIFT_MIN, MOTE_DRIFT_MAX) * (random() < 0.5 ? -1 : 1),
      settled: false,
      settling: false,
      settleProgress: 0,
      glow: 0,
    });
  }
  // The stars are dealt once and never move: a sky that stays put while the
  // player winds down.
  const stars = [];
  for (let index = 0; index < 140; index += 1) {
    stars.push({
      x: random(),
      y: random() * 0.85,
      radius: range(random, 0.6, 1.9),
      twinkle: range(random, 0.4, 1.6),
      offset: range(random, 0, Math.PI * 2),
    });
  }
  return {
    seed,
    phase: PHASE_TITLE,
    ringAngle: 0,
    ringSpeed: 0,
    targetSpeed: 0,
    sockets,
    motes,
    stars,
    settledCount: 0,
    dusk: 0,
    time: 0,
    afterLastTime: 0,
    lastSettledIndex: -1,
  };
}

/** The socket's angle right now: its place on the ring, plus the ring's turn. */
export function socketAngle(puzzle, socket) {
  return wrapAngle(socket.baseAngle + puzzle.ringAngle);
}

/** How many motes have come home. Shown only as soft dots, never a number. */
export function settledCount(puzzle) {
  return puzzle.settledCount;
}

/** True once every mote is home and the breathing cue may begin. */
export function allSettled(puzzle) {
  return puzzle.settledCount >= MOTE_COUNT;
}

/**
 * One tick of the puzzle. `input` is -1, 0 or 1 from the keys, or a drag speed
 * the pointer asks for. Returns the index of a mote that settled this tick,
 * or -1. The ring never turns faster than a slow drift, however hard it is
 * pulled: the calm is in the numbers, not in a warning.
 */
export function stepPuzzle(puzzle, input, dt) {
  puzzle.time += dt;
  const wanted = Math.max(-RING_MAX_SPEED, Math.min(RING_MAX_SPEED, input * RING_MAX_SPEED));
  puzzle.ringSpeed += (wanted - puzzle.ringSpeed) * Math.min(1, RING_EASE * dt);
  puzzle.ringAngle = wrapAngle(puzzle.ringAngle + puzzle.ringSpeed * dt);

  let settledNow = -1;
  for (const mote of puzzle.motes) {
    if (mote.settled) {
      mote.glow = Math.min(1, mote.glow + dt * 0.8);
      continue;
    }
    if (mote.settling) {
      mote.settleProgress += dt / SETTLE_GLIDE_SECONDS;
      if (mote.settleProgress >= 1) {
        mote.settling = false;
        mote.settled = true;
        mote.settleProgress = 1;
        puzzle.settledCount += 1;
        puzzle.lastSettledIndex = mote.index;
        puzzle.dusk = puzzle.settledCount * DUSK_PER_MOTE;
        settledNow = mote.index;
        if (allSettled(puzzle)) puzzle.phase = PHASE_AFTER_LAST;
      }
      continue;
    }
    mote.angle = wrapAngle(mote.angle + mote.drift * dt);
    // A mote is caught only while the ring turns gently and the glow is close
    // to its own crescent: slowing down is the whole skill.
    const socket = puzzle.sockets[mote.index];
    const gap = Math.abs(wrapAngle(mote.angle - socketAngle(puzzle, socket)));
    if (gap < SETTLE_WINDOW && Math.abs(puzzle.ringSpeed) < SETTLE_SPEED_LIMIT) {
      mote.settling = true;
      mote.settleProgress = 0;
    }
  }

  if (puzzle.phase === PHASE_AFTER_LAST) {
    puzzle.afterLastTime += dt;
    if (puzzle.afterLastTime >= AFTER_LAST_SECONDS) puzzle.phase = PHASE_BREATH;
  }
  return settledNow;
}

/** Begin again from the title, dealing a fresh night with the same seed. */
export function resetPuzzle(puzzle) {
  const fresh = createPuzzle(puzzle.seed);
  fresh.phase = PHASE_TITLE;
  return fresh;
}
