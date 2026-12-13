// enemies.js — the burnt forest's inhabitants. Each foe telegraphs an INTENT
// (attack / guard / grow stronger / sap you) one turn ahead, so the player
// plans around it: block the hit, or detonate the ember first.

export const ENEMIES = {
  imp: {
    name: 'Sprout Imp', hp: [26, 32], tier: 1,
    moves: [
      { kind: 'attack', val: 7, w: 3 }, { kind: 'attack', val: 10, w: 2 },
      { kind: 'buff', val: 2, w: 1 },
    ],
  },
  beetle: {
    name: 'Stone Beetle', hp: [38, 46], tier: 1,
    moves: [
      { kind: 'attack', val: 8, w: 3 }, { kind: 'block', val: 12, w: 2 },
      { kind: 'attack', val: 13, w: 1 },
    ],
  },
  bat: {
    name: 'Cinder Bat', hp: [22, 28], tier: 1,
    moves: [
      { kind: 'attack', val: 6, hits: 2, w: 3 }, { kind: 'attack', val: 9, w: 2 },
      { kind: 'debuff', val: 1, w: 1 },
    ],
  },
  shroom: {
    name: 'Gloomcap', hp: [34, 42], tier: 2,
    moves: [
      { kind: 'attack', val: 10, w: 3 }, { kind: 'debuff', val: 2, w: 2 },
      { kind: 'block', val: 10, w: 1 },
    ],
  },
  witch: {
    name: 'Thorn Witch', hp: [40, 48], tier: 2,
    moves: [
      { kind: 'attack', val: 12, w: 3 }, { kind: 'buff', val: 3, w: 1 },
      { kind: 'debuff', val: 2, w: 2 },
    ],
  },
  fox: {
    name: 'Ash Fox', hp: [36, 44], tier: 2,
    moves: [
      { kind: 'attack', val: 8, hits: 2, w: 3 }, { kind: 'attack', val: 15, w: 2 },
      { kind: 'buff', val: 2, w: 1 },
    ],
  },
  golem: {
    name: 'Ash Golem', hp: [78, 88], tier: 3, elite: true,
    moves: [
      { kind: 'attack', val: 16, w: 3 }, { kind: 'block', val: 18, w: 2 },
      { kind: 'buff', val: 3, w: 1 }, { kind: 'attack', val: 11, hits: 2, w: 2 },
    ],
  },
  boss: {
    name: 'THE EMBERROOT', hp: [165, 165], tier: 4, boss: true,
    moves: [
      { kind: 'attack', val: 18, w: 3 }, { kind: 'attack', val: 11, hits: 3, w: 2 },
      { kind: 'buff', val: 3, w: 1 }, { kind: 'block', val: 24, w: 1 },
      { kind: 'debuff', val: 2, w: 1 },
    ],
  },
};

/** Pick a foe group for a floor: gentle pairs early, mixed packs deeper. */
export function encounterFor(floor, kind, rnd) {
  if (kind === 'boss') return ['boss'];
  if (kind === 'elite') return floor >= 6 ? ['golem', 'bat'] : ['golem'];
  const tier1 = ['imp', 'beetle', 'bat'];
  const tier2 = ['shroom', 'witch', 'fox'];
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  if (floor <= 2) return rnd() < 0.5 ? [pick(tier1)] : [pick(tier1), pick(tier1)];
  if (floor <= 4) return rnd() < 0.6 ? [pick(tier1), pick(tier2)] : [pick(tier2), pick(tier1)];
  return rnd() < 0.5 ? [pick(tier2), pick(tier2)] : [pick(tier2), pick(tier1), pick(tier1)];
}

/** Roll one intent from a foe's weighted move list. */
export function rollIntent(def, rnd) {
  const total = def.moves.reduce((s, m) => s + m.w, 0);
  let r = rnd() * total;
  for (const m of def.moves) { r -= m.w; if (r <= 0) return { ...m }; }
  return { ...def.moves[0] };
}

/** Human-readable intent, shown in the bubble above the foe. */
export function intentLabel(intent, str) {
  if (intent.kind === 'attack') {
    const each = intent.val + str;
    return intent.hits > 1 ? `⚔ ${each}×${intent.hits}` : `⚔ ${each}`;
  }
  if (intent.kind === 'block') return `🛡 ${intent.val}`;
  if (intent.kind === 'buff') return `▲ +${intent.val} STR`;
  return '☠ Sap you';
}

export function intentHint(intent) {
  if (intent.kind === 'attack') return 'will attack';
  if (intent.kind === 'block') return 'will guard';
  if (intent.kind === 'buff') return 'grows stronger';
  return 'weakens you';
}
