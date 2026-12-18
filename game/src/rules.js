// rules.js — how a trick is won, what it pays, and when the night ends.
import { ELEMENTS, counterOf } from './cards.js';

export const TARGET_STONES = 30;
export const MAX_ROUNDS = 12;
export const START_HEARTS = 3;
export const HAND_SIZE = 5;

// Resolve one trick. The wild talisman turns into the element that beats the cat's card.
export function resolveTrick(playerCard, catCard) {
  const played = playerCard.special === 'wild'
    ? { ...playerCard, element: counterOf(catCard.element), wasWild: true }
    : playerCard;
  if (ELEMENTS[played.element].beats === catCard.element) {
    return { outcome: 'win', byCounter: true, played };
  }
  if (ELEMENTS[catCard.element].beats === played.element) {
    return { outcome: 'lose', byCounter: true, played };
  }
  if (played.value > catCard.value) return { outcome: 'win', byCounter: false, played };
  if (played.value < catCard.value) return { outcome: 'lose', byCounter: false, played };
  return { outcome: 'draw', byCounter: false, played };
}

// Stones for a won trick: base 3, +1 for a counter win, streak bonus up to +3,
// +2 for a 连环 chain (winning again with the same element as last trick).
export function trickPayout(result, streakBefore, lastWinElement) {
  if (result.outcome !== 'win') return 0;
  let pay = 3;
  if (result.byCounter) pay += 1;
  pay += Math.min(streakBefore, 3);
  if (lastWinElement && result.played.element === lastWinElement) pay += 2;
  return pay;
}

export function isChain(result, lastWinElement) {
  return result.outcome === 'win' && !!lastWinElement && result.played.element === lastWinElement;
}

// End of the night: reach the target, run out of hearts, or finish all 12 rounds.
export function gameOver(state) {
  if (state.stones >= TARGET_STONES) return { over: true, won: true, reason: 'target' };
  if (state.hearts <= 0) return { over: true, won: false, reason: 'hearts' };
  if (state.round > MAX_ROUNDS) {
    return { over: true, won: state.stones >= 20, reason: 'rounds' };
  }
  return { over: false, won: false, reason: null };
}

// The red-seal grade stamped on the result screen.
export function gradeFor(state, won) {
  if (!won) return { grade: '败', label: '再来一局' };
  if (state.stones >= 34 && state.hearts === START_HEARTS) return { grade: 'S', label: '夜市传说' };
  if (state.stones >= TARGET_STONES) return { grade: 'A', label: '灵石满袋' };
  return { grade: 'B', label: '险胜收摊' };
}

export function explainTrick(result, catCard) {
  const p = ELEMENTS[result.played.element];
  const c = ELEMENTS[catCard.element];
  if (result.outcome === 'win' && result.byCounter) return `${p.hanzi}克${c.hanzi}，克制获胜！`;
  if (result.outcome === 'lose' && result.byCounter) return `${c.hanzi}克${p.hanzi}，被猫掌柜克制了…`;
  if (result.outcome === 'win') return `同为${p.hanzi}行，${result.played.value} 点压过 ${catCard.value} 点！`;
  if (result.outcome === 'lose') return `同为${p.hanzi}行，${result.played.value} 点不敌 ${catCard.value} 点…`;
  return `同为${p.hanzi}行 ${result.played.value} 点，平局！`;
}
