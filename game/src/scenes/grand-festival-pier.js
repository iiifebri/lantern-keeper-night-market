// Scene 6 data: Grand Festival Pier, the mixed-motif finale scene.
export const GRAND_FESTIVAL_PIER = {
  name: 'Grand Festival Pier',
  awning: ['#b3392e', '#f2762e', '#f2b544', '#57d9a3', '#2e8b8b', '#4d7dd8', '#7a3b8f'],
  lanternCycle: ['#e5484d', '#f2762e', '#f2b544', '#57d9a3', '#4d7dd8', '#e97fb0'],
  flagColors: ['#b3392e', '#f2762e', '#f2b544', '#57d9a3', '#2e8b8b', '#4d7dd8', '#7a3b8f'],
  flagPattern: 'plain',
  shelfA: {
    kinds: ['jar', 'teapot', 'mask', 'kite', 'jar', 'teapot', 'mask', 'kite'],
    colors: ['#e5484d', '#2e8b8b', '#f5ead0', '#f2b544', '#57d9a3', '#b3392e', '#e8a13a', '#57d9a3'],
  },
  shelfB: {
    kinds: ['bottle', 'cupStack', 'drum', 'charmStand', 'bottle', 'cupStack', 'drum', 'charmStand'],
    colors: ['#2e8b8b', '#b3392e', '#8f4b2f', '#f2b544', '#b3392e', '#2e8b8b', '#274690', '#57d9a3'],
  },
  counter: {
    kinds: ['crate', 'basket', 'plant', 'barrel', 'drum'],
    colors: ['#8a5a34', '#e8a13a', '#b3392e', '#8a5a34', '#b3392e'],
  },
  charmGlyphs: ['star', 'moon', 'star', 'fish', 'flower', 'moon'],
  accent: '#2a1a3e',
  sign: 'FESTA',
  heroLeft: 'catSleep',
  heroRight: 'scale',
  extras: { pier: true, flankLanterns: true },
  differences: [
    { id: 's6d1', key: 'shelfA0.color', left: '#e5484d', right: '#2e8b8b', cx: 56, cy: 256, r: 40 },
    { id: 's6d2', key: 'lantern6.pattern', left: 'plain', right: 'dots', cx: 552, cy: 84, r: 40, also: { 'lantern6.color': '#e97fb0' } },
    { id: 's6d3', key: 'shelfB1.count', left: 3, right: 4, cx: 124, cy: 343, r: 34 },
    { id: 's6d4', key: 'charm2.present', left: true, right: false, cx: 252, cy: 236, r: 34 },
    { id: 's6d5', key: 'counter3.color', left: '#8a5a34', right: '#274690', cx: 384, cy: 430, r: 46 },
    { id: 's6d6', key: 'flag6.color', left: '#2e8b8b', right: '#7a3b8f', cx: 434, cy: 167, r: 34 },
    { id: 's6d7', key: 'shelfA5.flip', left: false, right: true, cx: 396, cy: 256, r: 40 },
    { id: 's6d8', key: 'refl0.present', left: true, right: false, cx: 52, cy: 508, r: 40 },
    { id: 's6d9', key: 'sign.text', left: 'FESTA', right: 'FESTO', cx: 302, cy: 118, r: 46 },
  ],
};
