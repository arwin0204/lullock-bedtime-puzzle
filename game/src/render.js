// Lullock — render.js: everything the player sees, drawn on one canvas. A sky
// that deepens from soft dusk violet to night blue as the dusk grows, stars that
// wake up as it darkens, a pale ring with eight crescent sockets, and the motes
// glowing home one by one. The palette stays low-contrast all the way down, so
// the darkest frame is still easy on tired eyes.

import {
  BREATH_RADIUS_MAX,
  BREATH_RADIUS_MIN,
  MOTE_COUNT,
  MOTE_ORBIT,
  RING_RADIUS,
  SOCKET_RADIUS,
} from './config.js';
import { breathRadius, breathWords } from './breath.js';
import { PHASE_BREATH, PHASE_GOODNIGHT, PHASE_TITLE, socketAngle } from './puzzle.js';
import { wrapAngle } from './random.js';

/** Blend two [r, g, b] colours by t. */
function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

const SKY_TOP_BRIGHT = [64, 78, 128];
const SKY_TOP_DARK = [10, 14, 34];
const SKY_BOTTOM_BRIGHT = [150, 132, 172];
const SKY_BOTTOM_DARK = [26, 30, 62];
const INK_BRIGHT = [232, 228, 240];
const INK_DARK = [196, 200, 224];

function rgba(colour, alpha) {
  return `rgba(${colour[0]}, ${colour[1]}, ${colour[2]}, ${alpha})`;
}

/** The soft glow of one mote, drawn as layered circles, never a hard edge. */
function drawGlow(ctx, x, y, radius, hue, alpha) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.2);
  glow.addColorStop(0, `hsla(${hue}, 70%, 82%, ${alpha})`);
  glow.addColorStop(0.35, `hsla(${hue}, 65%, 72%, ${alpha * 0.45})`);
  glow.addColorStop(1, `hsla(${hue}, 65%, 72%, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `hsla(${hue}, 75%, 88%, ${Math.min(1, alpha + 0.25)})`;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** One crescent socket: a thin arc with a small opening at its mouth. */
function drawSocket(ctx, x, y, radius, hue, alpha, settled) {
  ctx.strokeStyle = `hsla(${hue}, 55%, 78%, ${alpha})`;
  ctx.lineWidth = Math.max(2, radius * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  // The crescent opens toward the centre, inviting the mote in.
  ctx.arc(x, y, radius, Math.PI * 0.28, Math.PI * 1.72);
  ctx.stroke();
  if (settled) {
    ctx.fillStyle = `hsla(${hue}, 60%, 80%, ${alpha * 0.25})`;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw the whole session: sky, stars, ring, motes, and the words of the hour. */
export function drawScene(ctx, puzzle, breath, width, height, time) {
  const dusk = puzzle.dusk;
  const unit = Math.min(width, height);
  const cx = width / 2;
  const cy = height * 0.47;

  // The sky: dusk violet melting into night blue, never in a jump.
  const top = mix(SKY_TOP_BRIGHT, SKY_TOP_DARK, dusk);
  const bottom = mix(SKY_BOTTOM_BRIGHT, SKY_BOTTOM_DARK, dusk);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, rgba(top, 1));
  sky.addColorStop(1, rgba(bottom, 1));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const ink = mix(INK_BRIGHT, INK_DARK, dusk);

  // The stars wake as the night deepens, each one breathing on its own.
  for (const star of puzzle.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * star.twinkle + star.offset);
    const alpha = (0.12 + 0.75 * dusk) * twinkle;
    ctx.fillStyle = rgba([235, 236, 248], alpha);
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // A pale moon, high and quiet, dimming with everything else.
  const moonX = width * 0.82;
  const moonY = height * 0.16;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, unit * 0.16);
  moonGlow.addColorStop(0, rgba([240, 236, 220], 0.5 * (1 - dusk * 0.55)));
  moonGlow.addColorStop(1, rgba([240, 236, 220], 0));
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, unit * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba([238, 234, 218], 0.85 * (1 - dusk * 0.45));
  ctx.beginPath();
  ctx.arc(moonX, moonY, unit * 0.045, 0, Math.PI * 2);
  ctx.fill();

  const playing = puzzle.phase !== PHASE_TITLE;
  const ringAlpha = playing || puzzle.phase === PHASE_TITLE ? 1 - dusk * 0.35 : 1;
  const ringRadius = unit * RING_RADIUS;

  if (puzzle.phase !== PHASE_BREATH && puzzle.phase !== PHASE_GOODNIGHT) {
    // The ring itself: two thin circles, soft as a held breath.
    ctx.strokeStyle = rgba([214, 212, 228], 0.5 * ringAlpha);
    ctx.lineWidth = Math.max(1.5, unit * 0.004);
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba([214, 212, 228], 0.22 * ringAlpha);
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius * 0.86, 0, Math.PI * 2);
    ctx.stroke();

    // The crescent sockets ride the ring as it turns.
    for (const socket of puzzle.sockets) {
      const angle = socketAngle(puzzle, socket);
      const x = cx + Math.cos(angle) * ringRadius;
      const y = cy + Math.sin(angle) * ringRadius;
      const mote = puzzle.motes[socket.index];
      drawSocket(ctx, x, y, unit * 0.032, socket.hue, 0.9 * ringAlpha, mote.settled);
    }

    // The motes: drifting on their own orbit, gliding home when they are caught.
    for (const mote of puzzle.motes) {
      let x;
      let y;
      let radius = unit * 0.02;
      if (mote.settled || mote.settling) {
        const socket = puzzle.sockets[mote.index];
        const homeAngle = socketAngle(puzzle, socket);
        const homeX = cx + Math.cos(homeAngle) * ringRadius;
        const homeY = cy + Math.sin(homeAngle) * ringRadius;
        const orbitX = cx + Math.cos(mote.angle) * unit * MOTE_ORBIT;
        const orbitY = cy + Math.sin(mote.angle) * unit * MOTE_ORBIT;
        const t = mote.settled ? 1 : mote.settleProgress * mote.settleProgress * (3 - 2 * mote.settleProgress);
        x = orbitX + (homeX - orbitX) * t;
        y = orbitY + (homeY - orbitY) * t;
        radius = unit * (0.02 + 0.006 * t);
      } else {
        x = cx + Math.cos(mote.angle) * unit * MOTE_ORBIT;
        y = cy + Math.sin(mote.angle) * unit * MOTE_ORBIT;
        // A mote pulses almost imperceptibly, like a firefly at rest.
        radius = unit * 0.02 * (1 + 0.12 * Math.sin(time * 1.4 + mote.index * 1.7));
      }
      const alpha = (mote.settled ? 0.95 : 0.85) * (1 - dusk * 0.25);
      drawGlow(ctx, x, y, radius, mote.hue, alpha);
    }
  }

  drawWords(ctx, puzzle, breath, width, height, ink, unit, cx, cy, time);
}

/** The words of the hour: title, hints, the breathing cue, the goodnight. */
function drawWords(ctx, puzzle, breath, width, height, ink, unit, cx, cy, time) {
  const titleSize = Math.max(30, unit * 0.085);
  const bodySize = Math.max(15, unit * 0.028);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (puzzle.phase === PHASE_TITLE) {
    ctx.fillStyle = rgba(ink, 0.95);
    ctx.font = `300 ${titleSize}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('Lullock', cx, height * 0.16);
    ctx.fillStyle = rgba(ink, 0.75);
    ctx.font = `${bodySize}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('a bedtime puzzle that dims you to sleep', cx, height * 0.16 + titleSize * 0.75);
    ctx.fillStyle = rgba(ink, 0.6);
    ctx.font = `${Math.max(13, unit * 0.022)}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('Turn the ring. Settle each mote into its crescent.', cx, height * 0.84);
    ctx.fillText('Drag slowly, or use ← → — the night will dim as you go.', cx, height * 0.84 + bodySize * 1.3);
    const pulse = 0.45 + 0.3 * Math.sin(time * 1.2);
    ctx.fillStyle = rgba(ink, pulse);
    ctx.fillText('click or press any key to begin', cx, height * 0.84 + bodySize * 2.8);
    return;
  }

  if (puzzle.phase === PHASE_BREATH) {
    const radius = unit * (BREATH_RADIUS_MIN + (BREATH_RADIUS_MAX - BREATH_RADIUS_MIN) * breathRadius(breath));
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 2.2);
    glow.addColorStop(0, 'rgba(214, 210, 232, 0.28)');
    glow.addColorStop(1, 'rgba(214, 210, 232, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba([224, 222, 238], 0.85);
    ctx.lineWidth = Math.max(1.5, unit * 0.003);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = rgba(ink, 0.9);
    ctx.font = `300 ${Math.max(22, unit * 0.045)}px Georgia, 'Times New Roman', serif`;
    ctx.fillText(breathWords(breath), cx, cy);
    ctx.fillStyle = rgba(ink, 0.55);
    ctx.font = `${Math.max(13, unit * 0.022)}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('four slow breaths — follow the circle', cx, height * 0.84);
    // The breaths still to come, as soft dots.
    drawDots(ctx, breath, cx, height * 0.88, unit);
    return;
  }

  if (puzzle.phase === PHASE_GOODNIGHT) {
    ctx.fillStyle = rgba(ink, 0.95);
    ctx.font = `300 ${Math.max(30, unit * 0.07)}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('Sleep well.', cx, height * 0.42);
    ctx.fillStyle = rgba(ink, 0.6);
    ctx.font = `${Math.max(14, unit * 0.024)}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('The night is yours now. Close your eyes when you are ready.', cx, height * 0.42 + titleSize * 0.8);
    ctx.fillStyle = rgba(ink, 0.45);
    ctx.fillText('press R to begin again — or simply rest', cx, height * 0.84);
    return;
  }

  // During play the screen stays almost wordless: only the soft dots that say
  // how many motes have come home, and a hint that fades as the night deepens.
  const hintAlpha = Math.max(0, 0.55 - puzzle.dusk * 0.9);
  if (hintAlpha > 0.02) {
    ctx.fillStyle = rgba(ink, hintAlpha);
    ctx.font = `${Math.max(13, unit * 0.022)}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('slow down as a mote nears its crescent — it settles when the ring turns gently', cx, height * 0.13);
  }
  drawSettledDots(ctx, puzzle, cx, height * 0.88, unit, ink);

  // The moment the last mote settles, one quiet line before the breath begins.
  if (puzzle.phase === 'after-last') {
    const fade = Math.min(1, puzzle.afterLastTime * 1.2);
    ctx.fillStyle = rgba(ink, 0.8 * fade);
    ctx.font = `300 ${Math.max(20, unit * 0.04)}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('all settled. the night is dark now.', cx, height * 0.16);
  }
}

/** The settled motes, as soft dots — a count that never reads like a score. */
function drawSettledDots(ctx, puzzle, cx, y, unit, ink) {
  const gap = unit * 0.028;
  const startX = cx - ((MOTE_COUNT - 1) * gap) / 2;
  for (let index = 0; index < MOTE_COUNT; index += 1) {
    const mote = puzzle.motes[index];
    ctx.fillStyle = mote.settled
      ? `hsla(${mote.hue}, 60%, 80%, 0.9)`
      : rgba(ink, 0.28);
    ctx.beginPath();
    ctx.arc(startX + index * gap, y, unit * 0.008, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The breaths still to come, as the same soft dots, fading one by one. */
function drawDots(ctx, breath, cx, y, unit) {
  const total = 4;
  const gap = unit * 0.028;
  const startX = cx - ((total - 1) * gap) / 2;
  for (let index = 0; index < total; index += 1) {
    const done = index < breath.breathIndex;
    ctx.fillStyle = done ? 'rgba(224, 222, 238, 0.25)' : 'rgba(224, 222, 238, 0.8)';
    ctx.beginPath();
    ctx.arc(startX + index * gap, y, unit * 0.008, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The angle of the ring as the pointer sees it, for dragging. */
export function angleAt(puzzle, x, y, width, height) {
  const cx = width / 2;
  const cy = height * 0.47;
  return wrapAngle(Math.atan2(y - cy, x - cx));
}
