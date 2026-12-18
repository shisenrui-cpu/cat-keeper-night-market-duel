// cat.js — the cat keeper's brain: readable habits you can counter, plus its lines.
import { ELEMENTS } from './cards.js';

// The keeper telegraphs its element as a coloured aura, but hides the value.
// Its habits: it loves high cards, protects a lead, and gets greedy when
// the player is on a streak — so the aura plus the round tell you a lot.
export function chooseCatCard(state, rng) {
  const hand = state.catHand.filter((c) => !c.special);
  const pool = hand.length ? hand : state.catHand;
  const scored = pool.map((card) => {
    let score = card.value + rng() * 2.4;
    // Greedy against a hot streak: reach for a counter to the player's last element.
    if (state.streak >= 2 && state.lastWinElement
        && ELEMENTS[card.element].beats === state.lastWinElement) score += 2.2;
    // Late night, close to losing: stop wasting 5s on early-looking tricks.
    if (state.round >= 10 && card.value === 5) score += 1.2;
    // Opening rounds: keep it friendly, prefer mid cards.
    if (state.round <= 2 && card.value >= 5) score -= 1.6;
    return { card, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].card;
}

export const CAT_LINES = {
  start: ['喵~ 今晚的灵石，归我啦！', '夜市开摊！敢和我对牌吗？', '我的气息都露给你了，别输哦~'],
  aura: ['我的气息是{el}行，猜猜几点？', '{el}行的气息…你有克制牌吗？', '喵，{el}行牌已备好！'],
  catWin: ['喵哈哈，灵石拿来！', '尾巴都摇起来了~', '这一手，我算准了！'],
  playerWin: ['喵呜…被你克制了！', '哼，下一张没这么好运！', '我的灵石…心疼喵！'],
  draw: ['平局？算你走运喵。', '一样大…再来！'],
  streak: ['连赢？我要认真了喵！', '别得意，气息会骗人的~'],
  peek: ['喂！不许偷看喵！', '偷天符？狡猾的人类！'],
  wild: ['百变符？！这不公平喵！', '喵嗷——变来变去的！'],
  playerWon: ['喵…今晚算你厉害，灵石拿去！', '收摊收摊，明晚再战！'],
  playerLost: ['喵哈哈，夜市还是我的天下！', '灵石留下，人可以走啦~'],
};

export function catLine(kind, rng, elementHanzi = '') {
  const lines = CAT_LINES[kind] || CAT_LINES.start;
  const line = lines[Math.floor(rng() * lines.length)];
  return line.replace('{el}', elementHanzi);
}
