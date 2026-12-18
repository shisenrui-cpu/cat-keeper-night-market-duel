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
  start: ["Meow~ Tonight's spirit stones are mine!",
          'The night market is open! Dare to duel me?',
          "I've shown you my aura — don't lose now~"],
  aura: ['My aura is {el} — guess the value?',
         '{el} aura… do you hold the counter?',
         'Meow, my {el} card is ready!'],
  catWin: ['Meow-haha, hand over a heart!', 'My tail is wagging~', 'I read that play perfectly!'],
  playerWin: ['Meow… you countered me!', "Hmph, the next card won't be so kind!", 'My spirit stones… it hurts, meow!'],
  draw: ['A draw? Lucky human.', 'Dead even… again!'],
  streak: ["A win streak? Now I'm serious, meow!", "Don't gloat — auras can lie~"],
  peek: ['Hey! No peeking, meow!', 'A Peek talisman? Sneaky human!'],
  wild: ['A Wild talisman?! That is so unfair, meow!', 'Meowww — stop shape-shifting!'],
  playerWon: ['Meow… you win tonight. Take the stones!', 'Closing time! Rematch tomorrow night!'],
  playerLost: ['Meow-haha, the night market is still mine!', 'Leave the stones, human — you may go~'],
};

export function catLine(kind, rng, elementName = '') {
  const lines = CAT_LINES[kind] || CAT_LINES.start;
  const line = lines[Math.floor(rng() * lines.length)];
  return line.replace('{el}', elementName);
}
