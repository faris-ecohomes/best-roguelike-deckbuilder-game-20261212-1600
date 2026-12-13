// audio.js — tiny synthesized sound effects (WebAudio, no files): card snaps,
// ember planting pops, and the low boom of a detonation.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => tone(620, 0.09, 'triangle', 0.16, 940),
  plant: () => tone(340, 0.14, 'sine', 0.2, 720),
  hit: () => tone(180, 0.12, 'square', 0.12, 90),
  block: () => tone(240, 0.1, 'triangle', 0.14, 180),
  boom: () => { tone(120, 0.5, 'sawtooth', 0.26, 38); tone(64, 0.6, 'sine', 0.3, 30); },
  hurt: () => tone(220, 0.18, 'sawtooth', 0.14, 110),
  reward: () => { tone(660, 0.12, 'triangle', 0.16); setTimeout(() => tone(990, 0.18, 'triangle', 0.16), 110); },
  turn: () => tone(440, 0.08, 'sine', 0.1, 560),
};
