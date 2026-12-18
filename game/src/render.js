// render.js — turns game state into the table: HUD, hands, trick slots, overlays.
import { ELEMENTS, cardFace } from './cards.js';
import { TARGET_STONES, MAX_ROUNDS, START_HEARTS, gradeFor } from './rules.js';
import { catKeeperSvg, stallsSvg, lanternsHtml, cycleWheelSvg } from './art.js';

const $ = (id) => document.getElementById(id);

export function mountScenery() {
  $('stalls').innerHTML = stallsSvg();
  $('lanterns').innerHTML = lanternsHtml();
  $('cat-art').innerHTML = catKeeperSvg();
  $('cycle-art').innerHTML = cycleWheelSvg();
}

// One talisman card face: big element glyph, value, and what it beats.
export function cardHtml(card, extraClass = '', keyHint = null) {
  const face = cardFace(card);
  const beatsLine = card.special
    ? `<div class="beats">${face.note}</div>`
    : `<div class="beats">beats <b>${ELEMENTS[face.beats].name}</b></div>`;
  const value = card.special === 'peek' ? '✦' : card.value;
  return `<div class="card ${card.special ? 'special' : ''} ${extraClass}"
      style="--main:${face.main};--soft:${face.soft};--edge:${face.edge}">
    <div class="corner"><div class="num">${value}</div><div class="pip">${face.pip}</div></div>
    <div class="corner br"><div class="num">${value}</div></div>
    <div class="glyph">${face.hanzi}</div>
    <div class="ename">${face.name}${card.special ? '' : ' ' + card.value}</div>
    ${beatsLine}
    ${keyHint ? `<div class="key-hint">${keyHint}</div>` : ''}
  </div>`;
}

export function cardBackHtml(auraElement = null) {
  const aura = auraElement ? ELEMENTS[auraElement].aura : 'transparent';
  return `<div class="card-back ${auraElement ? 'aura' : ''}" style="--aura:${aura}">猫</div>`;
}

export function renderHud(state) {
  $('stones-num').textContent = state.stones;
  $('stones-goal').textContent = `/ ${TARGET_STONES}`;
  $('stones-fill').style.width = `${Math.min(100, (state.stones / TARGET_STONES) * 100)}%`;
  $('streak-num').textContent = state.streak > 1 ? `🔥×${state.streak}` : `×${state.streak}`;
  $('hearts').innerHTML = Array.from({ length: START_HEARTS }, (_, i) =>
    i < state.hearts ? '♥' : '<span class="lost">♥</span>').join('');
  $('round-num').textContent = `${Math.min(state.round, MAX_ROUNDS)} / ${MAX_ROUNDS}`;
  $('swap-btn').disabled = state.swapsLeft <= 0 || state.phase !== 'choose';
  $('swap-btn').textContent = `SWAP CARD ×${state.swapsLeft}`;
}

export function renderCatHand(state) {
  $('cat-hand').innerHTML = state.catHand
    .map((c) => `<div class="mini-back ${c.spent ? 'spent' : ''}">猫</div>`).join('');
}

export function renderHand(state, onPlay) {
  const hand = $('hand');
  hand.innerHTML = '';
  state.hand.forEach((card, i) => {
    const wrap = document.createElement('div');
    wrap.innerHTML = cardHtml(card, state.justDealt ? 'dealt' : '', i + 1);
    const el = wrap.firstElementChild;
    el.style.setProperty('--delay', `${i * 0.07}s`);
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `Play card ${i + 1}`);
    if (i === state.selected) el.classList.add('selected');
    el.addEventListener('click', () => onPlay(i));
    hand.appendChild(el);
  });
}

export function renderTrick(state) {
  const catSlot = $('cat-card');
  const youSlot = $('you-card');
  if (state.revealed) {
    catSlot.innerHTML = cardHtml(state.catCard, `played flip-in ${state.result?.outcome === 'lose' ? 'winner' : state.result?.outcome === 'win' ? 'loser' : ''}`);
    youSlot.innerHTML = cardHtml(state.playedCard, `played flip-in ${state.result?.outcome === 'win' ? 'winner' : state.result?.outcome === 'lose' ? 'loser' : ''}`);
  } else if (state.catCard) {
    catSlot.innerHTML = state.peeked
      ? cardHtml(state.catCard, 'played')
      : cardBackHtml(state.catCard.element);
    youSlot.innerHTML = '<div style="font-size:44px;color:rgba(255,217,138,.6)">?</div>';
  } else {
    catSlot.innerHTML = '';
    youSlot.innerHTML = '';
  }
  const hint = $('aura-hint');
  if (state.phase === 'choose' && state.catCard) {
    const e = ELEMENTS[state.catCard.element];
    hint.innerHTML = state.peeked
      ? `Peeked! The Cat Keeper holds <b style="color:${e.soft}">${e.name} ${state.catCard.value}</b>`
      : `Cat Keeper's aura: <b style="color:${e.soft}">${e.name}</b> · value hidden (1–5)`;
    hint.style.display = 'block';
    $('cycle-art').innerHTML = cycleWheelSvg(state.catCard.element);
  } else if (state.phase === 'reveal' && state.result) {
    hint.textContent = state.resultText;
    hint.style.display = 'block';
  } else {
    hint.style.display = 'none';
  }
}

export function say(text) { $('cat-bubble').textContent = text; }
export function message(text) {
  $('message').textContent = text;
  $('status').textContent = text;
}
export function setCatExcited(on) { $('cat-art').classList.toggle('excited', on); }

// Floating score text and a burst of spirit sparks over the trick area.
export function floatText(text, kind = '') {
  const layer = $('float-layer');
  const el = document.createElement('div');
  el.className = `float-text ${kind}`;
  el.textContent = text;
  el.style.left = '46%';
  el.style.top = '38%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1300);
  for (let i = 0; i < 16; i++) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const angle = (i / 16) * Math.PI * 2;
    spark.style.left = '52%';
    spark.style.top = '46%';
    spark.style.background = i % 3 ? '#aef3ff' : '#ffd98a';
    spark.style.setProperty('--dx', `${Math.cos(angle) * (70 + (i % 4) * 22)}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * (60 + (i % 3) * 20) - 30}px`);
    layer.appendChild(spark);
    setTimeout(() => spark.remove(), 900);
  }
}

export function showTitle(onStart) {
  const overlay = $('overlay');
  overlay.innerHTML = `<div class="overlay-bg"></div>
  <div class="panel">
    <div class="big-title">Cat Keeper's<br>Night Market Duel</div>
    <div class="en-title">猫掌柜的夜市牌局 · FIVE-ELEMENT TALISMAN CARDS</div>
    <p class="story">The night market opens, and the Cat Keeper guards a bag of spirit stones.
      Each round it reveals its <b>element aura</b> — pick one of your 5 talisman cards to duel it:
      <b>the countering element wins; same element, higher value wins.</b>
      Collect <b>30 spirit stones</b> in 12 rounds, and guard your 3 hearts!</p>
    <div class="rules-row">
      <div class="rule-chip"><b>Metal→Wood→Earth</b><br>Earth→Water→Fire→Metal<br>Counter win: +1 stone</div>
      <div class="rule-chip"><b>Win streaks</b><br>Streak bonus up to +3<br>Same element again: chain +2</div>
      <div class="rule-chip"><b>Wild / Peek talismans</b><br>Wild becomes the counter<br>Peek reveals the cat's card</div>
      <div class="rule-chip"><b>Lose a round</b><br>You lose 1 heart ❤<br>Out of hearts, night over</div>
    </div>
    <button class="big-btn" id="start-btn">PLAY</button>
  </div>`;
  overlay.classList.add('show');
  $('start-btn').addEventListener('click', onStart);
}

export function showResult(state, won, onRestart) {
  const { grade, label } = gradeFor(state, won);
  const overlay = $('overlay');
  overlay.innerHTML = `<div class="overlay-bg"></div>
  <div class="panel">
    <div class="stamp"><div class="grade">${grade}</div><div class="grade-label">${label}</div></div>
    <div class="big-title">${won ? 'Pockets Full of Stones!' : 'Closing Time…'}</div>
    <div class="en-title">${won ? 'YOU WIN THE NIGHT MARKET' : 'THE CAT KEEPER WINS TONIGHT'}</div>
    <p class="story">${won
      ? 'The Cat Keeper slides the bag of stones across the counter: "Tomorrow night… rematch, meow!"'
      : 'The Cat Keeper flicks its tail, smug: "Leave the stones. Come back tomorrow night, meow~"'}</p>
    <div class="stats">
      <div class="stat-box"><div class="v">${state.stones}</div><div class="k">SPIRIT STONES / ${TARGET_STONES}</div></div>
      <div class="stat-box"><div class="v">${state.wins}</div><div class="k">TRICKS WON</div></div>
      <div class="stat-box"><div class="v">×${state.bestStreak}</div><div class="k">BEST STREAK</div></div>
      <div class="stat-box"><div class="v">${'♥'.repeat(state.hearts) || '—'}</div><div class="k">HEARTS LEFT</div></div>
    </div>
    <button class="big-btn" id="again-btn">PLAY AGAIN</button>
  </div>`;
  overlay.classList.add('show');
  $('again-btn').addEventListener('click', onRestart);
}

export function hideOverlay() {
  $('overlay').classList.remove('show');
  $('overlay').innerHTML = '';
}
