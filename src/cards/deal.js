import { seeded } from '../lib.jsx';

// Slots: x in card widths, y in card heights, row decides what covers what.
const rows = (counts, mid = 3, step = 0.5) => counts.flatMap((n, r) => Array.from({ length: n }, (_, i) => ({ x: mid - (n - 1) / 2 + i, y: r * step, row: r })));
export const FORMATIONS = [
  { id: 'peaks', art: 'story-meadow', slots: [...[1, 3, 5].map((x) => ({ x, y: 0, row: 0 })), ...[0.5, 1.5, 2.5, 3.5, 4.5, 5.5].map((x) => ({ x, y: 0.55, row: 1 })), ...[0, 1, 2, 3, 4, 5, 6].map((x) => ({ x, y: 1.1, row: 2 }))] },
  { id: 'diamond', art: 'enchanted-forest', slots: rows([2, 3, 4, 5, 4, 3], 3, 0.42) },
  { id: 'butterfly', art: 'adventure-village', slots: [...rows([1, 2, 3, 2, 1], 1, 0.46), ...rows([1, 2, 3, 2, 1], 5, 0.46), ...[0, 1, 2].map((r) => ({ x: 3, y: 0.42 + r * 0.46, row: r }))] },
  { id: 'garland', art: 'story-meadow', slots: [0, 1, 2, 3, 4, 5, 6].flatMap((x) => [0, 1, 2].map((r) => ({ x, y: Math.sin((x / 6) * Math.PI) * 0.75 + r * 0.38, row: r }))) },
  { id: 'fence', art: 'enchanted-forest', slots: rows([6, 7, 6, 7], 3, 0.48) },
];

export const near = (a, b) => Math.abs(a - b) === 1 || Math.abs(a - b) === 12;
export const covers = (s) => s.map((a) => s.flatMap((b, j) => (b.row === a.row + 1 && Math.abs(b.x - a.x) < 0.6 ? [j] : [])));

// The same order of work as SeededDealProvider.cs in the game: first walk through a
// winning hand and note every card on the way, only then put the cards on the table.
export function deal(slots, seed, interval = 6) {
  const by = covers(slots);
  for (let attempt = 0; ; attempt++) {
    const rnd = seeded(seed * 97 + attempt);
    const deck = Array.from({ length: 52 }, (_, i) => ({ rank: i % 13, suit: Math.floor(i / 13), id: i }));
    const take = (test) => {
      const ok = deck.filter(test);
      if (!ok.length) return null;
      const c = ok[Math.floor(rnd() * ok.length)];
      deck.splice(deck.indexOf(c), 1);
      return c;
    };
    const first = take(() => true);
    let top = first;
    const cards = Array(slots.length).fill(null);
    const stock = [];
    const path = [];
    let left = slots.length;
    let run = 0;
    while (left) {
      const next = run >= interval ? null : take((c) => near(c.rank, top.rank));
      if (!next) {
        top = take(() => true);
        if (!top) break;
        stock.push(top);
        path.push(-1);
        run = 0;
        continue;
      }
      const open = slots.map((_, i) => i).filter((i) => !cards[i] && by[i].every((j) => cards[j]));
      const i = open[Math.floor(rnd() * open.length)];
      cards[i] = next;
      path.push(i);
      top = next;
      run++;
      left--;
    }
    if (left || stock.length > 14) continue;
    while (stock.length < 14 && deck.length) stock.push(take(() => true));
    return { cards, stock, first, path, by };
  }
}
