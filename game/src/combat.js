// combat.js — turn-based battles built on the ember chain. Cards plant ember
// stacks on foes; stacks grow every turn; at 6 they DETONATE for 3 damage per
// stack and seed the survivors, who may chain-detonate in turn. Every effect
// appends to an event list so render.js can animate what the logic decided.

import { CARDS, DETONATE_AT, DETONATE_PER_STACK } from './cards.js';
import { ENEMIES, encounterFor, rollIntent } from './enemies.js';
import { shuffle } from './state.js';

let uidSeq = 1;

export function startCombat(run, node) {
  const ids = encounterFor(node.floor + 1, node.kind, run.rnd);
  const scale = 1 + node.floor * 0.06;
  const enemies = ids.map((id) => {
    const def = ENEMIES[id];
    const hp = Math.round((def.hp[0] + run.rnd() * (def.hp[1] - def.hp[0])) * (def.boss ? 1 : scale));
    return {
      uid: uidSeq++, id, def, hp, maxHp: hp, block: 0, ember: 0,
      str: 0, weak: 0, vuln: 0, intent: rollIntent(def, run.rnd),
    };
  });
  const c = {
    node, enemies, turn: 0, energy: 0, maxEnergy: 3, block: 0, weak: 0,
    hand: [], drawPile: shuffle(run.deck.map((card) => ({ ...card })), run.rnd),
    discard: [], exhausted: [], selected: -1, busy: false, over: false,
    powers: { roots: 0, overgrowth: 0 }, detonatedThisTurn: false,
    log: [], events: [],
  };
  run.combat = c;
  if (run.relics.includes('thorncrown')) c.block += 8;
  if (run.relics.includes('coalheart')) enemies.forEach((e) => { e.ember += 2; });
  log(c, node.kind === 'boss'
    ? 'The <b>EMBERROOT</b> itself rises. Plant fire in the heart of the forest!'
    : 'Plant <b>Ember</b> on a foe — it grows +1 each turn and <b>detonates at 6</b>.');
  beginPlayerTurn(run, true);
  return c;
}

export function log(c, html, cls = '') {
  c.log.push({ html, cls });
  if (c.log.length > 5) c.log.shift();
}

const alive = (c) => c.enemies.filter((e) => e.hp > 0);

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = shuffle(c.discard, run.rnd);
      c.discard = [];
      log(c, 'Discard pile shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

/** Damage through block, honoring vulnerable / weak multipliers. */
function dealDamage(run, foe, base, sourceWeak = 0) {
  const c = run.combat;
  let dmg = base;
  if (sourceWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (foe && foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (foe) {
    const blocked = Math.min(foe.block, dmg);
    foe.block -= blocked; dmg -= blocked;
    foe.hp -= dmg;
    c.events.push({ type: blocked && !dmg ? 'blocked' : 'dmg', uid: foe.uid, amount: dmg, blocked });
    if (foe.hp <= 0) {
      foe.hp = 0;
      c.events.push({ type: 'death', uid: foe.uid });
      log(c, `<b>${foe.def.name}</b> burns away to ash.`);
    }
  } else {
    const blocked = Math.min(c.block, dmg);
    c.block -= blocked; dmg -= blocked;
    run.hp -= dmg;
    c.events.push({ type: dmg ? 'hurt' : 'blocked', uid: 'hero', amount: dmg, blocked });
  }
  return dmg;
}

function plant(run, foe, stacks) {
  if (foe.hp <= 0 || stacks <= 0) return;
  const c = run.combat;
  foe.ember += stacks;
  c.events.push({ type: 'plant', uid: foe.uid, amount: stacks });
  log(c, `Planted <b>+${stacks} Ember</b> on ${foe.def.name} — now <b>${foe.ember}/${DETONATE_AT}</b>.`);
  if (foe.ember >= DETONATE_AT) detonate(run, foe);
}

/**
 * The payoff of the whole game: ember blows up for 3 per stack, then seeds
 * 2 (+roots) stacks onto every other living foe — which can chain.
 */
export function detonate(run, foe) {
  const c = run.combat;
  if (foe.hp <= 0 || foe.ember <= 0) return 0;
  const stacks = foe.ember;
  foe.ember = 0;
  const dmg = stacks * DETONATE_PER_STACK;
  c.detonatedThisTurn = true;
  run.stats.detonations++;
  run.stats.biggestBlast = Math.max(run.stats.biggestBlast, dmg);
  c.events.push({ type: 'boom', uid: foe.uid, amount: dmg, stacks });
  log(c, `💥 <b>DETONATION!</b> ${stacks} Ember on ${foe.def.name} explodes for <b>${dmg}</b>!`, 'boom');
  dealDamage(run, foe, dmg);
  const seed = 2 + c.powers.roots;
  const others = alive(c).filter((e) => e !== foe);
  if (others.length) log(c, `Sparks seed <b>+${seed} Ember</b> on the survivors…`);
  for (const other of others) plant(run, other, seed);
  return dmg;
}

function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  run.stats.turns++;
  c.detonatedThisTurn = false;
  c.block = first ? c.block : 0;
  c.energy = c.maxEnergy;
  c.selected = -1;
  if (!first) {
    // The chain advances: every planted ember grows, then ripe ones blow.
    const grow = 1 + c.powers.overgrowth + (run.relics.includes('sunlens') ? 1 : 0);
    let grew = false;
    for (const foe of alive(c)) if (foe.ember > 0) { foe.ember += grow; grew = true; }
    if (grew) log(c, `🌱 Ember grows <b>+${grow}</b> on every burning foe.`);
    for (const foe of [...alive(c)]) if (foe.ember >= DETONATE_AT) detonate(run, foe);
    for (const foe of alive(c)) {
      if (foe.weak > 0) foe.weak--;
      if (foe.vuln > 0) foe.vuln--;
    }
    if (c.weak > 0) c.weak--;
  }
  drawCards(run, 5 + (first && run.relics.includes('seedpouch') ? 1 : 0));
  checkCombatEnd(run);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return;
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.result = 'dead'; }
  else if (alive(c).length === 0) { c.over = true; c.result = 'won'; }
}

/** Play hand[index] at target foe (or null for self/all cards). */
export function playCard(run, index, target) {
  const c = run.combat;
  const inst = c.hand[index];
  if (!inst || c.busy || c.over) return false;
  const def = CARDS[inst.id];
  if (def.cost > c.energy) return false;
  if (def.target === 'enemy' && (!target || target.hp <= 0)) return false;
  c.energy -= def.cost;
  c.hand.splice(index, 1);
  c.selected = -1;
  run.stats.cardsPlayed++;
  const fx = inst.up ? def.upFx : def.fx;
  log(c, `Played <b>${def.name}${inst.up ? '+' : ''}</b>.`);
  c.events.push({ type: 'card', name: def.name });

  if (fx.block) { c.block += fx.block; c.events.push({ type: 'block', uid: 'hero', amount: fx.block }); }
  if (fx.dmg) dealDamage(run, target, fx.dmg + 0, c.weak);
  if (fx.dmgPerEmber) dealDamage(run, target, fx.dmgPerEmber * target.ember, c.weak);
  if (fx.dmgAll) for (const foe of [...alive(c)]) dealDamage(run, foe, fx.dmgAll, c.weak);
  if (fx.plant) plant(run, target, fx.plant);
  if (fx.plantAll) for (const foe of [...alive(c)]) plant(run, foe, fx.plantAll);
  if (fx.growAll) {
    for (const foe of alive(c)) if (foe.ember > 0) foe.ember += fx.growAll;
    log(c, `☀ Sunlight: every Ember grows <b>+${fx.growAll}</b>.`);
    for (const foe of [...alive(c)]) if (foe.ember >= DETONATE_AT) detonate(run, foe);
  }
  if (fx.detonate) detonate(run, target);
  if (fx.detonateAll) {
    let blasts = 0;
    for (const foe of [...alive(c)]) if (foe.ember > 0) { detonate(run, foe); blasts++; }
    if (fx.energyPerBlast) c.energy += blasts * fx.energyPerBlast;
  }
  if (fx.vuln && target) { target.vuln += fx.vuln; log(c, `${target.def.name} is <b>brittle</b> — +50% damage taken.`); }
  if (fx.weak && target) { target.weak += fx.weak; log(c, `${target.def.name} is <b>sapped</b> — deals 25% less.`); }
  if (fx.kindling && alive(c).some((e) => e.ember > 0)) {
    c.energy += fx.kindling === true ? 1 : fx.kindling;
    log(c, 'Kindling catches — bonus energy!');
  }
  if (fx.healPerBurning) {
    const heal = fx.healPerBurning * alive(c).filter((e) => e.ember > 0).length;
    if (heal) { run.hp = Math.min(run.maxHp, run.hp + heal); c.events.push({ type: 'heal', uid: 'hero', amount: heal }); }
  }
  if (fx.photoEnergy && c.detonatedThisTurn) c.energy += fx.photoEnergy;
  if (fx.energy) c.energy += fx.energy;
  if (fx.power === 'roots') c.powers.roots += 1;
  if (fx.power === 'roots2') c.powers.roots += 2;
  if (fx.power === 'overgrowth') c.powers.overgrowth += 1;
  if (fx.draw) drawCards(run, fx.draw);

  if (fx.exhaust) c.exhausted.push(inst); else c.discard.push(inst);
  checkCombatEnd(run);
  return true;
}

/** End the player turn: foes act on their telegraphed intents, then grow. */
export function endTurn(run) {
  const c = run.combat;
  if (c.busy || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  for (const foe of alive(c)) {
    foe.block = 0;
    const it = foe.intent;
    if (it.kind === 'attack') {
      const hits = it.hits || 1;
      for (let h = 0; h < hits; h++) {
        dealDamage(run, null, it.val + foe.str, foe.weak);
        if (run.hp <= 0) break;
      }
      log(c, `${foe.def.name} attacks${hits > 1 ? ` ${hits} times` : ''}!`);
    } else if (it.kind === 'block') {
      foe.block += it.val;
      log(c, `${foe.def.name} guards itself (+${it.val} Block).`);
    } else if (it.kind === 'buff') {
      foe.str += it.val;
      log(c, `${foe.def.name} grows stronger (+${it.val} Strength).`);
    } else {
      c.weak += it.val;
      log(c, `${foe.def.name} saps you — your attacks weaken.`);
    }
    foe.intent = rollIntent(foe.def, run.rnd);
    if (run.hp <= 0) break;
  }
  checkCombatEnd(run);
  if (!c.over) beginPlayerTurn(run);
}
