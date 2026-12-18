// cards.js — the five-element talisman deck: elements, colours, shapes, special cards.

// 金克木 木克土 土克水 水克火 火克金 — each element beats the next in this ring.
export const ELEMENTS = {
  metal: { key: 'metal', hanzi: '金', name: 'METAL', pip: '●', beats: 'wood',
           main: '#e8a91c', soft: '#ffe98a', edge: '#9a6208', aura: 'rgba(255,205,60,.95)' },
  wood:  { key: 'wood',  hanzi: '木', name: 'WOOD',  pip: '▲', beats: 'earth',
           main: '#3da35d', soft: '#a8e6b0', edge: '#1d6b38', aura: 'rgba(90,230,140,.95)' },
  earth: { key: 'earth', hanzi: '土', name: 'EARTH', pip: '■', beats: 'water',
           main: '#b06a35', soft: '#efc08a', edge: '#743d16', aura: 'rgba(240,170,90,.95)' },
  water: { key: 'water', hanzi: '水', name: 'WATER', pip: '◆', beats: 'fire',
           main: '#2b7fd4', soft: '#a5dcff', edge: '#154f8a', aura: 'rgba(90,200,255,.95)' },
  fire:  { key: 'fire',  hanzi: '火', name: 'FIRE',  pip: '★', beats: 'metal',
           main: '#e8452c', soft: '#ffb08a', edge: '#96220f', aura: 'rgba(255,120,70,.95)' },
};
export const ELEMENT_KEYS = Object.keys(ELEMENTS);

// The element that counters `key` (the one a player wants against it).
export function counterOf(key) {
  return ELEMENT_KEYS.find((k) => ELEMENTS[k].beats === key);
}

// Special talismans: the Wild becomes whatever beats the cat; Peek reveals its card.
export const SPECIALS = {
  wild: { key: 'wild', hanzi: '变', name: 'WILD', pip: '✦', title: 'WILD TALISMAN',
          main: '#8a4de8', soft: '#d3a5ff', edge: '#ffd98a', aura: 'rgba(190,130,255,.95)',
          note: 'becomes the counter' },
  peek: { key: 'peek', hanzi: '窥', name: 'PEEK', pip: '◎', title: 'PEEK TALISMAN',
          main: '#4d7de8', soft: '#a5c4ff', edge: '#ffd98a', aura: 'rgba(130,170,255,.95)',
          note: "reveal the cat's card" },
};

let nextId = 1;
export function makeCard(element, value) {
  return { id: nextId++, element, value, special: null };
}
export function makeSpecial(kind) {
  return { id: nextId++, element: kind, value: kind === 'wild' ? 3 : 0, special: kind };
}

// A 42-card deck: every element at values 1–5 (the 3s and 4s doubled), plus 2 specials.
export function buildDeck(rng) {
  const deck = [];
  for (const key of ELEMENT_KEYS) {
    for (const value of [1, 2, 3, 3, 4, 4, 5, 5]) deck.push(makeCard(key, value));
  }
  deck.push(makeSpecial('wild'), makeSpecial('peek'));
  return shuffle(deck, rng);
}

export function shuffle(cards, rng) {
  const out = [...cards];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deterministic RNG so screenshot states and replays are stable.
export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function cardFace(card) {
  return card.special ? SPECIALS[card.special] : ELEMENTS[card.element];
}
