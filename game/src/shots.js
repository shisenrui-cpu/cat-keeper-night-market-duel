// shots.js — deterministic screenshot states (?shot=table|title|win|loss&seed=n).
// Each state is a real position the game itself can reach, rendered by the same code.
import { makeCard, makeSpecial } from './cards.js';

// A mid-game table: streak running, cat aura showing, a counter in hand.
export function tableShotState(state) {
  state.stones = 17;
  state.streak = 2;
  state.bestStreak = 2;
  state.hearts = 2;
  state.round = 7;
  state.wins = 4;
  state.swapsLeft = 1;
  state.phase = 'choose';
  state.catCard = makeCard('wood', 4);
  state.peeked = false;
  state.hand = [
    makeCard('metal', 3), makeCard('fire', 5), makeCard('water', 2),
    makeSpecial('wild'), makeCard('earth', 4),
  ];
  state.catHand = [makeCard('fire', 2), makeCard('water', 5), makeCard('metal', 1),
    makeCard('earth', 3), makeCard('wood', 2)];
  state.selected = 0;
  state.bubble = 'My aura is Wood — guess the value?';
  state.message = 'Wood aura — Metal beats Wood! Play the counter';
  return state;
}

export function winShotState(state) {
  tableShotState(state);
  state.stones = 36;
  state.hearts = 3;
  state.round = 12;
  state.wins = 8;
  state.bestStreak = 4;
  state.phase = 'over';
  state.result = { outcome: 'win', byCounter: true };
  state.playedCard = makeCard('metal', 3);
  state.revealed = true;
  state.resultText = 'Metal beats Wood — counter win!';
  state.bubble = 'Meow… you win tonight. Take the stones!';
  state.message = '30 spirit stones collected — you win the night!';
  return state;
}

export function lossShotState(state) {
  tableShotState(state);
  state.stones = 11;
  state.hearts = 0;
  state.streak = 0;
  state.round = 9;
  state.wins = 3;
  state.bestStreak = 2;
  state.phase = 'over';
  state.result = { outcome: 'lose', byCounter: true };
  state.playedCard = makeCard('earth', 4);
  state.catCard = makeCard('wood', 4);
  state.revealed = true;
  state.resultText = 'Wood beats Earth — the Cat Keeper counters you…';
  state.bubble = 'Meow-haha, the night market is still mine!';
  state.message = 'Out of hearts — the night is over…';
  return state;
}
