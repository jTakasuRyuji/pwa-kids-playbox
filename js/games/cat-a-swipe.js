/**
 * games/cat-a-swipe.js (v0.1)
 * カテゴリA: 縦スワイプ・引っ張り系 (#3 エレベーター, #4 つりざお, #5 カーテン, #6 ガチャガチャ)
 */

import { playFeedback, spawnConfetti } from '../feedback.js';

const STYLE_ID = 'style-cat-a';

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .ca-stage {
      position: relative; width: 100%; height: 100%;
      border-radius: 28px; overflow: hidden;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      box-shadow: inset 0 0 0 4px rgba(255,255,255,0.8);
      touch-action: none;
    }
    .ca-badge {
      position: absolute; top: 14px; left: 50%; transform: translateX(-50%);
      background: rgba(255,255,255,0.92); border-radius: 999px;
      padding: 6px 18px; font-size: 18px; font-weight: 900; color: #2D3436;
      box-shadow: 0 5px 14px rgba(0,0,0,0.12); z-index: 20; white-space: nowrap;
    }
    /* #3 エレベーター */
    .elv-frame {
      position: relative; width: min(500px, 90%); height: min(640px, 72%);
      background: #2D3436; border-radius: 24px; border: 6px solid #FFFFFF;
      overflow: hidden; box-shadow: 0 14px 28px rgba(0,0,0,0.2);
    }
    .elv-world {
      position: absolute; inset: 0; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 10px;
      font-size: 24px; font-weight: 900; color: #FFFFFF; text-shadow: 0 3px 8px rgba(0,0,0,0.25);
    }
    .elv-world-emoji { font-size: 86px; animation: elv-bounce 1.5s ease-in-out infinite; }
    @keyframes elv-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
    .elv-door {
      position: absolute; top: 0; bottom: 0; width: 50%;
      background: linear-gradient(180deg, #DFE6E9 0%, #B2BEC3 100%);
      transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1); z-index: 5;
      display: flex; align-items: center; justify-content: center;
    }
    .elv-door--l { left: 0; border-right: 3px solid #636E72; }
    .elv-door--r { right: 0; border-left: 3px solid #636E72; }
    .elv-frame.is-open .elv-door--l { transform: translateX(-92%); }
    .elv-frame.is-open .elv-door--r { transform: translateX(92%); }
    .elv-controls { display: flex; gap: 18px; margin-top: 18px; z-index: 15; }
    .elv-btn {
      width: 72px; height: 72px; border-radius: 50%; border: 4px solid #FFFFFF;
      background: linear-gradient(135deg, #FFD32A, #FF9F43); color: #FFFFFF;
      font-size: 30px; font-weight: 900; box-shadow: 0 6px 0 #CC7522; cursor: pointer;
    }
    .elv-btn:active { transform: translateY(4px); box-shadow: 0 2px 0 #CC7522; }

    /* #4 つりざお */
    .fish-sea {
      position: absolute; inset: 0;
      background: linear-gradient(180deg, #81ECEC 0%, #74B9FF 42%, #0984E3 43%, #0652DD 100%);
    }
    .fish-line {
      position: absolute; top: 0; left: 50%; width: 4px; background: #FFFFFF;
      transform: translateX(-50%); transition: height 0.35s ease;
    }
    .fish-float {
      position: absolute; left: 50%; transform: translateX(-50%);
      width: 44px; height: 44px; border-radius: 50%;
      background: linear-gradient(180deg, #FF6B81 50%, #FFFFFF 50%);
      border: 4px solid #FFFFFF; box-shadow: 0 6px 14px rgba(0,0,0,0.2);
      transition: top 0.35s ease;
    }
    .fish-float.is-bite { animation: fish-bite 0.16s linear infinite; }
    @keyframes fish-bite { 0%,100%{transform:translate(-50%,0)} 50%{transform:translate(-50%,12px)} }
    .fish-catch {
      position: absolute; left: 50%; top: 30%; transform: translate(-50%, 60px) scale(0.4);
      font-size: 96px; opacity: 0; pointer-events: none; z-index: 18;
      transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease;
    }
    .fish-catch.is-show { opacity: 1; transform: translate(-50%, -20px) scale(1.15); }
    .fish-prompt {
      position: absolute; bottom: 26px; left: 50%; transform: translateX(-50%);
      background: rgba(255,255,255,0.92); color: #0984E3; font-size: 20px; font-weight: 900;
      padding: 12px 24px; border-radius: 999px; z-index: 15; white-space: nowrap;
      box-shadow: 0 8px 18px rgba(0,0,0,0.18);
    }

    /* #5 カーテン */
    .curtain-window {
      position: relative; width: min(520px, 92%); height: min(680px, 74%);
      border-radius: 26px; border: 8px solid #FFF9EB; overflow: hidden;
      box-shadow: 0 14px 28px rgba(0,0,0,0.18);
    }
    .curtain-scene {
      position: absolute; inset: 0; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 12px;
      color: #FFFFFF; font-size: 24px; font-weight: 900;
    }
    .curtain-panel {
      position: absolute; top: 0; left: 0; right: 0; height: 100%;
      background: repeating-linear-gradient(90deg, #FF7675 0px, #FF7675 26px, #E15F5E 26px, #E15F5E 44px);
      border-bottom: 12px solid #FFD32A;
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      display: flex; align-items: flex-end; justify-content: center; padding-bottom: 22px;
      z-index: 10;
    }
    .curtain-window.is-open .curtain-panel { transform: translateY(-86%); }

    /* #6 ガチャガチャ */
    .gacha-machine {
      position: relative; width: min(340px, 86%); height: min(440px, 68%);
      display: flex; flex-direction: column; align-items: center;
    }
    .gacha-dome {
      width: 210px; height: 175px; border-radius: 50% 50% 34% 34%;
      background: radial-gradient(circle at 30% 25%, rgba(255,255,255,0.9), rgba(200,235,255,0.5));
      border: 6px solid #FFFFFF; position: relative; overflow: hidden;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; padding: 18px;
    }
    .gacha-ball-mini {
      width: 38px; height: 38px; border-radius: 50%; border: 3px solid #FFFFFF;
    }
    .gacha-base {
      width: 200px; height: 150px; margin-top: -16px; border-radius: 24px;
      background: linear-gradient(180deg, #FF6B81, #EE5253); border: 5px solid #FFFFFF;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
      box-shadow: 0 12px 24px rgba(238,82,83,0.28);
    }
    .gacha-dial {
      width: 78px; height: 78px; border-radius: 50%; background: #FFF9EB;
      border: 5px solid #FFD32A; display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .gacha-dial-bar { width: 54px; height: 14px; border-radius: 8px; background: #FF9F43; }
    .gacha-capsule {
      position: absolute; inset: 0; background: rgba(15,23,42,0.55); backdrop-filter: blur(4px);
      display: none; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
      z-index: 25;
    }
    .gacha-capsule.is-show { display: flex; }
    .gacha-cap-btn {
      width: 170px; height: 170px; border-radius: 50%; border: 6px solid #FFFFFF;
      background: linear-gradient(180deg, #FFD32A 50%, #FFFFFF 50%);
      font-size: 64px; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 16px 30px rgba(0,0,0,0.28); cursor: pointer;
    }
  `;
  document.head.appendChild(style);
}

/* =========================================================
   #3 どきどき！エレベーター探検
   ========================================================= */
export function mountElevatorGame(container) {
  injectStyles();
  const FLOORS = [
    { num: '1F', name: 'おふろのくに', emoji: '🛁', bg: 'linear-gradient(180deg,#74B9FF,#A8FFE8)' },
    { num: '2F', name: 'おかしこうじょう', emoji: '🍭', bg: 'linear-gradient(180deg,#FF9FF3,#FFEAA7)' },
    { num: '3F', name: 'きょうりゅうパーク', emoji: '🦕', bg: 'linear-gradient(180deg,#55EFC4,#00B894)' },
    { num: '4F', name: 'にじのくも', emoji: '🌈', bg: 'linear-gradient(180deg,#81ECEC,#FDCB6E)' },
    { num: '5F', name: 'うちゅうステーション', emoji: '🚀', bg: 'linear-gradient(180deg,#2C3E6B,#6C5CE7)' }
  ];

  let floorIdx = 0;
  let busy = false;
  let startY = 0;
  let timer = null;

  container.innerHTML = `
    <div class="ca-stage" style="background:linear-gradient(180deg,#FFF3C4,#FFE082);">
      <div id="elv-badge" class="ca-badge">1F おふろのくに</div>
      <div id="elv-frame" class="elv-frame is-open">
        <div id="elv-world" class="elv-world" style="background:${FLOORS[0].bg};">
          <div id="elv-emoji" class="elv-world-emoji">${FLOORS[0].emoji}</div>
          <div id="elv-name">${FLOORS[0].name}</div>
        </div>
        <div class="elv-door elv-door--l"></div>
        <div class="elv-door elv-door--r"></div>
      </div>
      <div class="elv-controls">
        <button id="elv-up" type="button" class="elv-btn" aria-label="うえへ">▲</button>
        <button id="elv-down" type="button" class="elv-btn" aria-label="したへ">▼</button>
      </div>
    </div>
  `;

  const root = container.querySelector('.ca-stage');
  const frame = container.querySelector('#elv-frame');
  const world = container.querySelector('#elv-world');
  const emoji = container.querySelector('#elv-emoji');
  const nameEl = container.querySelector('#elv-name');
  const badge = container.querySelector('#elv-badge');

  function moveFloor(delta) {
    if (busy) return;
    busy = true;
    playFeedback('tap');
    frame.classList.remove('is-open');

    timer = window.setTimeout(() => {
      floorIdx = (floorIdx + delta + FLOORS.length) % FLOORS.length;
      const f = FLOORS[floorIdx];
      world.style.background = f.bg;
      emoji.textContent = f.emoji;
      nameEl.textContent = f.name;
      badge.textContent = `${f.num} ${f.name}`;
      frame.classList.add('is-open');
      playFeedback('chime', { element: frame });
      const r = frame.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 16);
      busy = false;
    }, 620);
  }

  container.querySelector('#elv-up').addEventListener('click', () => moveFloor(1));
  container.querySelector('#elv-down').addEventListener('click', () => moveFloor(-1));

  function onDown(e) { startY = e.clientY; }
  function onUp(e) {
    const dy = e.clientY - startY;
    if (Math.abs(dy) > 40) moveFloor(dy < 0 ? 1 : -1);
  }
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointerup', onUp);

  return () => {
    window.clearTimeout(timer);
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointerup', onUp);
  };
}

/* =========================================================
   #4 ざぶーん！つりざお引き上げ
   ========================================================= */
export function mountFishingGame(container) {
  injectStyles();
  const CATCHES = [
    { emoji: '🐠', name: 'おさかな！' },
    { emoji: '🐙', name: 'タコさん！' },
    { emoji: '🐳', name: 'クジラさん！' },
    { emoji: '🦀', name: 'カニさん！' },
    { emoji: '🍬', name: 'おかしつれた！' },
    { emoji: '👑', name: 'たからもの！' }
  ];

  let state = 'ready'; // ready | waiting | biting | caught
  let count = 0;
  let biteTimer = null;
  let resetTimer = null;
  let startY = 0;

  container.innerHTML = `
    <div class="ca-stage">
      <div class="fish-sea"></div>
      <div id="fish-badge" class="ca-badge">🎣 つったよ: 0</div>
      <div id="fish-line" class="fish-line" style="height: 22%;"></div>
      <div id="fish-float" class="fish-float" style="top: 20%;"></div>
      <div id="fish-catch" class="fish-catch">🐠</div>
      <div id="fish-prompt" class="fish-prompt">👇 したにスワイプで つりスタート！</div>
    </div>
  `;

  const root = container.querySelector('.ca-stage');
  const line = container.querySelector('#fish-line');
  const flt = container.querySelector('#fish-float');
  const catchEl = container.querySelector('#fish-catch');
  const promptEl = container.querySelector('#fish-prompt');
  const badge = container.querySelector('#fish-badge');

  function castLine() {
    if (state !== 'ready') return;
    state = 'waiting';
    playFeedback('splash');
    line.style.height = '58%';
    flt.style.top = '56%';
    promptEl.textContent = '🐟 じーっと まってね…';

    biteTimer = window.setTimeout(() => {
      state = 'biting';
      flt.classList.add('is-bite');
      playFeedback('impact');
      promptEl.textContent = '‼️ ブルブル！うえに ひきあげて！';
    }, 900 + Math.random() * 1100);
  }

  function reelUp() {
    if (state !== 'biting') return;
    state = 'caught';
    count += 1;
    badge.textContent = `🎣 つったよ: ${count}`;
    flt.classList.remove('is-bite');
    line.style.height = '22%';
    flt.style.top = '20%';

    const item = CATCHES[Math.floor(Math.random() * CATCHES.length)];
    catchEl.textContent = item.emoji;
    catchEl.classList.add('is-show');
    promptEl.textContent = `✨ ${item.name}`;
    playFeedback('rare', { element: catchEl });

    const r = root.getBoundingClientRect();
    spawnConfetti(r.left + r.width / 2, r.top + r.height * 0.35, 22);

    resetTimer = window.setTimeout(() => {
      catchEl.classList.remove('is-show');
      state = 'ready';
      promptEl.textContent = '👇 したにスワイプで もういっかい！';
    }, 1400);
  }

  function onDown(e) { startY = e.clientY; }
  function onUp(e) {
    const dy = e.clientY - startY;
    if (state === 'ready' && (dy > 25 || Math.abs(dy) < 15)) {
      castLine();
    } else if (state === 'biting' && (dy < -25 || Math.abs(dy) < 15)) {
      reelUp();
    }
  }

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointerup', onUp);

  return () => {
    window.clearTimeout(biteTimer);
    window.clearTimeout(resetTimer);
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointerup', onUp);
  };
}

/* =========================================================
   #5 びろーん！カーテン＆ブラインド
   ========================================================= */
export function mountCurtainGame(container) {
  injectStyles();
  const SCENES = [
    { emoji: '☀️', label: 'おはよう！あさだよ', bg: 'linear-gradient(180deg,#74B9FF,#FFEAA7)' },
    { emoji: '🌈', label: 'きれいな にじ！', bg: 'linear-gradient(180deg,#81ECEC,#FF9FF3)' },
    { emoji: '☔', label: 'しとしと あめふり', bg: 'linear-gradient(180deg,#636E72,#74B9FF)' },
    { emoji: '🌙', label: 'きらきら よるだね', bg: 'linear-gradient(180deg,#192A56,#487EB0)' },
    { emoji: '🦒', label: 'キリンさんが こんにちは！', bg: 'linear-gradient(180deg,#55EFC4,#FDCB6E)' },
    { emoji: '🛸', label: 'UFOが とんでるよ！', bg: 'linear-gradient(180deg,#2C3E6B,#A29BFE)' }
  ];

  let idx = 0;
  let isOpen = false;
  let startY = 0;

  container.innerHTML = `
    <div class="ca-stage" style="background:linear-gradient(180deg,#FFEAA7,#FAB1A0);">
      <div class="ca-badge">🪟 カーテン あけしめ</div>
      <div id="curtain-win" class="curtain-window">
        <div id="curtain-scene" class="curtain-scene" style="background:${SCENES[0].bg};">
          <div id="curtain-emoji" style="font-size:94px;">${SCENES[0].emoji}</div>
          <div id="curtain-label">${SCENES[0].label}</div>
        </div>
        <div class="curtain-panel">
          <span style="background:rgba(255,255,255,0.9);color:#D63031;padding:6px 16px;border-radius:999px;font-weight:900;">
            ⬆️ うえに びろーん！
          </span>
        </div>
      </div>
    </div>
  `;

  const root = container.querySelector('.ca-stage');
  const win = container.querySelector('#curtain-win');
  const scene = container.querySelector('#curtain-scene');
  const emoji = container.querySelector('#curtain-emoji');
  const label = container.querySelector('#curtain-label');

  function toggleCurtain(forceOpen = null) {
    const next = forceOpen !== null ? forceOpen : !isOpen;
    if (next === isOpen) return;
    isOpen = next;
    win.classList.toggle('is-open', isOpen);

    if (isOpen) {
      idx = (idx + 1) % SCENES.length;
      const s = SCENES[idx];
      scene.style.background = s.bg;
      emoji.textContent = s.emoji;
      label.textContent = s.label;
      playFeedback('rare', { element: win });
    } else {
      playFeedback('whoosh');
    }
  }

  function onDown(e) { startY = e.clientY; }
  function onUp(e) {
    const dy = e.clientY - startY;
    if (dy < -25) toggleCurtain(true);
    else if (dy > 25) toggleCurtain(false);
    else toggleCurtain();
  }

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointerup', onUp);

  return () => {
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointerup', onUp);
  };
}

/* =========================================================
   #6 ぽんっ！ガチャガチャ＆カプセル開け
   ========================================================= */
export function mountGachaGame(container) {
  injectStyles();
  const TOYS = ['🐻', '🦄', '🦖', '🚗', '🧁', '🐱', '🤖', '🦋'];
  const COLORS = ['#FF6B81', '#FFD32A', '#1DD1A1', '#54A0FF', '#FF9FF3', '#FF9F43'];

  let angle = 0;
  let tapsNeeded = 0;
  let currentToy = '🐻';
  let collected = 0;

  const miniBalls = Array.from({ length: 12 }, (_, i) =>
    `<div class="gacha-ball-mini" style="background:${COLORS[i % COLORS.length]};"></div>`
  ).join('');

  container.innerHTML = `
    <div class="ca-stage" style="background:linear-gradient(180deg,#FFF0F6,#FFE3EC);">
      <div id="gacha-badge" class="ca-badge">🎁 あつめたよ: 0</div>
      <div class="gacha-machine">
        <div class="gacha-dome">${miniBalls}</div>
        <div class="gacha-base">
          <button id="gacha-dial" type="button" class="gacha-dial" aria-label="まわす">
            <div class="gacha-dial-bar"></div>
          </button>
          <span style="color:#FFFFFF;font-weight:900;font-size:15px;">ポンッと まわしてね！</span>
        </div>
      </div>

      <div id="gacha-overlay" class="gacha-capsule">
        <button id="gacha-cap" type="button" class="gacha-cap-btn">❓</button>
        <div id="gacha-msg" style="color:#FFFFFF;font-size:22px;font-weight:900;">トントン たたいて あけよう！</div>
      </div>
    </div>
  `;

  const dial = container.querySelector('#gacha-dial');
  const overlay = container.querySelector('#gacha-overlay');
  const capBtn = container.querySelector('#gacha-cap');
  const msg = container.querySelector('#gacha-msg');
  const badge = container.querySelector('#gacha-badge');

  function spinDial() {
    if (overlay.classList.contains('is-show')) return;
    angle += 180;
    dial.style.transform = `rotate(${angle}deg)`;
    playFeedback('tick', { speed: 1.2 });
    window.setTimeout(() => playFeedback('pop'), 180);

    window.setTimeout(() => {
      tapsNeeded = 3;
      currentToy = TOYS[Math.floor(Math.random() * TOYS.length)];
      const col = COLORS[Math.floor(Math.random() * COLORS.length)];
      capBtn.style.background = `linear-gradient(180deg, ${col} 50%, #FFFFFF 50%)`;
      capBtn.textContent = '🎁';
      msg.textContent = 'トントン たたいて あけよう！';
      overlay.classList.add('is-show');
    }, 420);
  }

  function tapCapsule() {
    if (tapsNeeded <= 0) {
      overlay.classList.remove('is-show');
      return;
    }
    tapsNeeded -= 1;
    if (tapsNeeded > 0) {
      playFeedback('chop', { element: capBtn, pitch: 380 + (3 - tapsNeeded) * 100 });
      msg.textContent = `あと ${tapsNeeded}かい！`;
    } else {
      collected += 1;
      badge.textContent = `🎁 あつめたよ: ${collected}`;
      capBtn.style.background = '#FFF9EB';
      capBtn.textContent = currentToy;
      msg.textContent = 'やったー！もういっかい タップ！';
      playFeedback('rare', { element: capBtn });
      const r = capBtn.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 26);
    }
  }

  dial.addEventListener('click', spinDial);
  capBtn.addEventListener('click', tapCapsule);

  return () => {
    dial.removeEventListener('click', spinDial);
    capBtn.removeEventListener('click', tapCapsule);
  };
}
