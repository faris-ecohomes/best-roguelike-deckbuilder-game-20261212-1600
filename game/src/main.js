// main.js — EMBERROOT's conductor: screen flow (title -> map -> battle ->
// draft -> rest -> boss), mouse + keyboard input, and the staged ?shot=
// scenes used to photograph the real game for its screenshots.

import { CARDS, RELICS, rewardPool } from './cards.js';
import { newRun, openNodes } from './state.js';
import { startCombat, playCard, endTurn } from './combat.js';
import {
  renderTopbar, renderTitle, renderMap, renderCombat, renderReward,
  renderRest, renderUpgrade, renderEnd, showOverlay, hideOverlay,
  overlayOpen, toast, playEvents, cardHtml,
} from './render.js';
import { sfx, setMuted } from './audio.js';

const params = new URLSearchParams(location.search);
let run = newRun(Number(params.get('seed')) || (Date.now() % 100000));

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  document.querySelector('#stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage);
fitStage();

function draw() {
  renderTopbar(run, {
    onDeck: showDeck, onHelp: showHelp,
    onSound: () => { run.muted = !run.muted; setMuted(run.muted); draw(); },
  });
  if (run.screen === 'title') renderTitle(run, { onStart: () => { run.screen = 'map'; sfx.turn(); draw(); } });
  else if (run.screen === 'map') renderMap(run, openNodes(run), { onNode: enterNode });
  else if (run.screen === 'combat') renderCombat(run, combatHandlers);
  else if (run.screen === 'reward') renderReward(run, {
    onPick: (i) => { run.deck.push({ id: run.reward.choices[i], up: false }); sfx.reward(); toMap(); },
    onSkip: toMap,
  });
  else if (run.screen === 'rest') renderRest(run, {
    onHeal: () => {
      run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
      toast('💚 Rested and healed.');
      toMap();
    },
    onUpgrade: () => { run.screen = 'upgrade'; draw(); },
  });
  else if (run.screen === 'upgrade') renderUpgrade(run, {
    onPick: (i) => {
      run.deck[i].up = true;
      toast(`🔨 ${CARDS[run.deck[i].id].name} upgraded!`);
      sfx.reward();
      toMap();
    },
    onBack: () => { run.screen = 'rest'; draw(); },
  });
  else if (run.screen === 'end') renderEnd(run, run.won, {
    onAgain: () => { run = newRun(Date.now() % 100000); run.screen = 'map'; draw(); },
  });
}

function toMap() {
  run.combat = null;
  run.reward = null;
  run.screen = 'map';
  draw();
}

function enterNode(floor, col) {
  const node = run.map.find((n) => n.floor === floor && n.col === col);
  run.at = { floor, col };
  if (node.kind === 'rest') { run.screen = 'rest'; draw(); return; }
  startCombat(run, node);
  run.screen = 'combat';
  sfx.turn();
  draw();
}

function flushEvents() {
  const events = run.combat.events.splice(0);
  if (events.some((e) => e.type === 'boom')) sfx.boom();
  else if (events.some((e) => e.type === 'plant')) sfx.plant();
  else if (events.some((e) => e.type === 'hurt')) sfx.hurt();
  else if (events.some((e) => e.type === 'dmg')) sfx.hit();
  playEvents(events);
}

function afterAction() {
  const c = run.combat;
  draw();
  flushEvents();
  if (c.over) {
    c.busy = true;
    setTimeout(() => {
      if (c.result === 'dead') { run.won = false; run.screen = 'end'; draw(); return; }
      run.stats.fights++;
      // Catch your breath between rooms; the Rain Barrel doubles it.
      run.hp = Math.min(run.maxHp, run.hp + 4 + (run.relics.includes('rainbarrel') ? 4 : 0));
      if (c.node.kind === 'boss') { run.won = true; run.screen = 'end'; sfx.reward(); draw(); return; }
      const pool = rewardPool(c.node.kind === 'elite');
      const choices = [];
      while (choices.length < 3) {
        const id = pool[Math.floor(run.rnd() * pool.length)];
        if (!choices.includes(id)) choices.push(id);
      }
      let relic = null;
      if (c.node.kind === 'elite') {
        const unowned = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
        if (unowned.length) {
          relic = unowned[Math.floor(run.rnd() * unowned.length)];
          run.relics.push(relic);
        }
      }
      run.reward = { choices, relic };
      run.screen = 'reward';
      sfx.reward();
      draw();
    }, 950);
  }
}

const combatHandlers = {
  onCard(index) {
    const c = run.combat;
    if (!c || c.busy || c.over) return;
    const def = CARDS[c.hand[index].id];
    if (def.cost > c.energy) { toast(`⚡ Not enough energy for ${def.name} (costs ${def.cost}).`); return; }
    if (def.target === 'enemy') {
      const living = c.enemies.filter((e) => e.hp > 0);
      if (living.length === 1) { playCard(run, index, living[0]); afterAction(); return; }
      c.selected = c.selected === index ? -1 : index;
      sfx.play();
      draw();
    } else {
      playCard(run, index, null);
      sfx.play();
      afterAction();
    }
  },
  onFoe(uid) {
    const c = run.combat;
    if (!c || c.selected < 0) return;
    const foe = c.enemies.find((e) => e.uid === uid);
    if (playCard(run, c.selected, foe)) { sfx.play(); afterAction(); }
  },
  onEndTurn() {
    const c = run.combat;
    if (!c || c.busy || c.over) return;
    sfx.turn();
    endTurn(run);
    afterAction();
  },
  onPile(which) {
    const c = run.combat;
    const cards = which === 'draw' ? c.drawPile : c.discard;
    showOverlay(which === 'draw' ? '🂠 DRAW PILE' : 'DISCARD PILE',
      `<div class="deckgrid">${cards.map((inst) => cardHtml(inst, { cls: 'static' })).join('')
        || '<p style="font-size:20px;color:#c9b896">Empty.</p>'}</div>`);
  },
};

function showDeck() {
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  showOverlay(`🂠 YOUR DECK — ${run.deck.length} CARDS`,
    `<div class="deckgrid">${sorted.map((inst) => cardHtml(inst, { cls: 'static' })).join('')}</div>`);
}

function showHelp() {
  showOverlay('? HOW TO PLAY', `<div style="max-width:760px;margin:22px auto;text-align:left;
    font-size:19px;line-height:1.55;color:#f4ead8">
    <p><b style="color:#ffc24d">The chain:</b> cards <b>plant Ember</b> 🔥 on foes.
    Ember <b>grows +1</b> at the start of your turn. At <b>6 stacks it detonates</b>:
    3 damage per stack (18+), and sparks seed <b>+2 Ember</b> on every other foe —
    who may chain-detonate.</p>
    <p style="margin-top:12px"><b style="color:#ffc24d">Each turn</b> you have
    <b>3 Energy</b> ⚡ and draw 5 cards. Click a card, then a foe (self/all cards
    play at once). Keys <b>1–9</b> select, <b>Space</b> ends the turn, <b>Esc</b> cancels.</p>
    <p style="margin-top:12px"><b style="color:#ffc24d">Read the intent</b> above each
    foe: ⚔ attack (block it, or detonate first), 🛡 guard, ▲ growing stronger,
    ☠ sapping your attacks. Block absorbs damage and fades each turn.</p>
    <p style="margin-top:12px"><b style="color:#ffc24d">The run:</b> 8 floors of
    branching rooms. Win fights to draft cards, beat elites ☠ for relics,
    rest ♨ to heal or upgrade, and kill the Emberroot ♛ on the last floor.
    Your HP and deck persist — death ends the run.</p></div>`);
}

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (overlayOpen()) hideOverlay();
    else if (run.screen === 'combat' && run.combat) { run.combat.selected = -1; draw(); }
    return;
  }
  if (overlayOpen()) return;
  if (run.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    run.screen = 'map'; draw(); return;
  }
  if (run.screen !== 'combat') return;
  if (e.key === ' ') { e.preventDefault(); combatHandlers.onEndTurn(); }
  const n = Number(e.key);
  if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) combatHandlers.onCard(n - 1);
});

/**
 * Staged scenes for screenshots (?shot=cover|map|reward|boss): real run
 * states built through the same engine, frozen mid-chain so the plant ->
 * grow -> detonate story reads at a glance.
 */
function stageShot(kind) {
  run = newRun(9001); // a seed whose floor-5 pack is witch + bat + imp
  run.hp = 54;
  run.deck = [
    'jab', 'jab', 'jab', 'guard', 'guard', 'seed', 'seed', 'thornwall',
    'rain', 'sunbath', 'harvest', 'wildfire', 'brittle', 'kindling', 'roots', 'meteor',
  ].map((id, i) => ({ id, up: i === 5 || i === 10 }));
  run.relics = ['coalheart', 'sunlens'];
  if (kind === 'map') {
    run.at = { floor: 3, col: 1 };
    run.screen = 'map';
  } else if (kind === 'reward') {
    run.at = { floor: 4, col: 0 };
    run.relics.push('thorncrown');
    run.reward = { choices: ['chainbloom', 'overgrowth', 'deepseed'], relic: 'thorncrown' };
    run.screen = 'reward';
  } else {
    const boss = kind === 'boss';
    run.at = boss ? { floor: 7, col: 0 } : { floor: 4, col: 1 };
    const node = boss
      ? run.map.find((n) => n.kind === 'boss')
      : { kind: 'battle', floor: 4, col: 1 };
    startCombat(run, node);
    const c = run.combat;
    c.turn = boss ? 6 : 4;
    c.energy = 2;
    c.block = 9;
    c.powers.roots = 1;
    c.hand = [
      { id: 'harvest', up: true }, { id: 'sunbath', up: false },
      { id: 'wildfire', up: false }, { id: 'thornwall', up: false },
      { id: 'kindling', up: false },
    ];
    c.drawPile = run.deck.slice(0, 8);
    c.discard = run.deck.slice(8, 12);
    if (boss) {
      const b = c.enemies[0];
      b.hp = 96; b.ember = 5; b.str = 3;
      b.intent = { kind: 'attack', val: 11, hits: 3 };
      c.log = [
        { html: '🌱 Ember grows <b>+2</b> on every burning foe.', cls: '' },
        { html: 'Planted <b>+3 Ember</b> on THE EMBERROOT — now <b>5/6</b>.', cls: '' },
        { html: 'One more turn and <b>5 Ember = 15+ damage</b>, or Harvest it NOW.', cls: 'boom' },
      ];
    } else {
      const [a, b] = c.enemies;
      a.hp = Math.round(a.maxHp * 0.55); a.ember = 5;
      a.intent = { kind: 'attack', val: 12 };
      if (b) {
        b.hp = Math.round(b.maxHp * 0.8); b.ember = 3; b.vuln = 2;
        b.intent = { kind: 'buff', val: 2 };
      }
      c.log = [
        { html: '💥 <b>DETONATION!</b> 6 Ember exploded for <b>18</b>!', cls: 'boom' },
        { html: 'Sparks seed <b>+3 Ember</b> on the survivors…', cls: '' },
        { html: '🌱 Ember grows <b>+2</b> — hottest foe now <b>5/6</b>.', cls: '' },
      ];
    }
    run.screen = 'combat';
  }
  draw();
}

const shot = params.get('shot');
if (shot) stageShot(shot); else draw();
