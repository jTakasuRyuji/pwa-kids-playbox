/**
 * games/cat-b-kitchen.js (v0.1)
 * カテゴリB: ままごと・お料理・生活習慣系
 * (#7 フライパン, #8 ジュースつぎ, #9 ソフトクリーム, #10 はみがき, #11 おやさいカット, #12 電子レンジ)
 */

import { playFeedback, spawnConfetti } from '../feedback.js';

const STYLE_ID = 'style-cat-b';

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .cb-stage {
      position: relative; width: 100%; height: 100%;
      border-radius: 28px; overflow: hidden;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      box-shadow: inset 0 0 0 4px rgba(255,255,255,0.85);
      touch-action: none;
    }
    .cb-badge {
      position: absolute; top: 14px; left: 50%; transform: translateX(-50%);
      background: rgba(255,255,255,0.94); border-radius: 999px;
      padding: 6px 18px; font-size: 18px; font-weight: 900; color: #2D3436;
      box-shadow: 0 5px 14px rgba(0,0,0,0.12); z-index: 20; white-space: nowrap;
    }
    .cb-action-btn {
      margin-top: 16px; border: 4px solid #FFFFFF; border-radius: 999px;
      padding: 14px 28px; font-size: 20px; font-weight: 900; font-family: inherit;
      background: linear-gradient(135deg,#FF9F43,#FF6B6B); color: #FFFFFF;
      box-shadow: 0 7px 0 #C0392B; cursor: pointer; z-index: 15;
    }
    .cb-action-btn:active { transform: translateY(4px); box-shadow: 0 3px 0 #C0392B; }

    /* #7 フライパン */
    .pan-body {
      width: 220px; height: 220px; border-radius: 50%;
      background: radial-gradient(circle,#485460,#1E272E); border: 10px solid #808E9B;
      display: flex; align-items: center; justify-content: center; position: relative;
      box-shadow: 0 16px 30px rgba(0,0,0,0.25);
    }
    .pan-food {
      font-size: 92px; transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1), filter 0.3s ease;
    }
    .pan-food.is-flip { transform: translateY(-75px) rotate(360deg) scale(1.2); }

    /* #8 ジュース */
    .juice-cup {
      position: relative; width: 170px; height: 230px;
      border: 6px solid #FFFFFF; border-top: none; border-radius: 0 0 36px 36px;
      background: rgba(255,255,255,0.45); overflow: hidden;
      box-shadow: 0 12px 24px rgba(0,0,0,0.12);
    }
    .juice-liquid {
      position: absolute; bottom: 0; left: 0; right: 0; height: 0%;
      transition: height 0.08s linear;
    }
    .juice-colors { display: flex; gap: 10px; margin-bottom: 14px; }
    .juice-dot {
      width: 44px; height: 44px; border-radius: 50%; border: 4px solid #FFFFFF;
      cursor: pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.14);
    }

    /* #9 ソフトクリーム */
    .soft-stack {
      position: relative; width: 200px; height: 270px;
      display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
      transform-origin: bottom center; transition: transform 0.25s ease;
    }
    .soft-layer {
      height: 30px; border-radius: 999px; margin-bottom: -6px;
      background: linear-gradient(180deg, #FFFFFF, #FFF0F6);
      border: 3px solid #FFCCE5; box-shadow: 0 4px 8px rgba(0,0,0,0.08);
    }
    .soft-cone {
      width: 0; height: 0;
      border-left: 48px solid transparent; border-right: 48px solid transparent;
      border-top: 96px solid #E1A95F; border-radius: 8px;
    }

    /* #10 はみがき */
    .tooth-wrap {
      position: relative; width: 250px; height: 240px;
      display: flex; align-items: center; justify-content: center;
    }
    .tooth-germ {
      position: absolute; font-size: 38px; transition: opacity 0.25s ease, transform 0.25s ease;
      cursor: pointer;
    }
    .tooth-germ.is-clean { opacity: 0; transform: scale(0.2) rotate(90deg); pointer-events: none; }

    /* #11 おやさいカット */
    .veg-board {
      width: min(300px, 86%); height: 200px; border-radius: 26px;
      background: linear-gradient(180deg,#F5D0A9,#E6B88A); border: 6px solid #FFF9EB;
      display: flex; align-items: center; justify-content: center; gap: 6px;
      box-shadow: 0 12px 22px rgba(0,0,0,0.14); overflow: hidden;
    }
    .veg-slice {
      font-size: 56px; transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
    }

    /* #12 電子レンジ */
    .mw-box {
      width: min(290px, 86%); height: 210px; border-radius: 24px;
      background: #FFF9EB; border: 6px solid #FF9F43;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 12px 24px rgba(0,0,0,0.14); position: relative;
    }
    .mw-window {
      width: 78%; height: 74%; border-radius: 16px; background: #2D3436;
      display: flex; align-items: center; justify-content: center; font-size: 80px;
      transition: background 0.3s ease;
    }
    .mw-window.is-cooking { background: #594420; }
    .mw-window.is-cooking span { animation: mw-spin 0.9s linear infinite; }
    @keyframes mw-spin { 0%{transform:scaleX(1)} 50%{transform:scaleX(0.3)} 100%{transform:scaleX(1)} }
    .mw-foods { display: flex; gap: 12px; margin-top: 16px; }
    .mw-food-btn {
      width: 64px; height: 64px; border-radius: 18px; border: 4px solid #FFFFFF;
      background: #FFD32A; font-size: 34px; cursor: pointer; box-shadow: 0 5px 0 #D4A100;
    }
  `;
  document.head.appendChild(style);
}

/* #7 じゅーじゅー！フライパン・シェフ */
export function mountFryingPanGame(container) {
  injectStyles();
  const FOODS = ['🍳', '🥞', '🍔', '🥩'];
  let idx = 0;
  let cook = 0;
  let burned = false;
  let timer = null;

  container.innerHTML = `
    <div class="cb-stage" style="background:linear-gradient(180deg,#FFEAA7,#FDCB6E);">
      <div id="pan-badge" class="cb-badge">🔥 じゅーじゅー やこう！</div>
      <div class="pan-body">
        <div id="pan-food" class="pan-food">${FOODS[0]}</div>
      </div>
      <button id="pan-flip" type="button" class="cb-action-btn">🍳 ぽんっ！ひっくりかえす</button>
    </div>
  `;

  const foodEl = container.querySelector('#pan-food');
  const badge = container.querySelector('#pan-badge');
  const flipBtn = container.querySelector('#pan-flip');

  function flip() {
    if (burned) {
      burned = false;
      cook = 0;
      idx = (idx + 1) % FOODS.length;
      foodEl.textContent = FOODS[idx];
      foodEl.style.filter = 'none';
      badge.textContent = '🔥 あたらしい りょうり！';
      playFeedback('tap', { element: foodEl });
      return;
    }

    foodEl.classList.add('is-flip');
    window.setTimeout(() => foodEl.classList.remove('is-flip'), 360);

    if (cook >= 40 && cook <= 85) {
      playFeedback('rare', { element: foodEl });
      badge.textContent = '✨ おいしそう！できたー！';
      const r = foodEl.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 20);
      cook = 0;
      idx = (idx + 1) % FOODS.length;
      window.setTimeout(() => {
        foodEl.textContent = FOODS[idx];
        foodEl.style.filter = 'none';
      }, 360);
    } else {
      playFeedback('whoosh', { element: foodEl });
      cook = Math.max(0, cook - 15);
    }
  }

  timer = window.setInterval(() => {
    if (burned) return;
    cook += 6;
    if (cook % 18 === 0) playFeedback('sizzle');
    if (cook > 95) {
      burned = true;
      foodEl.style.filter = 'brightness(0.25) grayscale(1)';
      badge.textContent = '💨 こげちゃった〜！タップしてね';
      playFeedback('impact');
    } else if (cook >= 45) {
      foodEl.style.filter = 'sepia(0.35) saturate(1.4)';
      badge.textContent = '✨ いまが チャンス！かえそう！';
    }
  }, 450);

  function onMotion(e) {
    const a = e.accelerationIncludingGravity;
    if (a && Math.abs(a.y) > 17) flip();
  }
  window.addEventListener('devicemotion', onMotion);
  flipBtn.addEventListener('click', flip);

  return () => {
    window.clearInterval(timer);
    window.removeEventListener('devicemotion', onMotion);
    flipBtn.removeEventListener('click', flip);
  };
}

/* #8 どぼどぼ！ジュースつぎ */
export function mountJuicePourGame(container) {
  injectStyles();
  const FLAVORS = [
    { color: '#FF9F43', name: 'オレンジジュース' },
    { color: '#FF6B81', name: 'いちごジュース' },
    { color: '#1DD1A1', name: 'メロンジュース' },
    { color: '#A29BFE', name: 'ぶどうジュース' }
  ];

  let level = 0;
  let pouring = false;
  let spilled = false;
  let flavor = FLAVORS[0];
  let rafId = null;

  container.innerHTML = `
    <div class="cb-stage" style="background:linear-gradient(180deg,#FFF9EB,#FFE8CC);">
      <div id="juice-badge" class="cb-badge">🧃 ながおしで そそごう！</div>
      <div class="juice-colors">
        ${FLAVORS.map((f, i) => `<button type="button" class="juice-dot" data-idx="${i}" style="background:${f.color};"></button>`).join('')}
      </div>
      <div class="juice-cup">
        <div id="juice-liq" class="juice-liquid" style="background:${flavor.color};"></div>
      </div>
      <button id="juice-btn" type="button" class="cb-action-btn">🫗 どぼどぼ そそぐ</button>
    </div>
  `;

  const liq = container.querySelector('#juice-liq');
  const badge = container.querySelector('#juice-badge');
  const btn = container.querySelector('#juice-btn');

  container.querySelectorAll('.juice-dot').forEach((d) => {
    d.addEventListener('click', () => {
      flavor = FLAVORS[Number(d.dataset.idx)];
      liq.style.background = flavor.color;
      playFeedback('tap', { element: d });
    });
  });

  function loop() {
    if (pouring && !spilled) {
      level += 0.95;
      liq.style.height = `${Math.min(100, level)}%`;
      if (Math.floor(level) % 10 === 0) playFeedback('pop', { pitch: 300 + level * 4 });
      if (level >= 108) {
        spilled = true;
        pouring = false;
        badge.textContent = '💦 あふれちゃった！ふきふきしよう';
        btn.textContent = '🧻 ふきふきする';
        playFeedback('splash');
      }
    }
    rafId = requestAnimationFrame(loop);
  }

  function startPour() {
    if (spilled) {
      spilled = false;
      level = 0;
      liq.style.height = '0%';
      badge.textContent = '✨ ピカピカ！また そそごう！';
      btn.textContent = '🫗 どぼどぼ そそぐ';
      playFeedback('complete');
      return;
    }
    pouring = true;
    badge.textContent = `🧃 ${flavor.name} どぼどぼ…`;
  }
  function stopPour() {
    if (pouring && level >= 70 && level < 105) {
      badge.textContent = '✨ ちょうどいい！おいしそう！';
      playFeedback('rare');
      const r = liq.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top, 18);
    }
    pouring = false;
  }

  function onOrient(e) {
    if (typeof e.gamma === 'number' && Math.abs(e.gamma) > 28 && !spilled) {
      pouring = true;
    }
  }

  btn.addEventListener('pointerdown', startPour);
  window.addEventListener('pointerup', stopPour);
  window.addEventListener('deviceorientation', onOrient);
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointerup', stopPour);
    window.removeEventListener('deviceorientation', onOrient);
  };
}

/* #9 ぐらぐら！ソフトクリームやさん */
export function mountSoftCreamGame(container) {
  injectStyles();
  let layers = 0;
  let holding = false;
  let fallen = false;
  let interval = null;

  container.innerHTML = `
    <div class="cb-stage" style="background:linear-gradient(180deg,#FFE8F7,#FFF9EB);">
      <div id="soft-badge" class="cb-badge">🍦 ながおしで つみあげよう！</div>
      <div id="soft-stack" class="soft-stack">
        <div class="soft-cone"></div>
      </div>
      <button id="soft-btn" type="button" class="cb-action-btn">🍦 ぐいーっと だす！</button>
    </div>
  `;

  const stack = container.querySelector('#soft-stack');
  const badge = container.querySelector('#soft-badge');
  const btn = container.querySelector('#soft-btn');

  function reset() {
    layers = 0;
    fallen = false;
    stack.style.transform = 'rotate(0deg)';
    stack.innerHTML = '<div class="soft-cone"></div>';
    badge.textContent = '🍦 ながおしで つみあげよう！';
    btn.textContent = '🍦 ぐいーっと だす！';
  }

  function addLayer() {
    if (fallen) return;
    layers += 1;
    const div = document.createElement('div');
    div.className = 'soft-layer';
    div.style.width = `${Math.max(36, 118 - layers * 8)}px`;
    stack.insertBefore(div, stack.firstChild);
    const sway = (layers % 2 === 0 ? 1 : -1) * Math.min(14, layers * 1.6);
    stack.style.transform = `rotate(${sway}deg)`;
    playFeedback('pop', { pitch: 380 + layers * 45 });

    if (layers >= 9) {
      fallen = true;
      holding = false;
      stack.style.transform = 'rotate(68deg) translateY(30px)';
      badge.textContent = '😆 ベチャッ！たおれちゃった！';
      btn.textContent = '🍦 もういっかい！';
      playFeedback('impact');
    }
  }

  interval = window.setInterval(() => {
    if (holding && !fallen) addLayer();
  }, 260);

  btn.addEventListener('pointerdown', () => {
    if (fallen) { reset(); return; }
    holding = true;
    addLayer();
  });
  function stopHold() {
    if (holding && layers >= 3 && !fallen) {
      badge.textContent = `✨ ${layers}だん ソフトかんせい！`;
      playFeedback('rare');
      const r = stack.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + 60, 20);
    }
    holding = false;
  }
  window.addEventListener('pointerup', stopHold);

  return () => {
    window.clearInterval(interval);
    window.removeEventListener('pointerup', stopHold);
  };
}

/* #10 しゃかしゃか！はみがき＆むしばいきん */
export function mountBrushingGame(container) {
  injectStyles();
  const POSITIONS = [
    [22, 24], [62, 22], [42, 46], [24, 62], [64, 58], [46, 26]
  ];
  let cleaned = 0;
  let resetTimer = null;

  container.innerHTML = `
    <div class="cb-stage" style="background:linear-gradient(180deg,#DFF9FB,#C7ECEE);">
      <div id="tooth-badge" class="cb-badge">🪥 しゃかしゃか こすろう！</div>
      <div id="tooth-wrap" class="tooth-wrap">
        <svg viewBox="0 0 240 230" width="240" height="230">
          <path d="M55 42 C30 68, 36 140, 62 196 C76 222, 102 212, 112 174 C116 160, 124 160, 128 174 C138 212, 164 222, 178 196 C204 140, 210 68, 185 42 C164 20, 134 32, 120 44 C106 32, 76 20, 55 42 Z"
                fill="#FFFFFF" stroke="#7ED6DF" stroke-width="8"/>
          <circle cx="96" cy="108" r="7" fill="#2D3436"/>
          <circle cx="144" cy="108" r="7" fill="#2D3436"/>
          <path d="M108 128 Q120 140 132 128" fill="none" stroke="#2D3436" stroke-width="5" stroke-linecap="round"/>
        </svg>
        <div id="tooth-germs" style="position:absolute;inset:0;"></div>
      </div>
    </div>
  `;

  const germsBox = container.querySelector('#tooth-germs');
  const badge = container.querySelector('#tooth-badge');
  let scrubbing = false;

  function spawnGerms() {
    cleaned = 0;
    badge.textContent = '🪥 しゃかしゃか こすろう！';
    germsBox.innerHTML = POSITIONS.map(([x, y], i) =>
      `<div class="tooth-germ" data-idx="${i}" style="left:${x}%;top:${y}%;">🦠</div>`
    ).join('');
  }

  function cleanGerm(el) {
    if (!el || el.classList.contains('is-clean')) return;
    el.classList.add('is-clean');
    cleaned += 1;
    playFeedback('pop', { pitch: 520 + cleaned * 60 });

    if (cleaned >= POSITIONS.length) {
      badge.textContent = '✨ ピッカピカに なったよ！';
      playFeedback('complete');
      const r = germsBox.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 26);
      resetTimer = window.setTimeout(spawnGerms, 1500);
    }
  }

  function scrubAt(x, y) {
    const el = document.elementFromPoint(x, y);
    if (el && el.classList && el.classList.contains('tooth-germ')) {
      cleanGerm(el);
    }
  }

  germsBox.addEventListener('pointerdown', (e) => { scrubbing = true; scrubAt(e.clientX, e.clientY); });
  germsBox.addEventListener('pointermove', (e) => { if (scrubbing) scrubAt(e.clientX, e.clientY); });
  window.addEventListener('pointerup', () => { scrubbing = false; });

  spawnGerms();

  return () => {
    window.clearTimeout(resetTimer);
  };
}

/* #11 トントン！おやさいカット */
export function mountVeggieCutGame(container) {
  injectStyles();
  const VEGGIES = [
    { emoji: '🥕', name: 'ニンジン' },
    { emoji: '🍅', name: 'トマト' },
    { emoji: '🥒', name: 'きゅうり' },
    { emoji: '🍌', name: 'バナナ' }
  ];

  let vIdx = 0;
  let cuts = 0;
  let resetTimer = null;

  container.innerHTML = `
    <div class="cb-stage" style="background:linear-gradient(180deg,#E8F8E8,#C8F7C5);">
      <div id="veg-badge" class="cb-badge">🔪 トントン きろう！</div>
      <div id="veg-board" class="veg-board"></div>
      <button id="veg-tap" type="button" class="cb-action-btn">🔪 トントン！</button>
    </div>
  `;

  const board = container.querySelector('#veg-board');
  const badge = container.querySelector('#veg-badge');
  const tapBtn = container.querySelector('#veg-tap');

  function renderVeg() {
    const v = VEGGIES[vIdx];
    const pieces = Math.max(1, cuts + 1);
    board.innerHTML = Array.from({ length: pieces }, () =>
      `<span class="veg-slice">${v.emoji}</span>`
    ).join('');
  }

  function chop() {
    if (cuts >= 4) return;
    cuts += 1;
    renderVeg();
    playFeedback('chop', { element: board, pitch: 240 + cuts * 50 });

    if (cuts >= 4) {
      badge.textContent = `✨ ${VEGGIES[vIdx].name} きれたよー！`;
      playFeedback('complete');
      const r = board.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 20);
      resetTimer = window.setTimeout(() => {
        vIdx = (vIdx + 1) % VEGGIES.length;
        cuts = 0;
        badge.textContent = `🔪 つぎは ${VEGGIES[vIdx].name}！`;
        renderVeg();
      }, 1100);
    }
  }

  board.addEventListener('pointerdown', chop);
  tapBtn.addEventListener('click', chop);
  renderVeg();

  return () => {
    window.clearTimeout(resetTimer);
  };
}

/* #12 チン！電子レンジ＆トースター */
export function mountMicrowaveGame(container) {
  injectStyles();
  const ITEMS = [
    { raw: '🍞', done: '🥪', name: 'こんがりトースト！' },
    { raw: '🌽', done: '🍿', name: 'ポップコーン！' },
    { raw: '🥚', done: '🍮', name: 'ぷるぷるプリン！' },
    { raw: '🍕', done: '🍕', name: 'アツアツピザ！' }
  ];

  let cooking = false;
  let timer = null;

  container.innerHTML = `
    <div class="cb-stage" style="background:linear-gradient(180deg,#FFF3E0,#FFE0B2);">
      <div id="mw-badge" class="cb-badge">⏲️ たべものを えらんでね！</div>
      <div class="mw-box">
        <div id="mw-win" class="mw-window"><span>🍽️</span></div>
      </div>
      <div class="mw-foods">
        ${ITEMS.map((it, i) => `<button type="button" class="mw-food-btn" data-idx="${i}">${it.raw}</button>`).join('')}
      </div>
    </div>
  `;

  const win = container.querySelector('#mw-win');
  const badge = container.querySelector('#mw-badge');

  container.querySelectorAll('.mw-food-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (cooking) return;
      cooking = true;
      const item = ITEMS[Number(btn.dataset.idx)];
      win.innerHTML = `<span>${item.raw}</span>`;
      win.classList.add('is-cooking');
      playFeedback('tap', { element: btn });

      let sec = 3;
      badge.textContent = `⏲️ あたためちゅう… ${sec}`;
      timer = window.setInterval(() => {
        sec -= 1;
        if (sec > 0) {
          badge.textContent = `⏲️ あたためちゅう… ${sec}`;
          playFeedback('tick');
        } else {
          window.clearInterval(timer);
          win.classList.remove('is-cooking');
          win.innerHTML = `<span>${item.done}</span>`;
          badge.textContent = `🔔 チン！${item.name}`;
          playFeedback('ding', { element: win });
          const r = win.getBoundingClientRect();
          spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 24);
          cooking = false;
        }
      }, 650);
    });
  });

  return () => {
    window.clearInterval(timer);
  };
}
