// Branching room map: 3 lanes, 9 floors, converging on the boss chamber.
// Node kinds: battle / elite / rest / shop / event / boss. Edges only ever go
// one floor up and at most one lane sideways, so every route is readable.

export const ROOM_META = {
  battle: { label: 'Battle', icon: 'battle', color: '#e07a5f' },
  elite: { label: 'Elite', icon: 'elite', color: '#f2c14e' },
  rest: { label: 'Rest', icon: 'rest', color: '#7fd4a8' },
  shop: { label: 'Shop', icon: 'shop', color: '#e8b4d8' },
  event: { label: 'Event', icon: 'event', color: '#5ec8e6' },
  boss: { label: 'Boss', icon: 'boss', color: '#ff5d73' },
  start: { label: 'Dive', icon: 'wave', color: '#aef2ff' },
};

const FLOOR_KINDS = [
  ['battle', 'battle', 'event'],
  ['battle', 'event', 'battle'],
  ['shop', 'battle', 'elite'],
  ['battle', 'rest', 'battle'],
  ['elite', 'battle', 'event'],
  ['rest', 'shop', 'battle'],
  ['battle', 'elite', 'rest'],
  ['rest', 'battle', 'shop'],
];

export function buildMap(rng) {
  const floors = [];
  floors.push([{ id: 'start', kind: 'start', lane: 1, floor: 0, next: [] }]);
  FLOOR_KINDS.forEach((kinds, i) => {
    const shuffled = rng.shuffle(kinds);
    floors.push(shuffled.map((kind, lane) => ({ id: `f${i + 1}l${lane}`, kind, lane, floor: i + 1, next: [] })));
  });
  floors.push([{ id: 'boss', kind: 'boss', lane: 1, floor: 9, next: [] }]);
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const targets = floors[f + 1].filter((t) => Math.abs(t.lane - node.lane) <= 1);
      node.next = targets.map((t) => t.id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const target of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(target.id))) {
        const nearest = floors[f].reduce((a, b) => (Math.abs(b.lane - target.lane) < Math.abs(a.lane - target.lane) ? b : a));
        nearest.next.push(target.id);
      }
    }
  }
  const byId = {};
  for (const floor of floors) for (const node of floor) byId[node.id] = node;
  return { floors, byId };
}

export function nodeXY(node) {
  // SVG coordinates in a 760x560 viewBox; boss at the top, dive point below.
  const x = 140 + node.lane * 240 + (node.floor % 2 ? 16 : -16);
  const y = 532 - node.floor * 54;
  return { x, y };
}
