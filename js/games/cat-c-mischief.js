/**
 * games/cat-c-mischief.js (v0.1)
 * カテゴリC: いたずら・感触・ストレス発散系
 * (#13 シャンプーあわあわ, #15 前髪カット, #16 くもりガラス, #17 おえかき＆やぶる, #18 シール貼り放題)
 */

import { playFeedback, spawnConfetti } from '../feedback.js';

const STYLE_ID = 'style-cat-c';

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .cc-stage {
      position: relative; width: 100%; height: 100%;
      border-radius: 28px; overflow: hidden;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      box-shadow: inset 0 0 0 4px rgba(255,255,255,0.85);
      touch-action: none;
    }
    .cc-badge {
      position: absolute; top: 14px; left: 50%; transform: translateX(-50%);
      background: rgba(255,255,255,0.92); border-radius: 999px;
      padding: 6px 18px; font-size: 18px; font-weight: 900; color: #2D3436;
      box-shadow: 0 5px 14px rgba(0,0,0,0.12); z-index: 20; white-space: nowrap;
    }
    .cc-bar {
      position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%);
      display: flex; gap: 10px; z-index: 22;
    }
    .cc-btn {
      border: 4px solid #FFFFFF; border-radius: 999px; padding: 12px 22px;
      font-size: 18px; font-weight: 900; font-family: inherit;
      background: linear-gradient(135deg,#54A0FF,#2E86DE); color: #FFFFFF;
      box-shadow: 0 6px 0 #1E5FA3; cursor: pointer; white-space: nowrap;
    }
    .cc-btn:active { transform: translateY(4px); box-shadow: 0 2px 0 #1E5FA3; }

    /* #13 シャンプーあわあわ */
    .foam-blob {
      position: absolute; border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #FFFFFF 0%, #E8F8FF 75%, #C7ECEE 100%);
      border: 2px solid rgba(255,255,255,0.9);
      pointer-events: none; transform: translate(-50%,-50%) scale(0);
      animation: foam-in 0.22s cubic-bezier(0.34,1.56,0.64,1) forwards;
    }
    @keyframes foam-in { to { transform: translate(-50%,-50%) scale(1); } }

    /* #15 前髪カット */
    .hair-face {
      position: relative; width: 240px; height: 240px; border-radius: 50%;
      background: #FFEAA7; border: 6px solid #FFFFFF;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      box-shadow: 0 14px 26px rgba(0,0,0,0.14);
    }
    .hair-bangs {
      position: absolute; top: -18px; left: 14px; right: 14px; height: 108px;
      display: flex; justify-content: center; gap: 4px;
    }
    .hair-strand {
      flex: 1; height: 100%; border-radius: 0 0 24px 24px;
      background: linear-gradient(180deg,#8D5524,#5C3317);
      cursor: pointer; transition: transform 0.35s ease, opacity 0.35s ease;
    }
    .hair-strand.is-cut {
      transform: translateY(150px) rotate(32deg); opacity: 0; pointer-events: none;
    }

    /* #16 くもりガラス */
    .fog-canvas {
      position: absolute; inset: 0; width: 100%; height: 100%; z-index: 10;
    }
    .fog-view {
      position: absolute; inset: 0; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 10px;
      background: linear-gradient(180deg,#74B9FF,#A8FFE8,#FFEAA7);
      font-size: 86px;
    }

    /* #17 おえかき＆やぶる */
    .rip-paper {
      position: relative; width: min(270px, 82%); height: min(330px, 64%);
      border-radius: 16px; border: 5px solid #FFFFFF;
      display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(4, 1fr);
      gap: 4px; padding: 6px; background: rgba(255,255,255,0.4);
      box-shadow: 0 12px 24px rgba(0,0,0,0.12);
    }
    .rip-piece {
      border-radius: 8px; cursor: pointer;
      transition: transform 0.35s ease, opacity 0.35s ease;
    }
    .rip-piece.is-ripped {
      transform: translateY(120px) rotate(45deg) scale(0.4); opacity: 0; pointer-events: none;
    }

    /* #18 シール貼り放題 */
    .sticker-canvas {
      position: relative; width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
    }
    .sticker-item {
      position: absolute; font-size: 48px; transform: translate(-50%,-50%);
      pointer-events: none; animation: foam-in 0.2s cubic-bezier(0.34,1.56,0.64,1) forwards;
    }
    .sticker-tray {
      position: absolute; bottom: 14px; left: 10px; right: 10px;
      background: rgba(255,255,255,0.92); border-radius: 22px; padding: 8px;
      display: flex; justify-content: space-around; align-items: center; z-index: 22;
      box-shadow: 0 8px 18px rgba(0,0,0,0.14);
    }
    .sticker-pick {
      width: 48px; height: 48px; border-radius: 14px; border: 3px solid transparent;
      background: #FFF9EB; font-size: 28px; cursor: pointer;
    }
    .sticker-pick.is-active { border-color: #FF6B81; background: #FFE3EC; transform: scale(1.1); }
  `;
  document.head.appendChild(style);
}

/* #13 ぶしゅっ！シャンプーあわあわ */
export function mountShampooGame(container) {
  injectStyles();
  let drawing = false;
  let foamCount = 0;

  container.innerHTML = `
    <div class="cc-stage" style="background:linear-gradient(180deg,#DFF9FB,#7ED6DF);">
      <div id="shamp-badge" class="cc-badge">🫧 なぞって あわあわ！</div>
      <div style="font-size:120px;pointer-events:none;opacity:0.9;">🐻</div>
      <div id="foam-layer" style="position:absolute;inset:0;overflow:hidden;"></div>
      <div class="cc-bar">
        <button id="shamp-pump" type="button" class="cc-btn">🧴 ぶしゅっ！</button>
        <button id="shamp-rinse" type="button" class="cc-btn" style="background:linear-gradient(135deg,#1DD1A1,#10AC84);box-shadow:0 6px 0 #0B7A5E;">🚿 シャワー</button>
      </div>
    </div>
  `;

  const layer = container.querySelector('#foam-layer');
  const badge = container.querySelector('#shamp-badge');

  function addFoam(x, y, size = null) {
    if (foamCount > 90) return;
    const rect = layer.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'foam-blob';
    const s = size || (34 + Math.random() * 44);
    el.style.width = `${s}px`;
    el.style.height = `${s}px`;
    el.style.left = `${x - rect.left}px`;
    el.style.top = `${y - rect.top}px`;
    layer.appendChild(el);
    foamCount += 1;
    badge.textContent = `🫧 あわあわ ${foamCount}`;
  }

  layer.addEventListener('pointerdown', (e) => {
    drawing = true;
    addFoam(e.clientX, e.clientY);
    playFeedback('pop', { pitch: 440 + Math.random() * 260 });
  });
  layer.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    addFoam(e.clientX, e.clientY);
    if (foamCount % 4 === 0) playFeedback('pop', { pitch: 520 + Math.random() * 240 });
  });
  window.addEventListener('pointerup', () => { drawing = false; });

  container.querySelector('#shamp-pump').addEventListener('click', () => {
    const r = layer.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      addFoam(r.left + r.width * (0.2 + Math.random() * 0.6), r.top + r.height * (0.25 + Math.random() * 0.5), 54);
    }
    playFeedback('splash');
  });

  container.querySelector('#shamp-rinse').addEventListener('click', () => {
    layer.innerHTML = '';
    foamCount = 0;
    badge.textContent = '✨ さっぱり ピカピカ！';
    playFeedback('complete');
    const r = layer.getBoundingClientRect();
    spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 20);
  });

  return () => {};
}

/* #15 ちょきちょき！前髪カット */
export function mountHaircutGame(container) {
  injectStyles();
  const STRANDS = 7;
  let cutCount = 0;
  let resetTimer = null;

  container.innerHTML = `
    <div class="cc-stage" style="background:linear-gradient(180deg,#FFF3E0,#FFE8F7);">
      <div id="hair-badge" class="cc-badge">✂️ ちょきちょき カット！</div>
      <div class="hair-face">
        <div id="hair-bangs" class="hair-bangs"></div>
        <div style="font-size:32px;display:flex;gap:48px;margin-top:26px;">
          <span>●</span><span>●</span>
        </div>
        <div id="hair-mouth" style="font-size:38px;margin-top:8px;">😊</div>
      </div>
    </div>
  `;

  const bangs = container.querySelector('#hair-bangs');
  const badge = container.querySelector('#hair-badge');
  const mouth = container.querySelector('#hair-mouth');

  function growHair() {
    cutCount = 0;
    badge.textContent = '✂️ ちょきちょき カット！';
    mouth.textContent = '😊';
    bangs.innerHTML = Array.from({ length: STRANDS }, () => `<div class="hair-strand"></div>`).join('');
    bangs.querySelectorAll('.hair-strand').forEach((s) => {
      s.addEventListener('pointerdown', () => cutStrand(s));
      s.addEventListener('pointerenter', (e) => { if (e.buttons > 0) cutStrand(s); });
    });
  }

  function cutStrand(el) {
    if (el.classList.contains('is-cut')) return;
    el.classList.add('is-cut');
    cutCount += 1;
    playFeedback('chop', { pitch: 460 + cutCount * 40 });

    if (cutCount >= STRANDS) {
      mouth.textContent = '😆';
      badge.textContent = '✨ つるつる カッコいい〜！';
      playFeedback('rare');
      const r = bangs.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + 60, 24);
      resetTimer = window.setTimeout(growHair, 1600);
    }
  }

  growHair();
  return () => { window.clearTimeout(resetTimer); };
}

/* #16 らくがき！くもりガラス＆窓ふき */
export function mountFoggyGlassGame(container) {
  injectStyles();
  const VIEWS = ['🌈🌻🦋', '🚀🪐⭐', '🐬🌊🏝️', '🦄🌸✨'];
  let vIdx = 0;

  container.innerHTML = `
    <div class="cc-stage">
      <div id="fog-view" class="fog-view">${VIEWS[0]}</div>
      <canvas id="fog-canvas" class="fog-canvas"></canvas>
      <div class="cc-badge">👆 ゆびで ふきふき！</div>
      <div class="cc-bar">
        <button id="fog-refog" type="button" class="cc-btn">🌫️ また くもらせる</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#fog-canvas');
  const viewEl = container.querySelector('#fog-view');
  const ctx = canvas.getContext('2d');
  let wiping = false;

  function fillFog() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width));
    canvas.height = Math.max(1, Math.floor(rect.height));
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(235, 245, 255, 0.94)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'destination-out';
  }

  function wipe(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  canvas.addEventListener('pointerdown', (e) => {
    wiping = true;
    wipe(e.clientX, e.clientY);
    playFeedback('tap', { pitch: 600 });
  });
  canvas.addEventListener('pointermove', (e) => {
    if (wiping) wipe(e.clientX, e.clientY);
  });
  window.addEventListener('pointerup', () => { wiping = false; });

  function refog() {
    vIdx = (vIdx + 1) % VIEWS.length;
    viewEl.textContent = VIEWS[vIdx];
    fillFog();
    playFeedback('whoosh');
  }

  container.querySelector('#fog-refog').addEventListener('click', refog);

  function onMotion(e) {
    const a = e.accelerationIncludingGravity;
    if (a && Math.abs(a.x) + Math.abs(a.y) > 26) refog();
  }
  window.addEventListener('devicemotion', onMotion);
  requestAnimationFrame(fillFog);

  return () => {
    window.removeEventListener('devicemotion', onMotion);
  };
}

/* #17 ぐしゃぐしゃ！おえかき＆やぶる */
export function mountRipPaperGame(container) {
  injectStyles();
  const COLORS = ['#FF6B81', '#FFD32A', '#54A0FF', '#1DD1A1', '#FF9FF3'];
  let colorIdx = 0;
  let left = 12;
  let resetTimer = null;

  container.innerHTML = `
    <div class="cc-stage" style="background:linear-gradient(180deg,#FFF9EB,#FCE4EC);">
      <div id="rip-badge" class="cc-badge">📄 ビリビリ やぶろう！</div>
      <div id="rip-paper" class="rip-paper"></div>
    </div>
  `;

  const paper = container.querySelector('#rip-paper');
  const badge = container.querySelector('#rip-badge');
  let swiping = false;

  function makePaper() {
    left = 12;
    const col = COLORS[colorIdx % COLORS.length];
    colorIdx += 1;
    badge.textContent = '📄 ビリビリ やぶろう！';
    paper.innerHTML = Array.from({ length: 12 }, () =>
      `<div class="rip-piece" style="background:${col};"></div>`
    ).join('');
  }

  function ripEl(el) {
    if (!el || el.classList.contains('is-ripped')) return;
    el.classList.add('is-ripped');
    left -= 1;
    playFeedback('rip');

    if (left <= 0) {
      badge.textContent = '🎉 ぜんぶ ビリビリ！';
      playFeedback('complete');
      const r = paper.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 26);
      resetTimer = window.setTimeout(makePaper, 1000);
    }
  }

  function checkAt(x, y) {
    const el = document.elementFromPoint(x, y);
    if (el && el.classList && el.classList.contains('rip-piece')) ripEl(el);
  }

  paper.addEventListener('pointerdown', (e) => { swiping = true; checkAt(e.clientX, e.clientY); });
  paper.addEventListener('pointermove', (e) => { if (swiping) checkAt(e.clientX, e.clientY); });
  window.addEventListener('pointerup', () => { swiping = false; });

  makePaper();
  return () => { window.clearTimeout(resetTimer); };
}

/* #18 ぺたぺた！シール貼り放題 */
export function mountStickerGame(container) {
  injectStyles();
  const STICKERS = ['🕶️', '🎀', '👑', '⭐', '💖', '🌸'];
  let selected = STICKERS[0];

  container.innerHTML = `
    <div class="cc-stage" style="background:linear-gradient(180deg,#FFF3C4,#FFE0F0);">
      <div class="cc-badge">✨ ぺたぺた はろう！</div>
      <div id="sticker-canvas" class="sticker-canvas">
        <div style="font-size:180px;pointer-events:none;user-select:none;">🐶</div>
        <div id="sticker-layer" style="position:absolute;inset:0;pointer-events:none;"></div>
      </div>
      <div class="sticker-tray">
        ${STICKERS.map((s, i) => `<button type="button" class="sticker-pick ${i === 0 ? 'is-active' : ''}" data-s="${s}">${s}</button>`).join('')}
        <button id="sticker-clear" type="button" class="sticker-pick">🗑️</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#sticker-canvas');
  const layer = container.querySelector('#sticker-layer');

  container.querySelectorAll('.sticker-pick[data-s]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selected = btn.dataset.s;
      container.querySelectorAll('.sticker-pick[data-s]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      playFeedback('tap', { element: btn });
    });
  });

  container.querySelector('#sticker-clear').addEventListener('click', (e) => {
    e.stopPropagation();
    layer.innerHTML = '';
    playFeedback('whoosh');
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const item = document.createElement('div');
    item.className = 'sticker-item';
    item.textContent = selected;
    item.style.left = `${e.clientX - rect.left}px`;
    item.style.top = `${e.clientY - rect.top}px`;
    layer.appendChild(item);
    playFeedback('pop', { pitch: 560 + Math.random() * 200 });
  });

  return () => {};
}
