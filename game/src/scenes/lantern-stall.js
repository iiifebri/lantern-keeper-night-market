// Scene 1 data: Lantern Stall palette, motif kinds, heroes, differences.
// A difference is pure data: one variant field with a left and right value,
// plus the ring centre. The renderer needs no per-difference code.
export const LANTERN_STALL = {
  name: 'Lantern Stall',
  awning: ['#b3392e', '#f2e3c6'],
  lanternCycle: ['#e5484d', '#f2b544', '#e97fb0', '#f2762e'],
  flagColors: ['#e5484d', '#f2e3c6'],
  flagPattern: 'stripe-even',
  shelfA: { kinds: ['jar'], colors: ['#e5484d', '#57d9a3', '#f2b544', '#4d7dd8'] },
  shelfB: { kinds: ['jar'], colors: ['#e5484d', '#57d9a3', '#f2b544', '#4d7dd8'], colorShift: 2 },
  counter: { kinds: ['crate'], colors: ['#8a5a34'] },
  charmGlyphs: ['star', 'moon', 'fish', 'flower', 'star', 'moon'],
  accent: '#2e8b8b',
  sign: 'LUMA',
  heroLeft: 'lanternStack',
  heroRight: 'catSleep',
  extras: {},
  differences: [
    { id: 's1d1', key: 'lantern2.color', left: '#e97fb0', right: '#57d9a3', cx: 212, cy: 84, r: 40 },
    { id: 's1d2', key: 'shelfA5.color', left: '#57d9a3', right: '#4d7dd8', cx: 396, cy: 256, r: 40 },
    { id: 's1d3', key: 'charm1.present', left: true, right: false, cx: 172, cy: 236, r: 34 },
    { id: 's1d4', key: 'counter3.count', left: 1, right: 2, cx: 384, cy: 430, r: 46 },
    { id: 's1d5', key: 'flag8.pattern', left: 'plain', right: 'dot', cx: 566, cy: 167, r: 34, also: { 'flag8.color': '#f2e3c6' } },
    { id: 's1d6', key: 'shelfB1.present', left: true, right: false, cx: 124, cy: 343, r: 34 },
    { id: 's1d7', key: 'refl5.color', left: '#f2b544', right: '#e97fb0', cx: 472, cy: 508, r: 40 },
    { id: 's1d8', key: 'lantern0.dx', left: 0, right: 20, cx: 62, cy: 84, r: 40 },
  ],
};
