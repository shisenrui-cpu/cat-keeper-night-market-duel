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
    ? `<div class="beats">${face.title} · ${face.note}</div>`
    : `<div class="beats">克 <b>${ELEMENTS[face.beats].hanzi} ${ELEMENTS[face.beats].name}</b></div>`;
  const value = card.special === 'peek' ? '✦' : card.value;
  return `<div class="card ${card.special ? 'special' : ''} ${extraClass}"
      style="--main:${face.main};--soft:${face.soft};--edge:${face.edge}">
    <div class="corner"><div class="num">${value}</div><div class="pip">${face.pip}</div></div>
    <div class="corner br"><div class="num">${value}</div></div>
    <div class="glyph">${face.hanzi}</div>
    <div class="ename">${face.hanzi} · ${face.name}${card.special ? '' : ' ' + card.value}</div>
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
  $('swap-btn').textContent = `换牌 SWAP ×${state.swapsLeft}`;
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
      ? `偷天符窥见：猫掌柜是 <b style="color:${e.soft}">${e.hanzi} ${e.name} ${state.catCard.value} 点</b>`
      : `猫掌柜气息：<b style="color:${e.soft}">${e.hanzi} ${e.name}</b> 行 · 点数未知（1–5）`;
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
    <div class="big-title">猫掌柜的夜市牌局</div>
    <div class="en-title">CAT KEEPER'S NIGHT MARKET DUEL</div>
    <p class="story">夜市开摊，猫掌柜守着一袋灵石。它每回合亮出<b>五行气息</b>，
      你从 5 张灵符牌里选一张对决——<b>相克定胜负，同行比点数</b>。
      12 回合内集满 <b>30 灵石</b>，或守住 3 颗心收摊！</p>
    <div class="rules-row">
      <div class="rule-chip"><b>金克木·木克土</b><br>土克水·水克火·火克金<br>克制胜 +1 灵石</div>
      <div class="rule-chip"><b>连胜连击</b><br>连赢加成至 +3<br>同属性连赢「连环」+2</div>
      <div class="rule-chip"><b>百变符 / 偷天符</b><br>百变符化作克制牌<br>偷天符偷看猫的牌</div>
      <div class="rule-chip"><b>输一回合</b><br>扣 1 颗心 ❤<br>3 颗心没了就收摊</div>
    </div>
    <button class="big-btn" id="start-btn">开 摊 对 局 · PLAY</button>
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
    <div class="big-title">${won ? '灵石满袋！' : '收摊啦…'}</div>
    <div class="en-title">${won ? 'YOU WIN THE NIGHT MARKET' : 'THE CAT KEEPER WINS TONIGHT'}</div>
    <p class="story">${won
      ? '猫掌柜心疼地把灵石袋推给你：「明晚……明晚再战喵！」'
      : '猫掌柜得意地摇着尾巴：「灵石留下，明晚再来挑战喵~」'}</p>
    <div class="stats">
      <div class="stat-box"><div class="v">${state.stones}</div><div class="k">灵石 STONES / ${TARGET_STONES}</div></div>
      <div class="stat-box"><div class="v">${state.wins}</div><div class="k">胜回合 TRICKS WON</div></div>
      <div class="stat-box"><div class="v">×${state.bestStreak}</div><div class="k">最高连击 BEST STREAK</div></div>
      <div class="stat-box"><div class="v">${'♥'.repeat(state.hearts) || '—'}</div><div class="k">剩余命 HEARTS LEFT</div></div>
    </div>
    <button class="big-btn" id="again-btn">再 来 一 局 · PLAY AGAIN</button>
  </div>`;
  overlay.classList.add('show');
  $('again-btn').addEventListener('click', onRestart);
}

export function hideOverlay() {
  $('overlay').classList.remove('show');
  $('overlay').innerHTML = '';
}
