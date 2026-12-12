// Tidebound Reliquary — run controller. Owns state, routes between screens
// (title → map → combat/reward/shop/rest/event → boss → win/lose), input,
// and the deterministic ?shot= staging used for screenshots.
import { Rng } from './rng.js';
import { CARDS, STARTER_DECK, REWARD_POOL, RELICS, EVENTS } from './data.js';
import { buildMap } from './map.js';
import { makeCard, newCombat, playCard, endTurn } from './combat.js';
import { renderApp } from './render.js';
import { sfx, setMuted } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);

function newRun(seed) {
  const rng = new Rng(seed);
  const map = buildMap(rng);
  return {
    seed, rng, map, screen: 'title', showHow: false, showDeck: false, muted: false,
    hp: 72, maxHp: 72, gold: 99, floor: 0,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], current: 'start', visited: ['start'],
    reachable: map.byId.start.next, combat: null, target: 0, selectedCard: -1,
    roomTitle: '', rewardCards: [], rewardGold: 0, rewardRelic: null,
    shopStock: [], event: null, message: '', pendingKind: null,
  };
}

let run = newRun(params.get('seed') || 'tidebound-7');

function draw() { app.innerHTML = renderApp(run); }

function startRun(seed) {
  const keepMuted = run.muted;
  run = newRun(seed || run.seed);
  run.muted = keepMuted;
  run.screen = 'map';
  run.message = 'Choose a glowing room to begin the dive.';
  draw();
}

function goMap(message = '') {
  run.screen = 'map';
  run.combat = null;
  run.message = message;
  run.reachable = run.map.byId[run.current].next;
  draw();
}

function enterRoom(id) {
  const node = run.map.byId[id];
  if (!node || !run.reachable.includes(id)) return;
  run.current = id;
  run.visited.push(id);
  run.floor = node.floor;
  run.pendingKind = node.kind;
  run.message = '';
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startCombat(node.kind);
  else if (node.kind === 'shop') openShop();
  else if (node.kind === 'rest') { run.screen = 'rest'; draw(); }
  else if (node.kind === 'event') { run.event = run.rng.pick(EVENTS); run.screen = 'event'; draw(); }
}

function enemyPack(kind) {
  const rng = run.rng;
  if (kind === 'boss') return ['leviathanBoss'];
  if (kind === 'elite') return [rng.pick(['warden', 'warden', 'siren'])].concat(run.floor > 5 ? ['jelly'] : []);
  const tier1 = ['crab', 'jelly', 'eel'];
  const tier2 = ['acolyte', 'turtle', 'siren'];
  if (run.floor <= 2) return rng.sample(tier1, rng.int(1, 2));
  if (run.floor <= 5) return [rng.pick(tier2), rng.pick(tier1)];
  return rng.sample([...tier2, ...tier1], 2);
}

function startCombat(kind) {
  run.roomTitle = kind === 'boss' ? 'Boss — The Ninth Keeper'
    : kind === 'elite' ? 'Elite — Guardian of the Deep' : 'Battle in the Sunken Temple';
  run.combat = newCombat(run, enemyPack(kind));
  run.target = 0;
  run.screen = 'combat';
  draw();
}

function afterCombat() {
  const kind = run.pendingKind;
  if (!run.combat.won) { run.screen = 'lose'; sfx.lose(); draw(); return; }
  sfx.win();
  if (kind === 'boss') { run.screen = 'win'; draw(); return; }
  if (run.relics.includes('coralheart')) run.hp = Math.min(run.maxHp, run.hp + 4);
  const goldBase = kind === 'elite' ? run.rng.int(55, 80) : run.rng.int(22, 42);
  run.rewardGold = Math.round(goldBase * (run.relics.includes('gildedhook') ? 1.4 : 1));
  run.gold += run.rewardGold;
  run.rewardRelic = null;
  if (kind === 'elite') {
    const unowned = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
    if (unowned.length) { run.rewardRelic = run.rng.pick(unowned); gainRelic(run.rewardRelic); }
  }
  const pool = REWARD_POOL.filter((id) => kind === 'elite' || CARDS[id].rarity !== 'rare' || run.rng.next() < 0.35);
  run.rewardCards = run.rng.sample(pool, 3).map((id) => makeCard(id));
  run.screen = 'reward';
  draw();
}

function gainRelic(id) {
  if (run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'coralheart') { run.maxHp += 10; run.hp += 10; }
}

function openShop() {
  const discount = run.relics.includes('gildedhook') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = run.rng.sample(REWARD_POOL, 3).map((id) => ({
    kind: 'card', card: makeCard(id), sold: false,
    price: price(CARDS[id].rarity === 'rare' ? 175 : CARDS[id].rarity === 'uncommon' ? 105 : 65),
  }));
  const unowned = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  const relicItem = unowned.length
    ? [{ kind: 'relic', relic: run.rng.pick(unowned), sold: false, price: price(160) }] : [];
  run.shopStock = [...cards, ...relicItem];
  run.screen = 'shop';
  draw();
}

function resolveEvent(choice) {
  const fx = choice.fx;
  let message = 'You move on, deeper.';
  if (fx === 'secret') {
    run.hp = Math.max(1, run.hp - 6);
    const rare = run.rng.pick(REWARD_POOL.filter((id) => CARDS[id].rarity === 'rare'));
    run.deck.push(makeCard(rare));
    message = `The shrine takes its toll. You learn ${CARDS[rare].name}.`;
  } else if (fx === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 12); message = 'Warmth spreads through your suit. +12 HP.'; }
  else if (fx === 'relic') {
    const unowned = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
    if (unowned.length) { const id = run.rng.pick(unowned); gainRelic(id); message = `You take the ${RELICS[id].name}.`; }
    else { run.gold += 60; message = 'You already carry its twin; you take 60 gold instead.'; }
  } else if (fx === 'gold') { run.gold += 90; run.hp = Math.max(1, run.hp - 8); message = '+90 gold, −8 HP. Worth it. Probably.'; }
  else if (fx === 'upgrade') {
    const candidates = run.deck.filter((c) => !c.upgraded);
    if (candidates.length) { const c = run.rng.pick(candidates); c.upgraded = true; message = `${CARDS[c.id].name} is upgraded.`; }
  } else if (fx === 'maxhp') { run.maxHp += 8; run.hp += 8; message = 'Max HP +8. Your reflection nods approvingly.'; }
  else if (fx === 'thin') {
    const idx = run.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
    if (idx >= 0) { const [gone] = run.deck.splice(idx, 1); message = `${CARDS[gone.id].name} dissolves into silver water.`; }
  }
  goMap(message);
}

const actions = {
  start() {
    const input = document.getElementById('seed-input');
    startRun(input && input.value.trim() ? input.value.trim() : run.seed);
  },
  'random-seed'() { run.seed = `dive-${Math.floor(Math.random() * 90000 + 10000)}`; draw(); },
  how() { run.showHow = !run.showHow; draw(); },
  restart() { startRun(run.seed); },
  'new-seed'() { run = newRun(`dive-${Math.floor(Math.random() * 90000 + 10000)}`); draw(); },
  mute() { run.muted = !run.muted; setMuted(run.muted); draw(); },
  deck() { run.showDeck = true; draw(); },
  'close-deck'() { run.showDeck = false; draw(); },
  room(el) { enterRoom(el.dataset.id); },
  target(el) {
    const i = Number(el.dataset.index);
    if (run.combat && run.combat.enemies[i] && run.combat.enemies[i].hp > 0) { run.target = i; draw(); }
  },
  play(el) { playAt(Number(el.dataset.index)); },
  'end-turn'() {
    if (run.screen !== 'combat' || run.combat.over) return;
    const hpBefore = run.hp;
    endTurn(run, run.combat);
    if (run.hp < hpBefore) sfx.hurt();
    run.target = Math.max(0, run.combat.enemies.findIndex((e) => e.hp > 0));
    if (run.combat.over) afterCombat(); else draw();
  },
  reward(el) {
    const card = run.rewardCards[Number(el.dataset.index)];
    if (card) { run.deck.push(card); sfx.coin(); goMap(`${CARDS[card.id].name} added to your deck.`); }
  },
  'skip-reward'() { goMap('You leave the spoils to the crabs.'); },
  buy(el) {
    const item = run.shopStock[Number(el.dataset.index)];
    if (!item || item.sold) return;
    if (run.gold < item.price) { run.message = 'Not enough gold.'; draw(); return; }
    run.gold -= item.price;
    item.sold = true;
    if (item.kind === 'card') { run.deck.push(item.card); run.message = `${CARDS[item.card.id].name} added to your deck.`; }
    else { gainRelic(item.relic); run.message = `You take the ${RELICS[item.relic].name}.`; }
    sfx.coin(); draw();
  },
  'remove-card'() {
    if (run.gold < 75) return;
    const idx = run.deck.findIndex((c) => CARDS[c.id].rarity === 'starter' && !c.upgraded);
    if (idx < 0) { run.message = 'No starter card left to remove.'; draw(); return; }
    run.gold -= 75;
    const [gone] = run.deck.splice(idx, 1);
    run.message = `${CARDS[gone.id].name} removed from your deck.`;
    draw();
  },
  leave() { goMap('The bazaar fades behind you.'); },
  'rest-heal'() {
    const amount = Math.ceil(run.maxHp * 0.3);
    run.hp = Math.min(run.maxHp, run.hp + amount);
    goMap(`You rest and recover ${amount} HP.`);
  },
  'rest-upgrade'(el) {
    const card = run.deck[Number(el.dataset.index)];
    if (card && !card.upgraded) { card.upgraded = true; goMap(`${CARDS[card.id].name} upgraded to ${CARDS[card.id].name}+.`); }
  },
  event(el) { resolveEvent(run.event.choices[Number(el.dataset.index)]); },
};

function playAt(index) {
  if (run.screen !== 'combat' || !run.combat || run.combat.over) return;
  const card = run.combat.hand[index];
  if (!card) return;
  const result = playCard(run, run.combat, index, run.target);
  if (!result.ok) { run.selectedCard = index; draw(); return; }
  sfx.card();
  if (result.tideOn) sfx.tide();
  run.selectedCard = -1;
  if (run.combat.enemies[run.target] && run.combat.enemies[run.target].hp <= 0) {
    run.target = Math.max(0, run.combat.enemies.findIndex((e) => e.hp > 0));
  }
  if (run.combat.over) setTimeout(afterCombat, 650);
  draw();
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  if (el.dataset.action === 'close-deck' && event.target.closest('[data-stop]') && !event.target.closest('button')) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});
document.addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') { if (event.key === 'Enter') actions.start(); return; }
  if (run.screen === 'combat') {
    if (event.key >= '1' && event.key <= '9') playAt(Number(event.key) - 1);
    else if (event.key.toLowerCase() === 'e') actions['end-turn']();
  } else if (run.screen === 'title' && event.key === 'Enter') actions.start();
});

// ---- Deterministic screenshot staging (?shot=combat|map|reward|boss) ----
// These build real game states through the same code paths as play, then
// render them; screenshots are genuine renders of the game.
function stageShot(name) {
  startRun('tidebound-7');
  if (name === 'map') {
    // Walk a plausible route so visited/current/reachable all show.
    const route = ['f1l1', 'f2l1', 'f3l2'];
    for (const id of route) {
      if (run.map.byId[id] && run.reachable.includes(id)) {
        run.current = id; run.visited.push(id); run.floor = run.map.byId[id].floor;
        run.reachable = run.map.byId[id].next;
      }
    }
    run.hp = 58; run.gold = 164;
    run.deck.push(makeCard('riptide'), makeCard('maelstrom'), makeCard('kelp', true));
    gainRelic('tidepearl');
    run.screen = 'map';
    run.message = 'Elite ahead on the left current — its relic would suit your Tide deck.';
    draw();
    return;
  }
  if (name === 'reward') {
    run.floor = 3; run.hp = 54; run.gold = 187;
    run.deck.push(makeCard('riptide'), makeCard('kelp'));
    gainRelic('tidepearl');
    run.rewardGold = 38; run.rewardRelic = null;
    run.rewardCards = [makeCard('maelstrom'), makeCard('leviathan'), makeCard('moonpool')];
    run.screen = 'reward';
    draw();
    return;
  }
  // combat and boss share staging; boss swaps in the Keeper at high tide.
  const boss = name === 'boss';
  run.floor = boss ? 9 : 4;
  run.hp = boss ? 61 : 58;
  run.gold = boss ? 212 : 164;
  run.deck.push(makeCard('maelstrom'), makeCard('lantern'), makeCard('floodgate'), makeCard('glassknife'));
  gainRelic('tidepearl'); gainRelic('barnaclecharm');
  run.pendingKind = boss ? 'boss' : 'battle';
  run.roomTitle = boss ? 'Boss — The Ninth Keeper' : 'Battle in the Sunken Temple';
  run.combat = newCombat(run, boss ? ['leviathanBoss'] : ['acolyte', 'jelly']);
  const c = run.combat;
  c.hand = boss
    ? [makeCard('surge'), makeCard('riptide'), makeCard('floodgate'), makeCard('leviathan'), makeCard('shell', true)]
    : [makeCard('harpoon'), makeCard('riptide'), makeCard('kelp'), makeCard('lantern'), makeCard('shell')];
  c.tide = boss ? 5 : 3;
  c.energy = 3; c.block = boss ? 14 : 9; c.turn = boss ? 6 : 3;
  c.discard = [makeCard('harpoon'), makeCard('shell'), makeCard('surge')];
  if (boss) { c.enemies[0].hp = 112; c.enemies[0].intent = { kind: 'charge', n: 28, label: 'The Ninth Wave gathers…' }; }
  else { c.enemies[0].hp = 31; c.enemies[0].vuln = 2; c.enemies[1].hp = 19; c.enemies[1].weak = 1; }
  c.log = boss
    ? ['The Ninth Keeper is gathering the Ninth Wave… Block now!', 'Riptide — the Tide answers!', 'You gain 14 Block.']
    : ['Lantern Jelly: Numbing Pulse. Your Block is frail.', 'You play Riptide — the Tide answers!', 'Riptide hits Drowned Acolyte for 18 (0 blocked).'];
  run.target = 0;
  run.screen = 'combat';
  draw();
}

const shot = params.get('shot');
if (shot) stageShot(shot); else draw();
