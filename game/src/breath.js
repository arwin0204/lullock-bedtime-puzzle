// Lullock — breath.js: the short breathing cue that closes the session. Four
// slow breaths, in for four seconds and out for six, drawn as one soft circle
// that swells and settles. Nothing to win here either: the circle only asks to
// be followed, and then the night is done.

import { BREATH_COUNT, BREATH_IN_SECONDS, BREATH_OUT_SECONDS } from './config.js';

/** A fresh breathing cue, starting on the first slow inhale. */
export function createBreath() {
  return {
    breathIndex: 0,
    phaseTime: 0,
    inhaling: true,
    done: false,
  };
}

/**
 * One tick of the cue. Returns nothing; read it back with breathRadius and
 * breathWords. When the fourth exhale ends, the cue is done and the session
 * rests on its goodnight.
 */
export function stepBreath(breath, dt) {
  if (breath.done) return;
  breath.phaseTime += dt;
  const phaseLength = breath.inhaling ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  if (breath.phaseTime >= phaseLength) {
    breath.phaseTime = 0;
    if (breath.inhaling) {
      breath.inhaling = false;
    } else {
      breath.inhaling = true;
      breath.breathIndex += 1;
      if (breath.breathIndex >= BREATH_COUNT) breath.done = true;
    }
  }
}

/** The circle's size right now, 0 at its smallest and 1 at its fullest. */
export function breathRadius(breath) {
  if (breath.done) return 0;
  const phaseLength = breath.inhaling ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  const t = Math.min(1, breath.phaseTime / phaseLength);
  // Ease in and out, so the circle never starts or stops with a jerk.
  const eased = t * t * (3 - 2 * t);
  return breath.inhaling ? eased : 1 - eased;
}

/** The two words the cue ever says, and which one it says right now. */
export function breathWords(breath) {
  if (breath.done) return '';
  return breath.inhaling ? 'breathe in' : 'breathe out';
}

/** How many breaths are still to come, for the soft dots under the circle. */
export function breathsLeft(breath) {
  return Math.max(0, BREATH_COUNT - breath.breathIndex - (breath.inhaling ? 0 : 0));
}
