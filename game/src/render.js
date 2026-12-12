// Rendering: every screen is an HTML string built from game state.
// main.js owns state and input; this module only draws.
import { CARDS, RARITY, RELICS } from './data.js';
import { cardDef, cardText, intentView } from './combat.js';
import { icon, creature, backdrop } from './art.js';
import { ROOM_META, nodeXY } from './map.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function topBar(run) {
  const relics = run.relics.map((id) => `<span class="relic-chip" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${icon(RELICS[id].icon, 18)} ${esc(RELICS[id].name)}</span>`).join('');
  return `<header class="topbar">
    <div class="brand">${icon('vortex', 26, '#8ff4ff')}<span>Tidebound Reliquary</span></div>
    <div class="stat hp">${icon('heart', 18, '#ff8fa3')} <b>${run.hp}</b>/${run.maxHp} HP</div>
    <div class="stat gold">${icon('coin', 18, '#f2c14e')} <b>${run.gold}</b> gold</div>
    <div class="stat">${icon('shell', 18, '#aef2ff')} Deck <b>${run.deck.length}</b></div>
    <div class="stat seed">Seed <b>${esc(run.seed)}</b></div>
    <div class="relics">${relics || '<span class="relic-chip dim">No relics yet</span>'}</div>
    <button class="mini" data-action="deck">View deck</button>
    <button class="mini" data-action="mute">${run.muted ? 'Unmute' : 'Mute'}</button>
  </header>`;
}

export function cardHTML(card, opts = {}) {
  const def = cardDef(card);
  const rarity = RARITY[def.rarity];
  const affordable = opts.affordable !== false;
  const tideReady = opts.tide !== undefined && cardFxTideAt(card) !== null && opts.tide >= cardFxTideAt(card);
  return `<button class="card rarity-${def.rarity} ${affordable ? '' : 'unaffordable'} ${tideReady ? 'tide-ready' : ''} ${opts.selected ? 'selected' : ''}"
      style="--rarity:${rarity.color}" ${opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : 'disabled'}
      aria-label="${esc(def.name)}${card.upgraded ? ' upgraded' : ''}, cost ${def.cost}. ${esc(cardText(card))}">
    <span class="cost" title="Energy cost">${def.cost}</span>
    ${opts.key ? `<span class="keyhint">${opts.key}</span>` : ''}
    <span class="card-name">${esc(def.name)}${card.upgraded ? '+' : ''}</span>
    <span class="card-art">${icon(def.icon, 52, rarity.color)}</span>
    <span class="card-type">${def.type} · ${rarity.label}</span>
    <span class="card-text">${esc(cardText(card))}</span>
    ${tideReady ? '<span class="tide-flag">TIDE READY</span>' : ''}
  </button>`;
}
function cardFxTideAt(card) {
  const d = CARDS[card.id];
  const fx = card.upgraded && d.upFx ? d.upFx : d.fx;
  return fx.tideAt !== undefined ? fx.tideAt : null;
}

function hpBar(hp, max, block) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span>${hp} / ${max} HP${block ? ` · ${block} Block` : ''}</span></div>`;
}

function enemyHTML(enemy, index, selected) {
  const intent = intentView(enemy);
  const dead = enemy.hp <= 0;
  const statuses = [
    enemy.weak ? `<span class="status weak">Weak ${enemy.weak}</span>` : '',
    enemy.vuln ? `<span class="status vuln">Vulnerable ${enemy.vuln}</span>` : '',
    enemy.strength ? `<span class="status str">Strength +${enemy.strength}</span>` : '',
    enemy.block ? `<span class="status blk">Block ${enemy.block}</span>` : '',
  ].join('');
  return `<div class="enemy ${dead ? 'dead' : ''} ${selected ? 'targeted' : ''}" data-action="target" data-index="${index}" role="button" tabindex="0"
      aria-label="${esc(enemy.name)}, ${enemy.hp} HP. Intent: ${esc(intent.label)} ${esc(intent.text)}">
    ${dead ? '<div class="intent gone">Defeated</div>' : `<div class="intent ${intent.danger >= 14 ? 'lethal' : ''}" title="Intent: what this enemy will do next">
      ${icon(intent.icon, 22, intent.danger >= 14 ? '#ff8fa3' : '#ffd27d')}<b>${esc(intent.text)}</b><span>${esc(intent.label)}</span></div>`}
    <div class="enemy-art">${creature(enemy.art, enemy.name)}${enemy.flash ? `<span class="flash">${esc(enemy.flash)}</span>` : ''}</div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    ${hpBar(Math.max(0, enemy.hp), enemy.maxHp, enemy.block)}
    <div class="statuses">${statuses}</div>
  </div>`;
}

function tideMeter(tide) {
  const pips = Array.from({ length: 9 }, (_, i) =>
    `<span class="pip ${i < tide ? 'on' : ''} ${i === 2 || i === 4 ? 'mark' : ''}"></span>`).join('');
  return `<div class="tide" title="Tide rises by 1 for every card you play and ebbs by 2 at end of turn. Tide cards grow stronger at Tide 3 and 5.">
    <div class="tide-label">${icon('wave', 20, '#8ff4ff')} TIDE <b>${tide}</b></div>
    <div class="pips">${pips}</div>
    <div class="tide-note">${tide >= 5 ? 'High tide — rare cards surge!' : tide >= 3 ? 'Tide cards are READY' : 'Play cards to raise the Tide'}</div>
  </div>`;
}

export function combatScreen(run) {
  const c = run.combat;
  const incoming = c.enemies.filter((e) => e.hp > 0).reduce((s, e) => s + intentView(e).danger, 0);
  const hand = c.hand.map((card, i) => cardHTML(card, {
    action: 'play', index: i, key: i + 1, tide: c.tide,
    affordable: cardDef(card).cost <= c.energy, selected: run.selectedCard === i,
  })).join('');
  return `<section class="screen combat">
    <div class="combat-head">
      <h2>${esc(run.roomTitle || 'Battle')} <span class="floor-tag">Floor ${run.floor} of 9 · Turn ${c.turn}</span></h2>
      <div class="incoming">${incoming ? `Incoming damage: <b>${incoming}</b> — you have <b>${c.block}</b> Block` : 'No attack incoming this turn'}</div>
    </div>
    <div class="arena">
      <div class="hero">
        <div class="enemy-art">${creature('diver', 'You, the relic diver')}</div>
        <div class="enemy-name">You — Relic Diver</div>
        ${hpBar(run.hp, run.maxHp, c.block)}
        <div class="statuses">
          ${c.block ? `<span class="status blk">Block ${c.block}</span>` : ''}
          ${c.frail ? `<span class="status weak">Frail ${c.frail}</span>` : ''}
          ${c.powers.map((p) => `<span class="status pow">${esc(p.replace('+', ' +'))}</span>`).join('')}
        </div>
      </div>
      <div class="enemies">${c.enemies.map((e, i) => enemyHTML(e, i, run.target === i)).join('')}</div>
    </div>
    <div class="combat-bottom">
      <div class="pile" title="Draw pile"><div class="pile-card">${icon('wave', 34, '#8ff4ff')}</div><b>${c.drawPile.length}</b><span>Draw pile</span></div>
      <div class="energy" title="Energy refills each turn">${icon('bubble', 30, '#f2c14e')}<b>${c.energy}</b><span>/ ${c.maxEnergy} Energy</span></div>
      ${tideMeter(c.tide)}
      <div class="hand">${hand || '<div class="empty-hand">Hand empty — end your turn.</div>'}</div>
      <div class="turn-box">
        <button class="end-turn" data-action="end-turn">End Turn <span class="keyhint">E</span></button>
        <div class="pile small" title="Discard pile"><b>${c.discard.length}</b><span>Discard</span></div>
        <div class="pile small" title="Exhausted cards"><b>${c.exhaust.length}</b><span>Exhaust</span></div>
      </div>
    </div>
    <div class="log">${c.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="hint">Click a card to play it on the highlighted enemy · click an enemy to target it · keys 1–5 play cards · E ends turn</div>
  </section>`;
}

export function mapScreen(run) {
  const { floors, byId } = run.map;
  let edges = '';
  for (const floor of floors) for (const node of floor) {
    const a = nodeXY(node);
    for (const id of node.next) {
      const b = nodeXY(byId[id]);
      const lit = run.visited.includes(node.id) && (run.current === id || run.visited.includes(id));
      const open = run.current === node.id && run.reachable.includes(id);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${lit ? 'lit' : ''} ${open ? 'open' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const floor of floors) for (const node of floor) {
    const { x, y } = nodeXY(node);
    const meta = ROOM_META[node.kind];
    const state = run.current === node.id ? 'current' : run.reachable.includes(node.id) ? 'open' : run.visited.includes(node.id) ? 'done' : 'locked';
    nodes += `<g class="node ${state}" data-action="${state === 'open' ? 'room' : ''}" data-id="${node.id}" transform="translate(${x},${y})" role="button" aria-label="${meta.label} room, floor ${node.floor}">
      <circle r="${node.kind === 'boss' ? 34 : 25}" style="--room:${meta.color}"/>
      <g transform="translate(-15,-15) scale(0.47)" stroke="${meta.color}" fill="none" stroke-width="5" stroke-linecap="round">${''}</g>
      <foreignObject x="-16" y="-16" width="32" height="32"><div xmlns="http://www.w3.org/1999/xhtml" class="node-icon">${icon(meta.icon, 32, meta.color)}</div></foreignObject>
      <text x="${node.lane === 2 ? -34 : 34}" y="5" class="node-label" style="text-anchor:${node.lane === 2 ? 'end' : 'start'}">${meta.label}</text>
      ${state === 'current' ? '<text y="-38" class="you-are">▼ YOU</text>' : ''}
    </g>`;
  }
  const legend = Object.entries(ROOM_META).filter(([k]) => k !== 'start')
    .map(([k, m]) => `<span class="legend-item">${icon(m.icon, 18, m.color)} ${m.label}</span>`).join('');
  return `<section class="screen map-screen">
    <div class="panel map-panel">
      <h2>The Sunken Temple — choose your next room</h2>
      <p class="sub">Three currents braid upward to the Ninth Keeper. Elites guard relics; rest, shop and event rooms keep a dive alive. Every route ends at the boss.</p>
      <svg class="map" viewBox="0 0 760 580" role="img" aria-label="Branching map of temple rooms ending at the boss">${edges}${nodes}</svg>
      <div class="legend">${legend}</div>
    </div>
    <aside class="panel side">
      <h3>Your dive so far</h3>
      <div class="kv"><span>Floor</span><b>${run.floor} / 9</b></div>
      <div class="kv"><span>Health</span><b>${run.hp} / ${run.maxHp}</b></div>
      <div class="kv"><span>Gold</span><b>${run.gold}</b></div>
      <div class="kv"><span>Deck</span><b>${run.deck.length} cards</b></div>
      <div class="kv"><span>Relics</span><b>${run.relics.length}</b></div>
      <h3>How the Tide works</h3>
      <p>Every card you play raises the <b>Tide by 1</b>; it ebbs 2 at end of turn. Cards marked
      <b>“If Tide ≥ 3…”</b> surge at high tide — play cheap cards first, then strike.</p>
      <p>Enemy <b>intents</b> above their heads show exactly what they will do. Block the big numbers.</p>
      ${run.message ? `<div class="message">${esc(run.message)}</div>` : ''}
    </aside>
  </section>`;
}

export function rewardScreen(run) {
  return `<section class="screen center-screen">
    <div class="panel wide">
      <h2>${icon('elite', 28, '#f2c14e')} Victory — choose 1 of 3 cards</h2>
      <p class="sub">You gain <b>${run.rewardGold} gold</b>${run.rewardRelic ? ` and the relic <b>${esc(RELICS[run.rewardRelic].name)}</b> (${esc(RELICS[run.rewardRelic].text)})` : ''}. Add one card to your deck, or skip to keep it lean.</p>
      <div class="choice-row">${run.rewardCards.map((card, i) => cardHTML(card, { action: 'reward', index: i })).join('')}</div>
      <button class="ghost" data-action="skip-reward">Skip — take only the gold</button>
    </div>
  </section>`;
}

export function shopScreen(run) {
  const items = run.shopStock.map((item, i) => {
    if (item.sold) return `<div class="shop-slot sold">Sold</div>`;
    if (item.kind === 'card') return `<div class="shop-slot">${cardHTML(item.card, { action: 'buy', index: i })}<div class="price">${icon('coin', 16, '#f2c14e')} ${item.price} gold</div></div>`;
    return `<div class="shop-slot"><button class="relic-card" data-action="buy" data-index="${i}">
      <span class="card-art">${icon(RELICS[item.relic].icon, 52, '#f2c14e')}</span>
      <span class="card-name">${esc(RELICS[item.relic].name)}</span>
      <span class="card-type">Relic</span><span class="card-text">${esc(RELICS[item.relic].text)}</span></button>
      <div class="price">${icon('coin', 16, '#f2c14e')} ${item.price} gold</div></div>`;
  }).join('');
  return `<section class="screen center-screen"><div class="panel wide">
    <h2>${icon('shop', 28, '#e8b4d8')} The Barnacle Bazaar</h2>
    <p class="sub">“No refunds, diver. The current takes all sales final.” You have <b>${run.gold} gold</b>.</p>
    <div class="choice-row">${items}</div>
    <div class="row-actions">
      <button class="ghost" data-action="remove-card" ${run.gold < 75 ? 'disabled' : ''}>Remove a card — 75 gold</button>
      <button class="primary" data-action="leave">Leave shop →</button>
    </div>
    ${run.message ? `<div class="message">${esc(run.message)}</div>` : ''}
  </div></section>`;
}

export function restScreen(run) {
  const upgradeable = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.upgraded);
  return `<section class="screen center-screen"><div class="panel wide">
    <h2>${icon('rest', 28, '#7fd4a8')} A Pocket of Still Water</h2>
    <p class="sub">Air bubbles from a crack in the temple floor. Rest, or hone one card against the coral.</p>
    <div class="choice-row two">
      <button class="big-choice" data-action="rest-heal">${icon('heart', 44, '#ff8fa3')}<b>Rest</b><span>Heal 30% of max HP (${Math.ceil(run.maxHp * 0.3)} HP). Now: ${run.hp}/${run.maxHp}</span></button>
      <div class="big-choice static">${icon('up', 44, '#7fd4a8')}<b>Upgrade a card</b><span>Pick one card below to upgrade it permanently.</span></div>
    </div>
    <div class="deck-grid">${upgradeable.slice(0, 8).map(({ c, i }) => cardHTML(c, { action: 'rest-upgrade', index: i })).join('') || '<p>Every card is already upgraded.</p>'}</div>
  </div></section>`;
}

export function eventScreen(run) {
  const ev = run.event;
  return `<section class="screen center-screen"><div class="panel wide event-panel">
    <div class="event-art">${icon(ev.art === 'shrine' ? 'shell' : ev.art === 'wreck' ? 'gate' : 'moon', 84, '#8ff4ff')}</div>
    <h2>${esc(ev.title)}</h2><p class="sub event-body">${esc(ev.body)}</p>
    <div class="event-choices">${ev.choices.map((ch, i) =>
      `<button class="event-choice" data-action="event" data-index="${i}"><b>${esc(ch.label)}</b><span>${esc(ch.detail)}</span></button>`).join('')}
    </div>
    ${run.message ? `<div class="message">${esc(run.message)}</div>` : ''}
  </div></section>`;
}

export function titleScreen(run) {
  return `<section class="screen title-screen">
    <div class="title-card">
      <div class="title-icon">${icon('vortex', 72, '#8ff4ff')}</div>
      <h1>Tidebound<br>Reliquary</h1>
      <p class="tagline">A roguelike deckbuilder beneath a drowned temple.<br>
      Build a deck of currents and coral, ride the <b>Tide</b> — every card you play
      raises it, and Tide cards surge at high water — and face the Ninth Keeper.</p>
      <div class="title-features">
        <span>${icon('battle', 18, '#e07a5f')} Branching 9-floor map</span>
        <span>${icon('sword', 18, '#ffd27d')} Telegraphed enemy intents</span>
        <span>${icon('wave', 18, '#8ff4ff')} Tide sequencing</span>
        <span>${icon('relic', 18, '#f2c14e')} Relics, shops, events</span>
      </div>
      <label class="seed-label">Run seed <input id="seed-input" value="${esc(run.seed)}" maxlength="24" aria-label="Run seed"></label>
      <div class="row-actions center">
        <button class="primary big" data-action="start">Begin the dive ↓</button>
        <button class="ghost" data-action="random-seed">Random seed</button>
        <button class="ghost" data-action="how">How to play</button>
      </div>
      ${run.showHow ? `<div class="how">
        <p><b>Combat:</b> 3 Energy per turn, draw 5. Click a card (or press 1–5) to play it on the targeted enemy; E ends your turn.
        Enemy intents show their next move — block lethal turns.</p>
        <p><b>Tide:</b> +1 per card played, −2 at end of turn. Sequence cheap cards first so Riptide, Maelstrom and Leviathan Call surge.</p>
        <p><b>The run:</b> pick rooms on the map — battles, elites (relics), rest, shop, events — then the boss on floor 9. Death ends the run; the seed replays it exactly.</p>
      </div>` : ''}
    </div>
  </section>`;
}

export function endScreen(run) {
  const won = run.screen === 'win';
  return `<section class="screen center-screen"><div class="panel wide end-panel">
    <div class="event-art">${icon(won ? 'relic' : 'shell', 84, won ? '#f2c14e' : '#8fb8c9')}</div>
    <h2>${won ? 'The Reliquary Opens' : 'The Temple Keeps You'}</h2>
    <p class="sub">${won
      ? 'The Ninth Keeper bows and the tide goes slack. Inside the reliquary: a single pearl, still warm, still listening.'
      : `Your light gutters out on floor ${run.floor}. The crabs will file your deck under “almost”.`}</p>
    <div class="end-stats">
      <div class="kv"><span>Seed</span><b>${esc(run.seed)}</b></div>
      <div class="kv"><span>Floor reached</span><b>${run.floor} / 9</b></div>
      <div class="kv"><span>Deck size</span><b>${run.deck.length} cards</b></div>
      <div class="kv"><span>Relics</span><b>${run.relics.length}</b></div>
      <div class="kv"><span>Gold</span><b>${run.gold}</b></div>
      <div class="kv"><span>Health</span><b>${run.hp} / ${run.maxHp}</b></div>
    </div>
    <div class="row-actions center">
      <button class="primary big" data-action="restart">Dive again (same seed)</button>
      <button class="ghost" data-action="new-seed">New seed</button>
    </div>
  </div></section>`;
}

export function deckOverlay(run) {
  const counts = {};
  for (const c of run.deck) { const k = c.id + (c.upgraded ? '+' : ''); counts[k] = (counts[k] || 0) + 1; }
  return `<div class="overlay" data-action="close-deck"><div class="panel wide deck-panel" data-stop="1">
    <h2>Your deck (${run.deck.length} cards)</h2>
    <div class="deck-grid">${run.deck.map((c) => cardHTML(c, {})).join('')}</div>
    <button class="primary" data-action="close-deck">Close</button>
  </div></div>`;
}

export function renderApp(run) {
  let body = '';
  if (run.screen === 'title') body = titleScreen(run);
  else if (run.screen === 'map') body = mapScreen(run);
  else if (run.screen === 'combat') body = combatScreen(run);
  else if (run.screen === 'reward') body = rewardScreen(run);
  else if (run.screen === 'shop') body = shopScreen(run);
  else if (run.screen === 'rest') body = restScreen(run);
  else if (run.screen === 'event') body = eventScreen(run);
  else body = endScreen(run);
  return `${backdrop()}<div class="stage">${run.screen === 'title' ? '' : topBar(run)}${body}${run.showDeck ? deckOverlay(run) : ''}</div>`;
}
