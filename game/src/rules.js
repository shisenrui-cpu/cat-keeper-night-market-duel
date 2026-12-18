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
// +2 for a chain (winning again with the same element as last trick).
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
  if (!won) return { grade: '✗', label: 'TRY AGAIN' };
  if (state.stones >= 34 && state.hearts === START_HEARTS) return { grade: 'S', label: 'LEGEND' };
  if (state.stones >= TARGET_STONES) return { grade: 'A', label: 'FULL POCKETS' };
  return { grade: 'B', label: 'NARROW WIN' };
}

const titleCase = (name) => name.charAt(0) + name.slice(1).toLowerCase();

export function explainTrick(result, catCard) {
  const p = ELEMENTS[result.played.element];
  const c = ELEMENTS[catCard.element];
  if (result.outcome === 'win' && result.byCounter) {
    return `${titleCase(p.name)} beats ${titleCase(c.name)} — counter win!`;
  }
  if (result.outcome === 'lose' && result.byCounter) {
    return `${titleCase(c.name)} beats ${titleCase(p.name)} — the Cat Keeper counters you…`;
  }
  if (result.outcome === 'win') {
    return `Both ${titleCase(p.name)}: your ${result.played.value} beats its ${catCard.value}!`;
  }
  if (result.outcome === 'lose') {
    return `Both ${titleCase(p.name)}: your ${result.played.value} loses to its ${catCard.value}…`;
  }
  return `Both ${titleCase(p.name)} ${result.played.value} — a draw!`;
}
