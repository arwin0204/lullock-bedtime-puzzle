// Lullock — audio.js: the sound of the room, made, never fetched. A low pad hums
// underneath everything and fades as the dusk deepens; each mote that settles
// sings one soft chime, quieter the darker the night gets. No sound plays until
// the player first touches the game, and M silences it all.

import { CHIME_FREQUENCIES, PAD_BASE_GAIN, PAD_END_GAIN, PAD_FREQUENCIES } from './config.js';

/** Build the room tone. Nothing is audible until start() is called from a gesture. */
export function createAudio() {
  return {
    context: null,
    master: null,
    padGain: null,
    muted: false,
    started: false,
    dusk: 0,
  };
}

/** Open the audio context and the pad, from the player's first click or key. */
export function startAudio(audio) {
  if (audio.started) return;
  try {
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;
    const context = new Context();
    const master = context.createGain();
    master.gain.value = audio.muted ? 0 : 1;
    master.connect(context.destination);
    const padGain = context.createGain();
    padGain.gain.value = PAD_BASE_GAIN;
    padGain.connect(master);
    for (const frequency of PAD_FREQUENCIES) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      // Each voice breathes almost imperceptibly, so the pad never sits still.
      const wobble = context.createOscillator();
      wobble.type = 'sine';
      wobble.frequency.value = 0.05 + frequency / 4000;
      const wobbleGain = context.createGain();
      wobbleGain.gain.value = 0.35;
      wobble.connect(wobbleGain);
      wobbleGain.connect(voice.detune);
      voice.connect(padGain);
      voice.start();
      wobble.start();
    }
    audio.context = context;
    audio.master = master;
    audio.padGain = padGain;
    audio.started = true;
    applyDuskToAudio(audio);
  } catch {
    // A browser with no audio still plays a silent, complete game.
    audio.started = false;
  }
}

/** Let the pad follow the dusk: from a whisper to barely a breath. */
export function applyDuskToAudio(audio) {
  if (!audio.started || !audio.padGain) return;
  const target = PAD_BASE_GAIN + (PAD_END_GAIN - PAD_BASE_GAIN) * audio.dusk;
  audio.padGain.gain.setTargetAtTime(target, audio.context.currentTime, 1.5);
}

/** Tell the room how dark it is; the pad follows, smoothly, never in a jump. */
export function setAudioDusk(audio, dusk) {
  audio.dusk = Math.max(0, Math.min(1, dusk));
  applyDuskToAudio(audio);
}

/** One soft chime for a mote coming home: a sine that blooms and fades away. */
export function playChime(audio, index) {
  if (!audio.started || audio.muted || !audio.context) return;
  const frequency = CHIME_FREQUENCIES[index % CHIME_FREQUENCIES.length];
  const now = audio.context.currentTime;
  // The later the night, the softer the chime, so the last one is a whisper.
  const peak = 0.16 * (1 - 0.6 * audio.dusk);
  const voice = audio.context.createOscillator();
  voice.type = 'sine';
  voice.frequency.value = frequency;
  const gain = audio.context.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
  voice.connect(gain);
  gain.connect(audio.master);
  voice.start(now);
  voice.stop(now + 2.6);
  // A faint fifth above, half as loud, so the chime feels round, not thin.
  const fifth = audio.context.createOscillator();
  fifth.type = 'sine';
  fifth.frequency.value = frequency * 1.5;
  const fifthGain = audio.context.createGain();
  fifthGain.gain.setValueAtTime(0, now);
  fifthGain.gain.linearRampToValueAtTime(peak * 0.4, now + 0.1);
  fifthGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
  fifth.connect(fifthGain);
  fifthGain.connect(audio.master);
  fifth.start(now);
  fifth.stop(now + 2.0);
}

/** M toggles the room tone; the game goes on either way. */
export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.started && audio.master) {
    audio.master.gain.setTargetAtTime(audio.muted ? 0 : 1, audio.context.currentTime, 0.2);
  }
  return audio.muted;
}
