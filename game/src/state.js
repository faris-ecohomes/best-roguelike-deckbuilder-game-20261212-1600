// state.js — one run of EMBERROOT: the seeded random source, the gardener's
// persistent health / deck / relics, and the branching map of rooms whose
// last node is the boss that ends the run, win or lose.

import { starterDeck } from './cards.js';

export const FLOORS = 8;

/** Deterministic RNG so a seed always grows the same forest. */
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Build the room map: FLOORS rows, the last a single boss node. Middle rows
 * hold 2-3 rooms (battle / elite / rest) wired to the row above, so every
 * run is a route choice — safe rest or a relic-guarding elite.
 */
export function buildMap(rnd) {
  const rows = [];
  for (let f = 0; f < FLOORS; f++) {
    if (f === FLOORS - 1) { rows.push([{ kind: 'boss', x: 0.5 }]); continue; }
    const count = f === 0 ? 2 : 2 + (rnd() < 0.55 ? 1 : 0);
    const row = [];
    for (let i = 0; i < count; i++) {
      let kind = 'battle';
      if (f >= 2 && rnd() < 0.26) kind = 'elite';
      else if (f >= 1 && rnd() < 0.24) kind = 'rest';
      if (f === FLOORS - 2 && i === 0) kind = 'rest'; // a breather before the boss
      // Jittered x so the forest never grows in straight columns.
      const base = count === 1 ? 0.5 : 0.18 + (i / (count - 1)) * 0.64;
      row.push({ kind, x: Math.max(0.09, Math.min(0.91, base + (rnd() - 0.5) * 0.17)) });
    }
    rows.push(row);
  }
  const nodes = [];
  rows.forEach((row, f) => row.forEach((n, i) => nodes.push({ ...n, floor: f, col: i, next: [] })));
  const at = (f, i) => nodes.find((n) => n.floor === f && n.col === i);
  for (let f = 0; f < FLOORS - 1; f++) {
    rows[f].forEach((n, i) => {
      const targets = new Set();
      const above = rows[f + 1];
      let nearest = 0, best = 9;
      above.forEach((m, j) => { const d = Math.abs(m.x - n.x); if (d < best) { best = d; nearest = j; } });
      targets.add(nearest);
      if (above.length > 1 && rnd() < 0.65) {
        targets.add(Math.max(0, Math.min(above.length - 1, nearest + (rnd() < 0.5 ? -1 : 1))));
      }
      at(f, i).next = [...targets];
    });
    // Guarantee every room above is reachable from somewhere below.
    rows[f + 1].forEach((m, j) => {
      if (!rows[f].some((n, i) => at(f, i).next.includes(j))) {
        let nearest = 0, best = 9;
        rows[f].forEach((n, i) => { const d = Math.abs(n.x - m.x); if (d < best) { best = d; nearest = i; } });
        at(f, nearest).next.push(j);
      }
    });
  }
  return nodes;
}

/** Fresh run state. Screen flow is driven from main.js. */
export function newRun(seed) {
  const rnd = makeRng(seed);
  return {
    seed, rnd,
    screen: 'title',
    hp: 80, maxHp: 80,
    deck: starterDeck(),
    relics: [],
    map: buildMap(rnd),
    at: null,            // {floor, col} of the room just cleared, null at start
    combat: null,
    reward: null,        // {choices:[cardIds], relic, elite, boss}
    stats: { fights: 0, detonations: 0, biggestBlast: 0, cardsPlayed: 0, turns: 0 },
    muted: false,
  };
}

/** Rooms the player may enter next from the current position. */
export function openNodes(run) {
  if (!run.at) return run.map.filter((n) => n.floor === 0);
  const here = run.map.find((n) => n.floor === run.at.floor && n.col === run.at.col);
  return here.next.map((col) => run.map.find((n) => n.floor === run.at.floor + 1 && n.col === col));
}

export const NODE_ICON = { battle: '⚔', elite: '☠', rest: '♨', boss: '♛' };
export const NODE_NAME = { battle: 'Battle', elite: 'Elite', rest: 'Rest', boss: 'BOSS' };
