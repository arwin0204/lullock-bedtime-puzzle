// Lullock — the bedtime puzzle that dims you to sleep.
// config.js: every number that shapes the session lives here, so the calm can be
// tuned in one place. Nothing here is a score, a timer or a fail state: the session
// is one slow ring, eight drifting motes, and a dusk that deepens as they settle.

// The puzzle: eight motes, one for each crescent socket around the ring.
export const MOTE_COUNT = 8;

// How gently the ring may turn: radians per second at full drag, and how fast it
// eases toward the speed the player's hand asks for. Slow on purpose.
export const RING_MAX_SPEED = 0.45;
export const RING_EASE = 2.2;

// A mote settles only while the ring is turning this slowly or slower, and only
// while its glow is this close (radians) to its own socket: the player has to
// slow down and line things up, never hurry.
export const SETTLE_SPEED_LIMIT = 0.16;
export const SETTLE_WINDOW = 0.16;

// Each mote drifts on its own slow orbit, so the ring it must meet keeps moving
// almost imperceptibly; the drift is slower than the ring's gentlest turn.
export const MOTE_DRIFT_MIN = 0.012;
export const MOTE_DRIFT_MAX = 0.03;

// How long a mote takes to glide home once it is caught (seconds), and the quiet
// pause after the last mote settles before the breathing cue begins.
export const SETTLE_GLIDE_SECONDS = 1.4;
export const AFTER_LAST_SECONDS = 2.0;

// The breathing cue: four slow breaths, in for four seconds, out for six.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 4;

// The dusk: 0 at the bright opening, 1 at the last settled mote. The sky, the
// stars, the glow and the sound all read this one number.
export const DUSK_PER_MOTE = 1 / MOTE_COUNT;

// Soft pastel hues, one per mote and its socket. Low contrast on purpose: nothing
// here should ever flash or shout.
export const HUES = [42, 78, 150, 186, 218, 268, 318, 348];

// The chime each mote sings as it settles, a slow rise up a soft major scale.
export const CHIME_FREQUENCIES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5, 1174.66];

// The room tone: two low sines a fifth apart, barely there, fading with the dusk.
export const PAD_FREQUENCIES = [110.0, 164.81, 220.0];
export const PAD_BASE_GAIN = 0.045;
export const PAD_END_GAIN = 0.012;

// Layout, in fractions of the smaller canvas side.
export const RING_RADIUS = 0.3;
export const MOTE_ORBIT = 0.42;
export const SOCKET_RADIUS = 0.3;
export const BREATH_RADIUS_MIN = 0.07;
export const BREATH_RADIUS_MAX = 0.19;
