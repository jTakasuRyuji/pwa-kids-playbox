/**
 * games/bubble-wrap.js
 * #14 プチプチ！無限つぶし＆スライム（マルチタップ＋激レア巨大プチプチ）
 */

import { playFeedback, spawnConfetti } from '../feedback.js';

const STYLE_ID = 'style-game-bubble';

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .bw-root {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 28px;
      background: linear-gradient(160deg, #C7F9EC 0%, #E0FCFF 55%, #D6E9FF 100%);
      box-shadow: inset 0 0 0 4px rgba(255, 255, 255, 0.85);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 18px 14px;
      overflow: hidden;
      touch-action: none;
    }

    .bw-header {
      position: absolute;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(255, 255, 255, 0.9);
      border: 3px solid #1DD1A1;
      border-radius: 999px;
      padding: 5px 16px;
      font-size: 16px;
      font-weight: 900;
      color: #0B7A5E;
      display: flex;
      align-items: center;
      gap: 8px;
      z-index: 10;
      box-shadow: 0 5px 12px rgba(16, 172, 132, 0.14);
    }

    .bw-sheet {
      width: 100%;
      max-width: 360px;
      margin-top: 30px;
      aspect-ratio: 4 / 5;
      max-height: calc(100% - 44px);
      background: rgba(255, 255, 255, 0.56);
      border: 4px solid rgba(255, 255, 255, 0.95);
      border-radius: 26px;
      padding: 12px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      grid-template-rows: repeat(5, 1fr);
      gap: 10px;
      box-shadow: 0 14px 28px rgba(16, 172, 132, 0.14);
      animation: bw-sheet-in 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes bw-sheet-in {
      0% { opacity: 0; transform: translateY(40px) scale(0.92); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }

    .bw-bubble {
      position: relative;
      border: none;
      padding: 0;
      border-radius: 50%;
      cursor: pointer;
      background: radial-gradient(circle at 32% 28%, #FFFFFF 0%, var(--b-light, #A8FFE8) 38%, var(--b-main, #48DBFB) 100%);
      box-shadow:
        inset -4px -6px 10px rgba(0, 0, 0, 0.12),
        inset 4px 5px 8px rgba(255, 255, 255, 0.9),
        0 6px 10px rgba(0, 0, 0, 0.10);
      transition: transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.12s ease, opacity 0.15s ease;
    }

    /* ハイライトのツヤ */
    .bw-bubble::before {
      content: "";
      position: absolute;
      top: 18%;
      left: 22%;
      width: 28%;
      height: 18%;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.88);
      transform: rotate(-28deg);
      pointer-events: none;
    }

    .bw-bubble:active:not(.is-popped) {
      transform: scale(0.86);
    }

    /* 激レア 2x2 巨大レインボープチプチ */
    .bw-bubble--giant {
      grid-column: span 2;
      grid-row: span 2;
      background: radial-gradient(circle at 30% 25%, #FFFFFF 0%, #FFEAA7 28%, #FF9FF3 62%, #54A0FF 100%);
      box-shadow:
        inset -6px -8px 14px rgba(0, 0, 0, 0.16),
        inset 6px 6px 12px rgba(255, 255, 255, 0.95),
        0 0 0 4px rgba(255, 211, 42, 0.55),
        0 10px 18px rgba(243, 104, 224, 0.28);
      animation: bw-giant-pulse 1.8s ease-in-out infinite;
    }

    @keyframes bw-giant-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.045); }
    }

    /* 潰れた状態 */
    .bw-bubble.is-popped {
      animation: none;
      transform: scale(0.86);
      background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.45) 0%, rgba(160, 210, 215, 0.35) 100%);
      box-shadow:
        inset 2px 3px 6px rgba(0, 0, 0, 0.14),
        inset -2px -2px 4px rgba(255, 255, 255, 0.6);
      opacity: 0.62;
    }

    .bw-bubble.is-popped::before {
      display: none;
    }

    .bw-bubble.is-popped::after {
      content: "";
      position: absolute;
      inset: 22%;
      border-radius: 50%;
      border: 2px dashed rgba(255, 255, 255, 0.75);
      transform: rotate(18deg) scaleY(0.72);
    }

    /* 弾けるリング演出 */
    .bw-pop-ring {
      position: fixed;
      width: 56px;
      height: 56px;
      margin-left: -28px;
      margin-top: -28px;
      border-radius: 50%;
      border: 4px solid #1DD1A1;
      pointer-events: none;
      z-index: 40;
      animation: bw-ring-burst 0.34s ease-out forwards;
    }

    @keyframes bw-ring-burst {
      0% { transform: scale(0.4); opacity: 1; }
      100% { transform: scale(1.75); opacity: 0; }
    }

    .bw-clear-toast {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0.7);
      background: linear-gradient(135deg, #FFD32A, #FF9F43);
      color: #FFFFFF;
      font-size: 26px;
      font-weight: 900;
      padding: 14px 28px;
      border-radius: 999px;
      border: 4px solid #FFFFFF;
      box-shadow: 0 14px 30px rgba(0, 0, 0, 0.22);
      opacity: 0;
      pointer-events: none;
      z-index: 30;
      transition: opacity 0.25s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .bw-clear-toast.is-show {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  `;
  document.head.appendChild(style);
}

const BUBBLE_PALETTE = [
  ['#C8FFF4', '#1DD1A1'],
  ['#D6EEFF', '#54A0FF'],
  ['#FFF3C4', '#FECA57'],
  ['#FFE0FA', '#FF9FF3']
];

export function mountBubbleWrapGame(container) {
  injectStyles();

  let totalPopped = 0;
  let remainingOnSheet = 0;
  let resetTimer = null;
  let isPointerDown = false;

  container.innerHTML = `
    <div class="bw-root">
      <div class="bw-header">
        <span>🫧</span>
        <span id="bw-count">0</span>
      </div>
      <div id="bw-sheet-slot" style="width:100%; height:100%; display:flex; align-items:center; justify-content:center;"></div>
      <div id="bw-clear-toast" class="bw-clear-toast">ぜんぶ プチッ！✨</div>
    </div>
  `;

  const root = container.querySelector('.bw-root');
  const slot = container.querySelector('#bw-sheet-slot');
  const countEl = container.querySelector('#bw-count');
  const clearToast = container.querySelector('#bw-clear-toast');

  function spawnRing(x, y, isGiant) {
    const ring = document.createElement('div');
    ring.className = 'bw-pop-ring';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    if (isGiant) {
      ring.style.width = '110px';
      ring.style.height = '110px';
      ring.style.marginLeft = '-55px';
      ring.style.marginTop = '-55px';
      ring.style.borderColor = '#FF9FF3';
      ring.style.borderWidth = '6px';
    }
    document.body.appendChild(ring);
    window.setTimeout(() => ring.remove(), 360);
  }

  function popBubble(btn) {
    if (!btn || btn.classList.contains('is-popped')) return;

    btn.classList.add('is-popped');
    const isGiant = btn.dataset.giant === 'true';
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    totalPopped += isGiant ? 4 : 1;
    remainingOnSheet -= 1;
    countEl.textContent = String(totalPopped);

    spawnRing(cx, cy, isGiant);

    if (isGiant) {
      playFeedback('giantPop');
      spawnConfetti(cx, cy, 26);
    } else {
      playFeedback('pop', { pitch: 480 + Math.random() * 280 });
    }

    if (remainingOnSheet <= 0) {
      playFeedback('complete');
      clearToast.classList.add('is-show');
      const r = root.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 30);

      resetTimer = window.setTimeout(() => {
        clearToast.classList.remove('is-show');
        buildSheet();
      }, 1150);
    }
  }

  function buildSheet() {
    slot.innerHTML = '';
    const sheet = document.createElement('div');
    sheet.className = 'bw-sheet';

    // 4x5 = 20セルのうち、2x2の巨大プチプチを1個含める => 合計17個のボタン
    const totalItems = 17;
    const giantIndex = Math.floor(Math.random() * 9); // 上〜中段に収まりやすい位置
    remainingOnSheet = totalItems;

    for (let i = 0; i < totalItems; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bw-bubble';

      if (i === giantIndex) {
        btn.classList.add('bw-bubble--giant');
        btn.dataset.giant = 'true';
        btn.setAttribute('aria-label', 'おおきなプチプチ');
      } else {
        const [light, main] = BUBBLE_PALETTE[i % BUBBLE_PALETTE.length];
        btn.style.setProperty('--b-light', light);
        btn.style.setProperty('--b-main', main);
        btn.setAttribute('aria-label', 'プチプチ');
      }

      // マルチタッチ即時反応
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        isPointerDown = true;
        popBubble(btn);
      });

      // 指を滑らせてもプチプチ潰せる
      btn.addEventListener('pointerenter', () => {
        if (isPointerDown) popBubble(btn);
      });

      sheet.appendChild(btn);
    }

    slot.appendChild(sheet);
  }

  // タッチ移動時の複数指なぞり対応
  function onTouchMove(e) {
    const touches = e.touches || [];
    for (let i = 0; i < touches.length; i++) {
      const t = touches[i];
      const el = document.elementFromPoint(t.clientX, t.clientY);
      if (el && el.classList && el.classList.contains('bw-bubble')) {
        popBubble(el);
      }
    }
  }

  function onPointerUp() {
    isPointerDown = false;
  }

  root.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  buildSheet();

  return () => {
    window.clearTimeout(resetTimer);
    root.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
  };
}
