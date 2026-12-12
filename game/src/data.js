// Card, enemy and relic catalogues for Tidebound Reliquary.
// Card fields: cost (energy), type, rarity, text, and an effect descriptor the
// combat engine interprets. `tide` effects only fire at/above a Tide threshold:
// every card you play raises the Tide by 1, so sequencing is the core skill.

export const RARITY = {
  starter: { label: 'Starter', color: '#8fb8c9' },
  common: { label: 'Common', color: '#7fd4a8' },
  uncommon: { label: 'Uncommon', color: '#5ec8e6' },
  rare: { label: 'Rare', color: '#f2c14e' },
};

export const CARDS = {
  // --- starter deck ---
  harpoon: { name: 'Coral Harpoon', cost: 1, type: 'Attack', rarity: 'starter', icon: 'harpoon',
    text: 'Deal 6 damage.', fx: { dmg: 6 }, upText: 'Deal 9 damage.', upFx: { dmg: 9 } },
  shell: { name: 'Shell Guard', cost: 1, type: 'Skill', rarity: 'starter', icon: 'shell',
    text: 'Gain 5 Block.', fx: { block: 5 }, upText: 'Gain 8 Block.', upFx: { block: 8 } },
  surge: { name: 'First Surge', cost: 0, type: 'Skill', rarity: 'starter', icon: 'wave',
    text: 'Raise Tide +2. Draw 1.', fx: { tide: 2, draw: 1 }, upText: 'Raise Tide +3. Draw 1.', upFx: { tide: 3, draw: 1 } },
  // --- commons ---
  riptide: { name: 'Riptide', cost: 1, type: 'Attack', rarity: 'common', icon: 'vortex',
    text: 'Deal 6. If Tide ≥ 3, deal 12 and draw 1 instead.', fx: { dmg: 6, tideAt: 3, tideDmg: 12, tideDraw: 1 },
    upText: 'Deal 8. If Tide ≥ 3, deal 16 and draw 1 instead.', upFx: { dmg: 8, tideAt: 3, tideDmg: 16, tideDraw: 1 } },
  kelp: { name: 'Kelp Bindings', cost: 1, type: 'Skill', rarity: 'common', icon: 'kelp',
    text: 'Apply 2 Weak. Gain 4 Block.', fx: { weak: 2, block: 4 }, upText: 'Apply 3 Weak. Gain 6 Block.', upFx: { weak: 3, block: 6 } },
  reefwall: { name: 'Reef Wall', cost: 2, type: 'Skill', rarity: 'common', icon: 'reef',
    text: 'Gain 11 Block.', fx: { block: 11 }, upText: 'Gain 15 Block.', upFx: { block: 15 } },
  pearl: { name: 'Pearl Diver', cost: 1, type: 'Skill', rarity: 'common', icon: 'pearl',
    text: 'Draw 2 cards.', fx: { draw: 2 }, upText: 'Draw 3 cards.', upFx: { draw: 3 } },
  sting: { name: 'Anemone Sting', cost: 1, type: 'Attack', rarity: 'common', icon: 'anemone',
    text: 'Deal 4. Apply 2 Vulnerable.', fx: { dmg: 4, vuln: 2 }, upText: 'Deal 6. Apply 3 Vulnerable.', upFx: { dmg: 6, vuln: 3 } },
  undertow: { name: 'Undertow', cost: 1, type: 'Attack', rarity: 'common', icon: 'wave',
    text: 'Deal 5 to ALL enemies.', fx: { dmgAll: 5 }, upText: 'Deal 8 to ALL enemies.', upFx: { dmgAll: 8 } },
  breath: { name: 'Held Breath', cost: 0, type: 'Skill', rarity: 'common', icon: 'bubble',
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true }, upText: 'Gain 2 Energy. Exhaust.', upFx: { energy: 2, exhaust: true } },
  // --- uncommons ---
  maelstrom: { name: 'Maelstrom', cost: 2, type: 'Attack', rarity: 'uncommon', icon: 'vortex',
    text: 'Deal 9 to ALL. If Tide ≥ 4, deal 15 to ALL instead.', fx: { dmgAll: 9, tideAt: 4, tideDmgAll: 15 },
    upText: 'Deal 12 to ALL. If Tide ≥ 4, deal 20 to ALL instead.', upFx: { dmgAll: 12, tideAt: 4, tideDmgAll: 20 } },
  moonpool: { name: 'Moonpool', cost: 1, type: 'Power', rarity: 'uncommon', icon: 'moon',
    text: 'At the start of your turn, gain 3 Block.', fx: { power: 'moonpool' }, upText: 'At the start of your turn, gain 5 Block.', upFx: { power: 'moonpool+' } },
  barnacle: { name: 'Barnacle Skin', cost: 1, type: 'Power', rarity: 'uncommon', icon: 'shell',
    text: 'Whenever you gain Block, deal 2 damage to a random enemy.', fx: { power: 'barnacle' },
    upText: 'Whenever you gain Block, deal 4 damage to a random enemy.', upFx: { power: 'barnacle+' } },
  glassknife: { name: 'Glass Eel', cost: 1, type: 'Attack', rarity: 'uncommon', icon: 'eel',
    text: 'Deal 3 damage 3 times.', fx: { dmg: 3, hits: 3 }, upText: 'Deal 4 damage 3 times.', upFx: { dmg: 4, hits: 3 } },
  floodgate: { name: 'Floodgate', cost: 2, type: 'Skill', rarity: 'uncommon', icon: 'gate',
    text: 'Gain Block equal to 3 × Tide.', fx: { blockPerTide: 3 }, upText: 'Gain Block equal to 4 × Tide.', upFx: { blockPerTide: 4 } },
  lantern: { name: 'Angler Lantern', cost: 1, type: 'Skill', rarity: 'uncommon', icon: 'lantern',
    text: 'Draw 2. If Tide ≥ 2, gain 1 Energy.', fx: { draw: 2, tideAt: 2, tideEnergy: 1 },
    upText: 'Draw 3. If Tide ≥ 2, gain 1 Energy.', upFx: { draw: 3, tideAt: 2, tideEnergy: 1 } },
  // --- rares ---
  leviathan: { name: 'Leviathan Call', cost: 3, type: 'Attack', rarity: 'rare', icon: 'leviathan',
    text: 'Deal 24. If Tide ≥ 5, deal 40 and heal 6 instead.', fx: { dmg: 24, tideAt: 5, tideDmg: 40, tideHeal: 6 },
    upText: 'Deal 30. If Tide ≥ 5, deal 52 and heal 8 instead.', upFx: { dmg: 30, tideAt: 5, tideDmg: 52, tideHeal: 8 } },
  reliquary: { name: 'Sunken Reliquary', cost: 2, type: 'Power', rarity: 'rare', icon: 'relic',
    text: 'Tide no longer falls at end of turn. Draw +1 each turn.', fx: { power: 'reliquary' },
    upText: 'Tide no longer falls. Draw +1 each turn. Gain 1 Energy now.', upFx: { power: 'reliquary', energy: 1 } },
  tsunami: { name: 'Ninth Wave', cost: 2, type: 'Attack', rarity: 'rare', icon: 'wave',
    text: 'Deal damage equal to 4 × Tide to ALL enemies.', fx: { dmgAllPerTide: 4 },
    upText: 'Deal damage equal to 6 × Tide to ALL enemies.', upFx: { dmgAllPerTide: 6 } },
  secondheart: { name: 'Second Heart', cost: 1, type: 'Skill', rarity: 'rare', icon: 'heart',
    text: 'Heal 10. Exhaust.', fx: { heal: 10, exhaust: true }, upText: 'Heal 16. Exhaust.', upFx: { heal: 16, exhaust: true } },
};

export const STARTER_DECK = ['harpoon', 'harpoon', 'harpoon', 'harpoon', 'shell', 'shell', 'shell', 'shell', 'surge', 'riptide'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// Enemy intents are telegraphed: attack N, block, buff, debuff, summon or charge.
export const ENEMIES = {
  crab: { name: 'Reefback Crab', hp: 34, art: 'crab', tier: 1,
    moves: [{ kind: 'attack', n: 7, label: 'Claw Snap' }, { kind: 'block', n: 8, label: 'Shell Up' }, { kind: 'attack', n: 10, label: 'Crush' }] },
  jelly: { name: 'Lantern Jelly', hp: 28, art: 'jelly', tier: 1,
    moves: [{ kind: 'attack', n: 6, label: 'Sting Drift' }, { kind: 'debuff', n: 1, label: 'Numbing Pulse' }, { kind: 'attack', n: 9, label: 'Bloom Burst' }] },
  eel: { name: 'Glass Eel', hp: 30, art: 'eel', tier: 1,
    moves: [{ kind: 'attack', n: 4, hits: 2, label: 'Twin Bite' }, { kind: 'attack', n: 11, label: 'Lunge' }, { kind: 'buff', n: 2, label: 'Coil' }] },
  acolyte: { name: 'Drowned Acolyte', hp: 42, art: 'acolyte', tier: 2,
    moves: [{ kind: 'attack', n: 9, label: 'Bell Toll' }, { kind: 'debuff', n: 2, label: 'Cold Litany' }, { kind: 'attack', n: 14, label: 'Drown' }] },
  turtle: { name: 'Temple Turtle', hp: 58, art: 'turtle', tier: 2,
    moves: [{ kind: 'block', n: 14, label: 'Temple Shell' }, { kind: 'attack', n: 12, label: 'Slow Ram' }, { kind: 'buff', n: 3, label: 'Ancient Patience' }] },
  siren: { name: 'Choir Siren', hp: 46, art: 'siren', tier: 2,
    moves: [{ kind: 'attack', n: 8, hits: 2, label: 'Harmony' }, { kind: 'debuff', n: 1, label: 'Lullaby' }, { kind: 'attack', n: 16, label: 'Crescendo' }] },
  warden: { name: 'Coral Warden', hp: 92, art: 'warden', tier: 3, elite: true,
    moves: [{ kind: 'attack', n: 15, label: 'Reef Spear' }, { kind: 'block', n: 16, label: 'Living Wall' }, { kind: 'attack', n: 9, hits: 3, label: 'Coral Barrage' }, { kind: 'buff', n: 3, label: 'Root Deep' }] },
  leviathanBoss: { name: 'The Ninth Keeper', hp: 168, art: 'boss', tier: 4, boss: true,
    moves: [{ kind: 'attack', n: 17, label: 'Keeper\u2019s Toll' }, { kind: 'debuff', n: 2, label: 'Pressure of the Deep' },
      { kind: 'attack', n: 11, hits: 2, label: 'Twin Currents' }, { kind: 'charge', n: 28, label: 'The Ninth Wave gathers…' },
      { kind: 'attack', n: 28, label: 'NINTH WAVE' }, { kind: 'block', n: 20, label: 'Reliquary Veil' }] },
};

export const RELICS = {
  tidepearl: { name: 'Tide Pearl', icon: 'pearl', text: 'Start each combat with Tide 2.' },
  brasslung: { name: 'Brass Lung', icon: 'bubble', text: '+1 Energy on your first turn of each combat.' },
  coralheart: { name: 'Coral Heart', icon: 'heart', text: 'Heal 4 after each combat. Max HP +10.' },
  barnaclecharm: { name: 'Barnacle Charm', icon: 'shell', text: 'Start each combat with 8 Block.' },
  mooncompass: { name: 'Moon Compass', icon: 'moon', text: 'Draw +1 card on your first turn of each combat.' },
  gildedhook: { name: 'Gilded Hook', icon: 'harpoon', text: 'Gain 40% more gold. Shop prices −20%.' },
};

export const EVENTS = [
  { id: 'shrine', title: 'The Listening Shrine', art: 'shrine',
    body: 'A stone ear the size of a door. The water here is perfectly still, and something on the other side is holding its breath with you.',
    choices: [
      { label: 'Whisper a secret', detail: 'Lose 6 HP. Gain a rare card.', fx: 'secret' },
      { label: 'Press your palm to the stone', detail: 'Heal 12 HP.', fx: 'heal' },
      { label: 'Leave quietly', detail: 'Nothing happens.', fx: 'leave' },
    ] },
  { id: 'wreck', title: 'A Cartographer\u2019s Wreck', art: 'wreck',
    body: 'Charts in oilskin tubes, a brass lung still ticking, and a strongbox the crabs have not yet opened.',
    choices: [
      { label: 'Take the brass lung', detail: 'Gain a relic.', fx: 'relic' },
      { label: 'Force the strongbox', detail: 'Gain 90 gold. Take 8 damage.', fx: 'gold' },
      { label: 'Study the charts', detail: 'Upgrade a random card.', fx: 'upgrade' },
    ] },
  { id: 'pool', title: 'The Moonpool', art: 'moon',
    body: 'Silver water that reflects a sky you cannot see. Your reflection is a half-second slow, and it is smiling first.',
    choices: [
      { label: 'Drink', detail: 'Max HP +8, heal 8.', fx: 'maxhp' },
      { label: 'Dunk your deck', detail: 'Remove a random starter card.', fx: 'thin' },
      { label: 'Walk on', detail: 'Nothing happens.', fx: 'leave' },
    ] },
];
