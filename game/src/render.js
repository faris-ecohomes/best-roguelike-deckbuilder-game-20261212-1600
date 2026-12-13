// render.js — paints every screen from run state: the title with its
// plant-grow-detonate chain, the branching room map, the battle arena
// (hero, foes with intent bubbles and ember sprouts, hand, energy orb,
// draw/discard piles), card rewards, rest sites, and the run's end.

import { CARDS, RELICS, DETONATE_AT } from './cards.js';
import { intentLabel, intentHint } from './enemies.js';
import { NODE_ICON, NODE_NAME, FLOORS } from './state.js';
import { backdrop, cardArt, emberSprout, enemyArt, heroArt } from './art.js';

const $ = (sel) => document.querySelector(sel);

export function setBackdrop(kind) {
  $('#bg').innerHTML = backdrop(kind);
}

export function renderTopbar(run, handlers) {
  const floor = run.at ? run.at.floor + 2 : 1;
  const relics = run.relics.map((id) =>
    `<span class="relicdot" title="${RELICS[id].name}: ${RELICS[id].text}">${RELICS[id].icon}</span>`).join('');
  $('#topbar').innerHTML = `
    <div class="logo">EMBER<span>ROOT</span></div>
    <div class="pill">❤ <b>${run.hp}</b>/${run.maxHp}
      <span class="hpbar"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i></span></div>
    <div class="pill">🂠 Deck <b>${run.deck.length}</b> cards</div>
    <div class="pill">🌲 Floor <b>${Math.min(floor, FLOORS)}/${FLOORS}</b></div>
    <div>${relics}</div>
    <div class="spacer"></div>
    <button class="topbtn" id="btn-deck">View Deck</button>
    <button class="topbtn" id="btn-sound">${run.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
    <button class="topbtn" id="btn-help">? How to play</button>`;
  $('#btn-deck').onclick = handlers.onDeck;
  $('#btn-sound').onclick = handlers.onSound;
  $('#btn-help').onclick = handlers.onHelp;
}

export function cardHtml(inst, opts = {}) {
  const def = CARDS[inst.id];
  const fan = opts.fan !== undefined
    ? `style="transform: rotate(${opts.fan}deg) translateY(${Math.abs(opts.fan) * 1.6}px)"` : '';
  return `<div class="card ${def.rarity} ${opts.cls || ''}" data-idx="${opts.idx ?? ''}" ${fan}>
    <div class="cost">${def.cost}</div>
    <div class="cname">${def.name}${inst.up ? '+' : ''}</div>
    <div class="art">${cardArt(def.art)}</div>
    <div class="ctype">${def.type.toUpperCase()}${def.rarity !== 'starter' ? ' · ' + def.rarity.toUpperCase() : ''}</div>
    <div class="ctext">${inst.up ? def.upText : def.text}</div>
    ${opts.key ? `<div class="key">[${opts.key}]</div>` : ''}
  </div>`;
}

export function renderTitle(run, handlers) {
  setBackdrop('title');
  $('#screen').innerHTML = `<div class="title-wrap">
    <h1>EMBERROOT</h1>
    <h2>PLANT THE FIRE · HARVEST THE BLAST</h2>
    <p>You are the last gardener of a burning forest. Your cards do not just
    hit — they <b>plant living fire</b> inside the things that hunt you.</p>
    <div class="chain">
      <div class="step"><b>🌱 PLANT</b>seed Ember on a foe</div><div class="arrow">→</div>
      <div class="step"><b>🌿 GROW</b>+1 stack every turn</div><div class="arrow">→</div>
      <div class="step"><b>💥 DETONATE</b>at 6 stacks: 3 dmg each</div><div class="arrow">→</div>
      <div class="step"><b>✨ SPREAD</b>sparks seed the survivors</div>
    </div>
    <p>Climb ${FLOORS} floors of branching rooms — battles, elites guarding relics,
    rest groves — draft a stronger deck after every fight, and burn the
    Emberroot itself. Death ends the run.</p>
    <button class="bigbtn" id="btn-start">▶ &nbsp;START THE RUN</button>
    <div class="keys"><b>Click</b> a card, then a foe &nbsp;·&nbsp; <b>1–9</b> select card
    &nbsp;·&nbsp; <b>Space</b> end turn &nbsp;·&nbsp; <b>Esc</b> cancel</div>
  </div>`;
  $('#btn-start').onclick = handlers.onStart;
}

export function renderMap(run, open, handlers) {
  setBackdrop('map');
  const W = 980, H = 560;
  const pos = (n) => ({ x: n.x * W, y: H - 56 - (n.floor / (FLOORS - 1)) * (H - 112) });
  let paths = '';
  for (const n of run.map) {
    for (const col of n.next) {
      const m = run.map.find((k) => k.floor === n.floor + 1 && k.col === col);
      const a = pos(n), b = pos(m);
      // Only the road actually on offer glows: from where you stand (or the
      // forest edge at run start) into each open room.
      const fromHere = run.at
        ? (run.at.floor === n.floor && run.at.col === n.col)
        : n.floor === 0;
      const lit = fromHere && open.includes(m);
      paths += `<path d="M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2} ${b.x} ${b.y}"
        stroke="${lit ? '#ffc24d' : 'rgba(200,180,255,.32)'}"
        stroke-width="${lit ? 4.5 : 2.5}" stroke-dasharray="7 6" fill="none"/>`;
    }
  }
  const nodes = run.map.map((n) => {
    const p = pos(n);
    const isHere = run.at && run.at.floor === n.floor && run.at.col === n.col;
    const isDone = run.at && n.floor < run.at.floor || isHere;
    const isOpen = open.includes(n);
    const cls = ['node', n.kind, isHere ? 'here' : isOpen ? 'open' : isDone ? 'done' : ''].join(' ');
    return `<div class="${cls}" style="left:${p.x}px;top:${p.y}px" data-floor="${n.floor}" data-col="${n.col}"
      title="${NODE_NAME[n.kind]}">${NODE_ICON[n.kind]}<small>${NODE_NAME[n.kind]}</small></div>`;
  }).join('');
  $('#screen').innerHTML = `
    <div class="map-head"><h2>🌲 THE BURNING FOREST 🌲</h2>
      <p>Choose your road — every room is a fight, a prize, or a breath. The crown at the top ends the run.</p></div>
    <div id="mapbox"><svg class="paths" viewBox="0 0 ${W} ${H}">${paths}</svg>${nodes}</div>
    <div class="map-legend"><b>⚔ Battle</b> draft a card &nbsp;·&nbsp; <b>☠ Elite</b> win a relic
      &nbsp;·&nbsp; <b>♨ Rest</b> heal or upgrade &nbsp;·&nbsp; <b>♛ Boss</b> the Emberroot</div>`;
  document.querySelectorAll('.node.open').forEach((el) => {
    el.onclick = () => handlers.onNode(+el.dataset.floor, +el.dataset.col);
  });
}

function foeHtml(foe, targetable) {
  const pct = Math.max(0, foe.hp / foe.maxHp * 100);
  const chips = [];
  if (foe.ember > 0) {
    chips.push(`<span class="chip ember ${foe.ember >= DETONATE_AT - 1 ? 'hot' : ''}">🔥 Ember ${foe.ember}/${DETONATE_AT}${foe.ember >= DETONATE_AT - 1 ? ' — BOOM NEXT TURN!' : ''}</span>`);
  }
  if (foe.block > 0) chips.push(`<span class="chip block">🛡 ${foe.block}</span>`);
  if (foe.str > 0) chips.push(`<span class="chip str">▲ ${foe.str} STR</span>`);
  if (foe.vuln > 0) chips.push(`<span class="chip vuln">Brittle ${foe.vuln}</span>`);
  if (foe.weak > 0) chips.push(`<span class="chip weak">Sapped ${foe.weak}</span>`);
  const intentCls = foe.intent.kind === 'attack' ? '' : foe.intent.kind === 'block' ? 'calm' : 'buff';
  return `<div class="foe ${foe.def.boss ? 'boss' : ''} ${foe.hp <= 0 ? 'dead' : ''} ${targetable && foe.hp > 0 ? 'targetable' : ''}"
      data-uid="${foe.uid}">
    <div class="intent ${intentCls}">${intentLabel(foe.intent, foe.str)} <small>${intentHint(foe.intent)}</small></div>
    ${foe.ember > 0 ? `<div class="sprout">${emberSprout(foe.ember)}</div>` : ''}
    <div class="sprite">${enemyArt(foe.id)}</div>
    <div class="nameplate">${foe.def.name} &nbsp;❤ <b>${foe.hp}</b>/${foe.maxHp}
      <div class="bar"><i style="width:${pct}%"></i></div></div>
    <div class="statusrow">${chips.join('')}</div>
  </div>`;
}

export function renderCombat(run, handlers) {
  const c = run.combat;
  setBackdrop(c.node.kind === 'boss' ? 'boss' : 'combat');
  const sel = c.selected >= 0 ? c.hand[c.selected] : null;
  const targeting = sel && CARDS[sel.id].target === 'enemy';
  const heroChips = [];
  if (c.block > 0) heroChips.push(`<span class="chip block">🛡 Block ${c.block}</span>`);
  if (c.weak > 0) heroChips.push(`<span class="chip weak">Sapped ${c.weak}</span>`);
  if (c.powers.roots) heroChips.push(`<span class="chip str">🌿 Roots +${c.powers.roots}</span>`);
  if (c.powers.overgrowth) heroChips.push(`<span class="chip str">🌸 Overgrowth</span>`);
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    idx: i, key: i + 1, fan: (i - (n - 1) / 2) * 4.2,
    cls: `${CARDS[inst.id].cost > c.energy ? 'unaffordable' : ''} ${i === c.selected ? 'sel' : ''}`,
  })).join('');
  const logHtml = c.log.map((l) => `<div class="${l.cls}">${l.html}</div>`).join('');
  const hottest = Math.max(0, ...c.enemies.map((e) => e.ember));
  const banner = c.over ? '' : targeting
    ? `🎯 Choose a foe for ${CARDS[sel.id].name}`
    : hottest >= DETONATE_AT - 1 ? '🔥 EMBER RIPE — IT DETONATES NEXT TURN! 🔥'
    : hottest > 0 ? `🌱 Ember growing… hottest foe at ${hottest}/${DETONATE_AT}` : '';
  $('#screen').innerHTML = `<div id="arena">
    <div id="log"><h3>🌱 THE CHAIN · TURN ${c.turn}</h3>${logHtml}</div>
    <div id="banner">${banner}</div>
    <div id="hero"><div class="sprite">${heroArt()}</div>
      <div class="nameplate">The Gardener &nbsp;❤ <b>${run.hp}</b>/${run.maxHp}
        <div class="bar"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i></div></div>
      <div class="statusrow">${heroChips.join('')}</div></div>
    <div id="foes">${c.enemies.map((f) => foeHtml(f, targeting)).join('')}</div>
    <div id="handbar">
      <div id="energy"><div class="num">${c.energy}/${c.maxEnergy}</div><div class="lbl">ENERGY</div></div>
      <div class="pile" id="drawpile" title="Draw pile"><div class="n">${c.drawPile.length}</div><div class="t">🂠 DRAW</div></div>
      <div id="hand">${hand}</div>
      <div class="pile" id="discardpile" title="Discard pile"><div class="n">${c.discard.length}</div><div class="t">DISCARD</div></div>
      <button id="endturn" ${c.busy || c.over ? 'disabled' : ''}>END TURN ▶<small>foes act · ember grows [Space]</small></button>
    </div>
  </div>`;
  document.querySelectorAll('#hand .card').forEach((el) => {
    el.onclick = () => handlers.onCard(+el.dataset.idx);
  });
  document.querySelectorAll('.foe.targetable').forEach((el) => {
    el.onclick = () => handlers.onFoe(+el.dataset.uid);
  });
  $('#endturn').onclick = handlers.onEndTurn;
  $('#drawpile').onclick = () => handlers.onPile('draw');
  $('#discardpile').onclick = () => handlers.onPile('discard');
}

export function renderReward(run, handlers) {
  setBackdrop('map');
  const r = run.reward;
  const relic = r.relic
    ? `<div><span class="relic-banner">☠ Elite slain — relic won: <b>${RELICS[r.relic].icon} ${RELICS[r.relic].name}</b> · ${RELICS[r.relic].text}</span></div>` : '';
  $('#screen').innerHTML = `<div class="center-screen">
    <h2>✨ VICTORY ✨</h2>
    <div class="sub">The ash settles. Draft <b>one card</b> into your deck (${run.deck.length} cards) — or walk on leaner.</div>
    ${relic}
    <div class="cardrow">${r.choices.map((id, i) =>
      cardHtml({ id, up: false }, { idx: i, cls: 'static pickable' })).join('')}</div>
    <button class="skipbtn" id="btn-skip">Skip — keep the deck lean</button>
  </div>`;
  document.querySelectorAll('.card.pickable').forEach((el) => {
    el.onclick = () => handlers.onPick(+el.dataset.idx);
  });
  $('#btn-skip').onclick = handlers.onSkip;
}

export function renderRest(run, handlers) {
  setBackdrop('map');
  const heal = Math.round(run.maxHp * 0.3);
  $('#screen').innerHTML = `<div class="center-screen">
    <h2>♨ REST GROVE ♨</h2>
    <div class="sub">Embers cool. Roots drink. Choose one — the forest will not wait.</div>
    <div class="rest-choices">
      <button class="rest-choice" id="rest-heal"><span class="ico">💚</span><b>Rest</b>
        Heal <b>${heal} HP</b> (${run.hp} → ${Math.min(run.maxHp, run.hp + heal)} of ${run.maxHp}).</button>
      <button class="rest-choice" id="rest-upgrade"><span class="ico">🔨</span><b>Tend the Deck</b>
        Upgrade one card forever — bigger numbers, hotter fire.</button>
    </div>
  </div>`;
  $('#rest-heal').onclick = handlers.onHeal;
  $('#rest-upgrade').onclick = handlers.onUpgrade;
}

export function renderUpgrade(run, handlers) {
  setBackdrop('map');
  const cards = run.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up);
  $('#screen').innerHTML = `<div class="center-screen" style="padding-top:16px">
    <h2 style="font-size:34px">🔨 CHOOSE A CARD TO UPGRADE</h2>
    <div class="deckgrid">${cards.map(({ inst, i }) =>
      cardHtml(inst, { idx: i, cls: 'static pickable' })).join('')}</div>
    <button class="skipbtn" id="btn-back">← Back</button>
  </div>`;
  document.querySelectorAll('.card.pickable').forEach((el) => {
    el.onclick = () => handlers.onPick(+el.dataset.idx);
  });
  $('#btn-back').onclick = handlers.onBack;
}

export function renderEnd(run, won, handlers) {
  setBackdrop(won ? 'map' : 'boss');
  const s = run.stats;
  $('#screen').innerHTML = `<div class="center-screen">
    <h2 style="font-size:58px">${won ? '🌸 THE FOREST BLOOMS AGAIN 🌸' : '💀 THE GARDENER FALLS 💀'}</h2>
    <div class="sub">${won
      ? 'The Emberroot detonated in a crown of sparks — and from its ash, green shoots. You win the run!'
      : `Your lantern gutters out on floor ${(run.at ? run.at.floor + 1 : 1)} of ${FLOORS}. The ember waits for the next gardener.`}</div>
    <div class="stats">
      <div class="stat"><b>${s.fights}</b>fights won</div>
      <div class="stat"><b>${s.detonations}</b>detonations</div>
      <div class="stat"><b>${s.biggestBlast}</b>biggest blast</div>
      <div class="stat"><b>${run.deck.length}</b>cards drafted</div>
      <div class="stat"><b>${s.turns}</b>turns</div>
    </div>
    <div><button class="bigbtn" id="btn-again">↻ &nbsp;NEW RUN</button></div>
  </div>`;
  $('#btn-again').onclick = handlers.onAgain;
}

export function showOverlay(title, bodyHtml) {
  const o = $('#overlay');
  o.innerHTML = `<h2>${title}</h2>${bodyHtml}
    <div><button class="skipbtn" id="ov-close">Close [Esc]</button></div>`;
  o.classList.remove('hidden');
  $('#ov-close').onclick = hideOverlay;
  o.onclick = (e) => { if (e.target === o) hideOverlay(); };
}

export function hideOverlay() { $('#overlay').classList.add('hidden'); }
export function overlayOpen() { return !$('#overlay').classList.contains('hidden'); }

let toastTimer = null;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2200);
}

/** Floating damage numbers + spark bursts over a combatant. */
export function playEvents(events) {
  const fx = $('#fx');
  for (const ev of events) {
    const el = ev.uid === 'hero'
      ? document.querySelector('#hero .sprite')
      : document.querySelector(`.foe[data-uid="${ev.uid}"] .sprite`);
    if (!el) continue;
    const stage = $('#stage').getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const scale = 1280 / stage.width;
    const x = (r.left - stage.left + r.width / 2) * scale;
    const y = (r.top - stage.top + r.height * 0.32) * scale;
    const foeEl = ev.uid === 'hero' ? null : document.querySelector(`.foe[data-uid="${ev.uid}"]`);
    if ((ev.type === 'dmg' || ev.type === 'hurt' || ev.type === 'boom') && foeEl) {
      foeEl.classList.add('shake', 'flash');
      setTimeout(() => foeEl.classList.remove('shake', 'flash'), 400);
    }
    const label = ev.type === 'boom' ? `💥 ${ev.amount}!`
      : ev.type === 'dmg' || ev.type === 'hurt' ? `-${ev.amount}`
      : ev.type === 'blocked' ? `🛡 blocked`
      : ev.type === 'plant' ? `🌱 +${ev.amount} Ember`
      : ev.type === 'heal' ? `+${ev.amount} ❤`
      : ev.type === 'block' ? `🛡 +${ev.amount}` : '';
    if (label) {
      const d = document.createElement('div');
      d.className = `floatnum ${ev.type === 'boom' ? 'boom' : ev.type === 'heal' ? 'heal' : ev.type === 'block' || ev.type === 'blocked' ? 'blockn' : 'dmg'}`;
      d.textContent = label;
      d.style.left = `${x + (Math.random() * 50 - 25)}px`;
      d.style.top = `${y}px`;
      fx.appendChild(d);
      setTimeout(() => d.remove(), 1200);
    }
    if (ev.type === 'boom') {
      for (let i = 0; i < 26; i++) {
        const s = document.createElement('div');
        s.className = 'spark';
        s.style.left = `${x}px`; s.style.top = `${y}px`;
        fx.appendChild(s);
        const ang = Math.random() * Math.PI * 2, dist = 70 + Math.random() * 150;
        s.animate([
          { transform: 'translate(0,0) scale(1)', opacity: 1 },
          { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist + 60}px) scale(.2)`, opacity: 0 },
        ], { duration: 750 + Math.random() * 350, easing: 'ease-out' });
        setTimeout(() => s.remove(), 1150);
      }
    }
  }
}
