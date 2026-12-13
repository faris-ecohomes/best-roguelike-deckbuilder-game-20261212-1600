// cards.js — the EMBERROOT card pool. Every card serves one visible chain:
// PLANT ember on a foe -> it GROWS +1 each turn -> at 6 stacks it DETONATES
// for 3 damage per stack and seeds 2 stacks onto every other foe.
// fx keys are interpreted by combat.js; `up` is the upgraded (rest-site) form.

export const DETONATE_AT = 6;
export const DETONATE_PER_STACK = 3;

export const CARDS = {
  jab: {
    name: 'Ember Jab', cost: 1, type: 'Attack', rarity: 'starter', art: 'jab', target: 'enemy',
    text: 'Deal <b>6</b> damage. Plant <b>1 Ember</b>.',
    fx: { dmg: 6, plant: 1 },
    upText: 'Deal <b>9</b> damage. Plant <b>2 Ember</b>.', upFx: { dmg: 9, plant: 2 },
  },
  guard: {
    name: 'Bark Guard', cost: 1, type: 'Skill', rarity: 'starter', art: 'shield', target: 'self',
    text: 'Gain <b>8 Block</b>.',
    fx: { block: 8 },
    upText: 'Gain <b>12 Block</b>.', upFx: { block: 12 },
  },
  seed: {
    name: 'Plant the Fire', cost: 1, type: 'Skill', rarity: 'starter', art: 'seed', target: 'enemy',
    text: 'Plant <b>3 Ember</b> on a foe. It grows +1 every turn.',
    fx: { plant: 3 },
    upText: 'Plant <b>5 Ember</b> on a foe. It grows +1 every turn.', upFx: { plant: 5 },
  },
  rain: {
    name: 'Ember Rain', cost: 2, type: 'Skill', rarity: 'common', art: 'rain', target: 'all',
    text: 'Plant <b>2 Ember</b> on ALL foes.',
    fx: { plantAll: 2 },
    upText: 'Plant <b>3 Ember</b> on ALL foes.', upFx: { plantAll: 3 },
  },
  sunbath: {
    name: 'Sunbath', cost: 1, type: 'Skill', rarity: 'common', art: 'sun', target: 'all',
    text: 'Every Ember <b>grows +2</b> right now.',
    fx: { growAll: 2 },
    upText: 'Every Ember <b>grows +3</b> right now. Draw <b>1</b>.', upFx: { growAll: 3, draw: 1 },
  },
  harvest: {
    name: 'Early Harvest', cost: 1, type: 'Attack', rarity: 'common', art: 'harvest', target: 'enemy',
    text: '<b>Detonate</b> a foe\'s Ember now, whatever its stacks.',
    fx: { detonate: true },
    upText: '<b>Detonate</b> a foe\'s Ember now. Gain <b>1 Energy</b>.', upFx: { detonate: true, energy: 1 },
  },
  thornwall: {
    name: 'Thornwall', cost: 1, type: 'Skill', rarity: 'common', art: 'thorn', target: 'enemy',
    text: 'Gain <b>7 Block</b>. Plant <b>2 Ember</b>.',
    fx: { block: 7, plant: 2 },
    upText: 'Gain <b>10 Block</b>. Plant <b>3 Ember</b>.', upFx: { block: 10, plant: 3 },
  },
  kindling: {
    name: 'Kindling', cost: 0, type: 'Skill', rarity: 'common', art: 'leaf', target: 'self',
    text: 'Gain <b>1 Energy</b> if any foe carries Ember. Draw <b>1</b>.',
    fx: { kindling: true, draw: 1 },
    upText: 'Gain <b>2 Energy</b> if any foe carries Ember. Draw <b>1</b>.', upFx: { kindling: 2, draw: 1 },
  },
  wildfire: {
    name: 'Wildfire Lash', cost: 2, type: 'Attack', rarity: 'uncommon', art: 'wave', target: 'enemy',
    text: 'Deal <b>4</b> damage per Ember stack on the foe.',
    fx: { dmgPerEmber: 4 },
    upText: 'Deal <b>6</b> damage per Ember stack on the foe.', upFx: { dmgPerEmber: 6 },
  },
  roots: {
    name: 'Spreading Roots', cost: 1, type: 'Power', rarity: 'uncommon', art: 'roots', target: 'self',
    text: 'Whenever Ember detonates, it seeds <b>+1 extra</b> stack. <i>Exhaust.</i>',
    fx: { power: 'roots', exhaust: true },
    upText: 'Whenever Ember detonates, it seeds <b>+2 extra</b> stacks. <i>Exhaust.</i>',
    upFx: { power: 'roots2', exhaust: true },
  },
  secondwind: {
    name: 'Second Spring', cost: 1, type: 'Skill', rarity: 'uncommon', art: 'heart', target: 'self',
    text: 'Heal <b>2 HP</b> per foe carrying Ember. Draw <b>1</b>.',
    fx: { healPerBurning: 2, draw: 1 },
    upText: 'Heal <b>3 HP</b> per foe carrying Ember. Draw <b>2</b>.', upFx: { healPerBurning: 3, draw: 2 },
  },
  brittle: {
    name: 'Brittle Bark', cost: 1, type: 'Skill', rarity: 'common', art: 'storm', target: 'enemy',
    text: 'Foe takes <b>50% more damage</b> for 2 turns. Plant <b>1 Ember</b>.',
    fx: { vuln: 2, plant: 1 },
    upText: 'Foe takes <b>50% more damage</b> for 3 turns. Plant <b>2 Ember</b>.', upFx: { vuln: 3, plant: 2 },
  },
  sap: {
    name: 'Sap the Strength', cost: 1, type: 'Skill', rarity: 'common', art: 'leaf', target: 'enemy',
    text: 'Foe deals <b>25% less damage</b> for 2 turns. Gain <b>5 Block</b>.',
    fx: { weak: 2, block: 5 },
    upText: 'Foe deals <b>25% less damage</b> for 3 turns. Gain <b>8 Block</b>.', upFx: { weak: 3, block: 8 },
  },
  overgrowth: {
    name: 'Overgrowth', cost: 2, type: 'Power', rarity: 'rare', art: 'bloom', target: 'self',
    text: 'Ember grows <b>+1 extra</b> each turn. <i>Exhaust.</i>',
    fx: { power: 'overgrowth', exhaust: true },
    upText: 'Ember grows <b>+1 extra</b> each turn. Draw <b>2</b>. <i>Exhaust.</i>',
    upFx: { power: 'overgrowth', draw: 2, exhaust: true },
  },
  meteor: {
    name: 'Falling Star', cost: 3, type: 'Attack', rarity: 'rare', art: 'meteor', target: 'all',
    text: 'Deal <b>14</b> damage to ALL foes. Plant <b>3 Ember</b> on each.',
    fx: { dmgAll: 14, plantAll: 3 },
    upText: 'Deal <b>20</b> damage to ALL foes. Plant <b>4 Ember</b> on each.', upFx: { dmgAll: 20, plantAll: 4 },
  },
  chainbloom: {
    name: 'Chain Bloom', cost: 2, type: 'Attack', rarity: 'rare', art: 'bloom', target: 'all',
    text: '<b>Detonate</b> every foe\'s Ember at once.',
    fx: { detonateAll: true },
    upText: '<b>Detonate</b> every foe\'s Ember. Gain <b>1 Energy</b> per blast.',
    upFx: { detonateAll: true, energyPerBlast: 1 },
  },
  deepseed: {
    name: 'Deep Seed', cost: 2, type: 'Skill', rarity: 'uncommon', art: 'seed', target: 'enemy',
    text: 'Plant <b>6 Ember</b>. It detonates on the spot.',
    fx: { plant: 6 },
    upText: 'Plant <b>8 Ember</b>. It detonates on the spot.', upFx: { plant: 8 },
  },
  photosyn: {
    name: 'Photosynthesis', cost: 1, type: 'Skill', rarity: 'uncommon', art: 'sun', target: 'self',
    text: 'Draw <b>2</b>. If Ember detonated this turn, gain <b>2 Energy</b>.',
    fx: { draw: 2, photoEnergy: 2 },
    upText: 'Draw <b>3</b>. If Ember detonated this turn, gain <b>2 Energy</b>.', upFx: { draw: 3, photoEnergy: 2 },
  },
};

/** The 10-card starter deck: strikes, guards, and the first seeds. */
export function starterDeck() {
  return ['jab', 'jab', 'jab', 'jab', 'guard', 'guard', 'guard', 'seed', 'seed', 'thornwall']
    .map((id) => ({ id, up: false }));
}

/** Reward pool weighted by rarity; elites and the boss skew rarer. */
export function rewardPool(elite) {
  const pool = [];
  for (const [id, def] of Object.entries(CARDS)) {
    if (def.rarity === 'starter') continue;
    const w = def.rarity === 'common' ? 6 : def.rarity === 'uncommon' ? (elite ? 6 : 4) : (elite ? 4 : 2);
    for (let i = 0; i < w; i++) pool.push(id);
  }
  return pool;
}

export const RELICS = {
  coalheart: { name: 'Coal Heart', icon: '♥', text: 'Start every fight with 2 Ember planted on all foes.' },
  rainbarrel: { name: 'Rain Barrel', icon: '☂', text: 'Heal 4 HP after every fight you win.' },
  sunlens: { name: 'Sun Lens', icon: '☀', text: 'Ember grows +1 extra each turn.' },
  thorncrown: { name: 'Thorn Crown', icon: '♛', text: 'Start every fight with 8 Block.' },
  seedpouch: { name: 'Seed Pouch', icon: '✿', text: 'Draw 1 extra card on the first turn of a fight.' },
};
