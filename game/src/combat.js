// Combat engine: pure state transitions for one fight. The UI in main.js
// renders this state; nothing here touches the DOM.
import { CARDS, ENEMIES } from './data.js';

let uid = 1;
export function makeCard(id, upgraded = false) { return { uid: uid++, id, upgraded }; }
export function cardDef(card) { return CARDS[card.id]; }
export function cardFx(card) { const d = CARDS[card.id]; return card.upgraded && d.upFx ? d.upFx : d.fx; }
export function cardText(card) { const d = CARDS[card.id]; return card.upgraded && d.upText ? d.upText : d.text; }

export function makeEnemy(id, rng, floorScale = 0) {
  const def = ENEMIES[id];
  const hp = def.hp + floorScale * 3 + rng.int(0, 6);
  return {
    id, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
    weak: 0, vuln: 0, strength: 0, moveIndex: rng.int(0, def.moves.length - 1),
    intent: null, flash: '',
  };
}

export function rollIntent(enemy) {
  const def = ENEMIES[enemy.id];
  enemy.intent = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex += 1;
  return enemy.intent;
}

export function intentView(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: 'event', text: '?', label: '' };
  if (m.kind === 'attack') {
    const per = Math.max(0, m.n + enemy.strength - (enemy.weak > 0 ? Math.ceil((m.n + enemy.strength) * 0.25) : 0));
    return { icon: 'sword', text: m.hits ? `${per}×${m.hits}` : `${per}`, label: m.label, danger: per * (m.hits || 1) };
  }
  if (m.kind === 'block') return { icon: 'shield', text: `${m.n}`, label: m.label, danger: 0 };
  if (m.kind === 'buff') return { icon: 'up', text: `+${m.n} STR`, label: m.label, danger: 0 };
  if (m.kind === 'debuff') return { icon: 'down', text: 'Hex', label: m.label, danger: 0 };
  if (m.kind === 'charge') return { icon: 'vortex', text: `${m.n}!`, label: m.label, danger: m.n };
  return { icon: 'event', text: '?', label: m.label, danger: 0 };
}

export function newCombat(run, enemyIds) {
  const rng = run.rng;
  const combat = {
    enemies: enemyIds.map((id) => makeEnemy(id, rng, run.floor)),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, tide: run.relics.includes('tidepearl') ? 2 : 0,
    block: run.relics.includes('barnaclecharm') ? 8 : 0,
    powers: [], turn: 1, log: [], over: false, won: false, frail: 0,
  };
  if (run.relics.includes('brasslung')) combat.energy += 1;
  drawCards(run, combat, 5 + (run.relics.includes('mooncompass') ? 1 : 0));
  for (const e of combat.enemies) rollIntent(e);
  log(combat, `The ${combat.enemies.map((e) => e.name).join(' and ')} stir${combat.enemies.length > 1 ? '' : 's'} in the dark.`);
  return combat;
}

export function log(combat, text) {
  combat.log.unshift(text);
  combat.log = combat.log.slice(0, 6);
}

export function drawCards(run, combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) return;
      combat.drawPile = run.rng.shuffle(combat.discard);
      combat.discard = [];
      log(combat, 'Discard reshuffled into the draw pile.');
    }
    if (combat.hand.length < 10) combat.hand.push(combat.drawPile.pop());
  }
}

function damageEnemy(run, combat, enemy, amount, source) {
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = dealt > 0 ? `-${dealt}` : 'Blocked';
  log(combat, `${source} hits ${enemy.name} for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
  return dealt;
}

function gainBlock(run, combat, amount) {
  const gained = combat.frail > 0 ? Math.floor(amount * 0.75) : amount;
  combat.block += gained;
  log(combat, `You gain ${gained} Block.`);
  for (const p of combat.powers) {
    if (p.startsWith('barnacle')) {
      const alive = combat.enemies.filter((e) => e.hp > 0);
      if (alive.length) damageEnemy(run, combat, run.rng.pick(alive), p.endsWith('+') ? 4 : 2, 'Barnacle Skin');
    }
  }
}

export function playCard(run, combat, handIndex, targetIndex) {
  const card = combat.hand[handIndex];
  if (!card || combat.over) return { ok: false, why: 'No card.' };
  const def = cardDef(card); const fx = cardFx(card);
  if (def.cost > combat.energy) return { ok: false, why: 'Not enough Energy.' };
  const alive = combat.enemies.filter((e) => e.hp > 0);
  let target = combat.enemies[targetIndex];
  if (!target || target.hp <= 0) target = alive[0];
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  const tideBefore = combat.tide;
  const tideOn = fx.tideAt !== undefined && tideBefore >= fx.tideAt;
  log(combat, `You play ${def.name}${card.upgraded ? '+' : ''}${tideOn ? ' — the Tide answers!' : ''}.`);
  const hits = fx.hits || 1;
  if (fx.dmg) for (let i = 0; i < hits; i++) if (target.hp > 0) damageEnemy(run, combat, target, tideOn && fx.tideDmg ? fx.tideDmg : fx.dmg, def.name);
  if (fx.dmgAll || fx.dmgAllPerTide) {
    const base = fx.dmgAllPerTide ? fx.dmgAllPerTide * tideBefore : (tideOn && fx.tideDmgAll ? fx.tideDmgAll : fx.dmgAll);
    for (const e of [...combat.enemies]) if (e.hp > 0) damageEnemy(run, combat, e, base, def.name);
  }
  if (fx.block) gainBlock(run, combat, fx.block);
  if (fx.blockPerTide) gainBlock(run, combat, fx.blockPerTide * tideBefore);
  if (fx.weak && target.hp > 0) { target.weak += fx.weak; log(combat, `${target.name} is Weak (${target.weak}).`); }
  if (fx.vuln && target.hp > 0) { target.vuln += fx.vuln; log(combat, `${target.name} is Vulnerable (${target.vuln}).`); }
  if (fx.draw) drawCards(run, combat, fx.draw);
  if (tideOn && fx.tideDraw) drawCards(run, combat, fx.tideDraw);
  if (fx.energy) combat.energy += fx.energy;
  if (tideOn && fx.tideEnergy) combat.energy += fx.tideEnergy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); log(combat, `You heal ${fx.heal} HP.`); }
  if (tideOn && fx.tideHeal) { run.hp = Math.min(run.maxHp, run.hp + fx.tideHeal); log(combat, `The Tide mends you for ${fx.tideHeal}.`); }
  if (fx.power) { combat.powers.push(fx.power); log(combat, `${def.name} settles over the fight.`); }
  if (fx.tide) combat.tide = Math.min(9, combat.tide + fx.tide);
  combat.tide = Math.min(9, combat.tide + 1); // every card played raises the Tide
  (fx.exhaust || def.type === 'Power' ? combat.exhaust : combat.discard).push(card);
  checkEnd(run, combat);
  return { ok: true, tideOn };
}

export function checkEnd(run, combat) {
  if (combat.enemies.every((e) => e.hp <= 0)) { combat.over = true; combat.won = true; }
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
  return combat.over;
}

export function endTurn(run, combat) {
  if (combat.over) return;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    const m = enemy.intent;
    enemy.block = 0;
    if (m.kind === 'attack') {
      const hits = m.hits || 1;
      for (let i = 0; i < hits; i++) {
        let dmg = m.n + enemy.strength;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        const blocked = Math.min(combat.block, dmg);
        combat.block -= blocked;
        const dealt = dmg - blocked;
        run.hp -= dealt;
        log(combat, `${enemy.name} uses ${m.label}: ${dealt} damage${blocked ? ` (${blocked} blocked)` : ''}.`);
        if (run.hp <= 0) break;
      }
    } else if (m.kind === 'block') { enemy.block += m.n; log(combat, `${enemy.name} gains ${m.n} Block (${m.label}).`); }
    else if (m.kind === 'buff') { enemy.strength += m.n; log(combat, `${enemy.name} gains +${m.n} Strength.`); }
    else if (m.kind === 'debuff') { combat.frail += m.n; log(combat, `${enemy.name}: ${m.label}. Your Block is frail.`); }
    else if (m.kind === 'charge') log(combat, `${enemy.name} is gathering the Ninth Wave… Block now!`);
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    rollIntent(enemy);
    if (checkEnd(run, combat)) return;
  }
  combat.turn += 1;
  combat.energy = combat.maxEnergy;
  combat.block = 0;
  if (combat.frail > 0) combat.frail -= 1;
  if (!combat.powers.includes('reliquary')) combat.tide = Math.max(0, combat.tide - 2);
  for (const p of combat.powers) if (p.startsWith('moonpool')) gainBlock(run, combat, p.endsWith('+') ? 5 : 3);
  drawCards(run, combat, 5 + (combat.powers.includes('reliquary') ? 1 : 0));
  log(combat, `Turn ${combat.turn}. The Tide ${combat.powers.includes('reliquary') ? 'holds' : 'ebbs'} at ${combat.tide}.`);
}
