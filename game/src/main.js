// main.js — game flow: deal, read the aura, play a talisman, settle the trick.
import { buildDeck, seededRng, ELEMENTS } from './cards.js';
import {
  TARGET_STONES, HAND_SIZE, START_HEARTS,
  resolveTrick, trickPayout, isChain, gameOver, explainTrick,
} from './rules.js';
import { chooseCatCard, catLine } from './cat.js';
import {
  mountScenery, renderHud, renderCatHand, renderHand, renderTrick,
  say, message, setCatExcited, floatText, showTitle, showResult, hideOverlay,
} from './render.js';
import {
  playCardSound, playWinSound, playLoseSound, playDrawSound, playFanfare, toggleMuted,
} from './sound.js';
import { tableShotState, winShotState, lossShotState } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 100000);
const rng = seededRng(seed);

const state = {
  deck: [], hand: [], catHand: [], catCard: null, playedCard: null,
  stones: 0, streak: 0, bestStreak: 0, hearts: START_HEARTS, round: 1,
  wins: 0, swapsLeft: 1, selected: 0, phase: 'title',
  peeked: false, revealed: false, result: null, resultText: '',
  lastWinElement: null, justDealt: false,
};

function drawCard() {
  if (!state.deck.length) state.deck = buildDeck(rng);
  return state.deck.pop();
}

function refillHands() {
  while (state.hand.length < HAND_SIZE) state.hand.push(drawCard());
  while (state.catHand.length < HAND_SIZE) {
    let card = drawCard();
    while (card.special) { state.deck.unshift(card); card = drawCard(); }
    state.catHand.push(card);
  }
}

function renderAll() {
  renderHud(state);
  renderCatHand(state);
  renderHand(state, playCardAt);
  renderTrick(state);
}

function startGame() {
  state.deck = buildDeck(rng);
  state.hand = [];
  state.catHand = [];
  state.stones = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.hearts = START_HEARTS;
  state.round = 1;
  state.wins = 0;
  state.swapsLeft = 1;
  state.selected = 0;
  state.lastWinElement = null;
  state.justDealt = true;
  refillHands();
  hideOverlay();
  nextTrick();
  say(catLine('start', rng));
}

function nextTrick() {
  state.phase = 'choose';
  state.peeked = false;
  state.revealed = false;
  state.result = null;
  state.playedCard = null;
  state.catCard = chooseCatCard(state, rng);
  const aura = ELEMENTS[state.catCard.element];
  const auraName = aura.name.charAt(0) + aura.name.slice(1).toLowerCase();
  say(catLine(state.streak >= 2 ? 'streak' : 'aura', rng, auraName));
  message(`${auraName} aura — play the element that beats it! First to ${TARGET_STONES} spirit stones wins`);
  renderAll();
  state.justDealt = false;
}

function playCardAt(index) {
  if (state.phase !== 'choose') return;
  const card = state.hand[index];
  if (!card) return;
  state.selected = index;

  if (card.special === 'peek') {
    state.hand.splice(index, 1);
    state.peeked = true;
    playCardSound('peek');
    say(catLine('peek', rng));
    const seen = ELEMENTS[state.catCard.element].name;
    message(`Peeked: the cat holds ${seen.charAt(0) + seen.slice(1).toLowerCase()} ${state.catCard.value} — counter it!`);
    refillHands();
    renderAll();
    return;
  }

  state.hand.splice(index, 1);
  state.playedCard = card;
  state.phase = 'reveal';
  state.revealed = true;
  playCardSound(card.element);

  const result = resolveTrick(card, state.catCard);
  state.result = result;
  state.resultText = explainTrick(result, state.catCard);
  settleTrick(result, card);
  renderAll();

  setTimeout(() => {
    const end = gameOver(state);
    if (end.over) return finishGame(end.won);
    state.round += 1;
    refillHands();
    nextTrick();
  }, 1750);
}

function settleTrick(result, card) {
  if (result.outcome === 'win') {
    const pay = trickPayout(result, state.streak, state.lastWinElement);
    const chain = isChain(result, state.lastWinElement);
    state.stones += pay;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.wins += 1;
    state.lastWinElement = result.played.element;
    setCatExcited(false);
    say(catLine(card.special === 'wild' ? 'wild' : 'playerWin', rng));
    message(`${state.resultText} +${pay} spirit stones${chain ? ' (chain bonus!)' : ''}`);
    floatText(`+${pay} STONES`, chain || state.streak >= 3 ? 'combo' : '');
    if (state.streak >= 2) setTimeout(() => floatText(`STREAK ×${state.streak}!`, 'combo'), 320);
    playWinSound(state.streak);
  } else if (result.outcome === 'lose') {
    state.hearts -= 1;
    state.streak = 0;
    state.lastWinElement = null;
    setCatExcited(true);
    say(catLine('catWin', rng));
    message(`${state.resultText} You lose 1 heart.`);
    floatText('−1 ♥', 'bad');
    playLoseSound();
  } else {
    state.streak = 0;
    say(catLine('draw', rng));
    message(state.resultText);
    floatText('DRAW', 'combo');
    playDrawSound();
  }
  const spent = state.catHand.indexOf(state.catCard);
  if (spent >= 0) state.catHand.splice(spent, 1);
}

function finishGame(won) {
  state.phase = 'over';
  say(catLine(won ? 'playerWon' : 'playerLost', rng));
  setCatExcited(!won);
  renderAll();
  if (won) playFanfare();
  showResult(state, won, startGame);
}

function swapSelected() {
  if (state.phase !== 'choose' || state.swapsLeft <= 0) return;
  state.swapsLeft -= 1;
  state.hand.splice(state.selected, 1);
  refillHands();
  message('Swapped in a fresh card — check your hand!');
  renderAll();
}

// Keyboard: 1–5 play, arrows move the selection, Enter plays, R restarts, Space starts.
document.addEventListener('keydown', (event) => {
  if (state.phase === 'title' && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault();
    startGame();
    return;
  }
  if (event.key >= '1' && event.key <= '5') playCardAt(Number(event.key) - 1);
  else if (event.key === 'ArrowLeft') {
    state.selected = (state.selected + state.hand.length - 1) % state.hand.length;
    renderAll();
  } else if (event.key === 'ArrowRight') {
    state.selected = (state.selected + 1) % state.hand.length;
    renderAll();
  } else if (event.key === 'Enter' && state.phase === 'choose') playCardAt(state.selected);
  else if (event.key === 'r' || event.key === 'R') startGame();
});

document.getElementById('swap-btn').addEventListener('click', swapSelected);
document.getElementById('restart-btn').addEventListener('click', startGame);
document.getElementById('sound-btn').addEventListener('click', (event) => {
  event.currentTarget.classList.toggle('off', toggleMuted());
});

// Scale the 1280×720 stage to any desktop window.
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById('stage').style.transform =
    `translate(-50%,-50%) scale(${scale})`;
}
addEventListener('resize', fitStage);

// Boot: normal play opens on the title; ?shot= renders a fixed position for screenshots.
mountScenery();
fitStage();
const shot = params.get('shot');
if (shot === 'table') {
  tableShotState(state);
  say(state.bubble);
  message(state.message);
  renderAll();
} else if (shot === 'win' || shot === 'loss') {
  (shot === 'win' ? winShotState : lossShotState)(state);
  say(state.bubble);
  message(state.message);
  renderAll();
  showResult(state, shot === 'win', startGame);
} else {
  state.deck = buildDeck(rng);
  refillHands();
  state.catCard = chooseCatCard(state, rng);
  state.phase = 'choose';
  renderAll();
  state.phase = 'title';
  showTitle(startGame);
}
