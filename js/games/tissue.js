/**
 * games/tissue.js
 * #1 ティッシュ箱・無限シュポシュポ（上スワイプ）
 */

import { playFeedback, spawnConfetti } from '../feedback.js';

const STYLE_ID = 'style-game-tissue';

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .tissue-root {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      background: linear-gradient(180deg, #B8E7FF 0%, #E8F8FF 58%, #FFF7E0 100%);
      border-radius: 28px;
      overflow: hidden;
      box-shadow: inset 0 0 0 4px rgba(255, 255, 255, 0.7);
      touch-action: none;
    }

    .tissue-clouds {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .tissue-cloud {
      position: absolute;
      background: rgba(255, 255, 255, 0.85);
      border-radius: 999px;
      animation: tissue-cloud-drift 18s linear infinite;
    }

    @keyframes tissue-cloud-drift {
      0% { transform: translateX(-120px); }
      100% { transform: translateX(460px); }
    }

    .tissue-counter {
      position: absolute;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(255, 255, 255, 0.92);
      border: 3px solid #54A0FF;
      border-radius: 999px;
      padding: 6px 18px;
      font-size: 20px;
      font-weight: 900;
      color: #2E86DE;
      display: flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 6px 14px rgba(46, 134, 222, 0.16);
      z-index: 15;
    }

    .tissue-hint {
      position: absolute;
      top: 24%;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      color: #2E86DE;
      font-weight: 800;
      font-size: 17px;
      pointer-events: none;
      z-index: 12;
      animation: tissue-hint-up 1.4s ease-in-out infinite;
      transition: opacity 0.3s ease;
    }

    .tissue-hint.is-hidden {
      opacity: 0;
    }

    @keyframes tissue-hint-up {
      0%, 100% { transform: translate(-50%, 12px); opacity: 0.45; }
      50% { transform: translate(-50%, -14px); opacity: 1; }
    }

    .tissue-sky-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 8;
    }

    .tissue-flying {
      position: absolute;
      left: 50%;
      bottom: 195px;
      width: 170px;
      height: 170px;
      margin-left: -85px;
      pointer-events: none;
      animation: tissue-fly-away 1.15s cubic-bezier(0.22, 0.9, 0.36, 1) forwards;
    }

    @keyframes tissue-fly-away {
      0% {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
      }
      45% {
        opacity: 1;
        transform: translate3d(var(--fly-x, 20px), -230px, 0) rotate(var(--fly-rot, 16deg)) scale(1.08);
      }
      100% {
        opacity: 0;
        transform: translate3d(var(--fly-x2, -30px), -420px, 0) rotate(var(--fly-rot2, -24deg)) scale(0.75);
      }
    }

    .tissue-stage-area {
      position: relative;
      width: 100%;
      height: 310px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding-bottom: 24px;
      z-index: 10;
    }

    .tissue-active-sheet {
      position: absolute;
      bottom: 158px;
      left: 50%;
      width: 164px;
      height: 160px;
      margin-left: -82px;
      transform-origin: center bottom;
      cursor: grab;
      z-index: 11;
      transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);
      filter: drop-shadow(0 8px 14px rgba(46, 134, 222, 0.14));
    }

    .tissue-active-sheet.is-dragging {
      transition: none;
      cursor: grabbing;
    }

    .tissue-active-sheet.is-idle {
      animation: tissue-idle-sway 2.2s ease-in-out infinite;
    }

    @keyframes tissue-idle-sway {
      0%, 100% { transform: translateY(0) rotate(-2deg); }
      50% { transform: translateY(-7px) rotate(2.5deg); }
    }

    .tissue-box-wrap {
      position: relative;
      width: min(290px, 84%);
      height: 162px;
      z-index: 12;
      pointer-events: none;
      transform-origin: center bottom;
      transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .tissue-rare-banner {
      position: absolute;
      top: 72px;
      left: 50%;
      transform: translateX(-50%) scale(0.7);
      background: linear-gradient(135deg, #FF9FF3, #FFD32A, #54A0FF);
      color: #FFFFFF;
      font-size: 22px;
      font-weight: 900;
      padding: 8px 22px;
      border-radius: 999px;
      border: 3px solid #FFFFFF;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18);
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
      opacity: 0;
      pointer-events: none;
      z-index: 20;
      transition: opacity 0.25s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .tissue-rare-banner.is-show {
      opacity: 1;
      transform: translateX(-50%) scale(1);
    }
  `;
  document.head.appendChild(style);
}

const RARE_ITEMS = [
  {
    name: 'にじいろシルク！',
    svg: `
      <svg viewBox="0 0 160 160">
        <defs>
          <linearGradient id="rainbowCloth" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FF6B81"/>
            <stop offset="25%" stop-color="#FFD32A"/>
            <stop offset="50%" stop-color="#1DD1A1"/>
            <stop offset="75%" stop-color="#54A0FF"/>
            <stop offset="100%" stop-color="#A29BFE"/>
          </linearGradient>
        </defs>
        <path d="M34 150 C14 96, 36 30, 80 22 C124 14, 148 80, 126 150 Z" fill="url(#rainbowCloth)" stroke="#FFFFFF" stroke-width="5"/>
        <circle cx="62" cy="64" r="7" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="104" cy="52" r="5" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="88" cy="94" r="6" fill="#FFFFFF" opacity="0.7"/>
      </svg>
    `
  },
  {
    name: 'ぴよぴよ ひよこ！',
    svg: `
      <svg viewBox="0 0 160 160">
        <circle cx="80" cy="86" r="48" fill="#FFD32A" stroke="#FFFFFF" stroke-width="5"/>
        <path d="M72 38 Q80 18 92 38" fill="#FFD32A" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="63" cy="78" r="6" fill="#2D3436"/>
        <circle cx="97" cy="78" r="6" fill="#2D3436"/>
        <polygon points="80,86 70,98 90,98" fill="#FF9F43"/>
        <circle cx="52" cy="92" r="8" fill="#FF9FF3" opacity="0.7"/>
        <circle cx="108" cy="92" r="8" fill="#FF9FF3" opacity="0.7"/>
      </svg>
    `
  },
  {
    name: 'ぴょんぴょん うさぎ！',
    svg: `
      <svg viewBox="0 0 160 160">
        <ellipse cx="62" cy="36" rx="13" ry="30" fill="#FFFFFF" stroke="#FF9FF3" stroke-width="4"/>
        <ellipse cx="98" cy="36" rx="13" ry="30" fill="#FFFFFF" stroke="#FF9FF3" stroke-width="4"/>
        <ellipse cx="62" cy="38" rx="6" ry="18" fill="#FFC8F6"/>
        <ellipse cx="98" cy="38" rx="6" ry="18" fill="#FFC8F6"/>
        <circle cx="80" cy="96" r="44" fill="#FFFFFF" stroke="#FF9FF3" stroke-width="4"/>
        <circle cx="65" cy="90" r="5.5" fill="#2D3436"/>
        <circle cx="95" cy="90" r="5.5" fill="#2D3436"/>
        <path d="M74 102 Q80 109 86 102" fill="none" stroke="#FF6B81" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `
  }
];

function createNormalTissueSvg(tint = '#FFFFFF') {
  return `
    <svg viewBox="0 0 160 160">
      <path d="M36 156 C16 102, 34 42, 66 24 C84 14, 96 42, 112 26 C132 10, 148 82, 124 156 Z"
            fill="${tint}" stroke="#DCEFFF" stroke-width="4"/>
      <path d="M62 128 C58 92, 72 68, 84 82" fill="none" stroke="#D5ECFF" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M98 124 C104 94, 96 70, 110 56" fill="none" stroke="#D5ECFF" stroke-width="3" stroke-linecap="round"/>
    </svg>
  `;
}

export function mountTissueGame(container) {
  injectStyles();

  let count = 0;
  let nextRareAt = 4 + Math.floor(Math.random() * 3);
  let activePointerId = null;
  let startY = 0;
  let startTime = 0;
  let currentPull = 0;
  let bannerTimer = null;

  container.innerHTML = `
    <div class="tissue-root">
      <div class="tissue-clouds">
        <div class="tissue-cloud" style="top: 10%; width: 96px; height: 34px; animation-delay: -3s;"></div>
        <div class="tissue-cloud" style="top: 22%; width: 72px; height: 26px; animation-delay: -11s;"></div>
      </div>

      <div class="tissue-counter">
        <span>✨</span>
        <span id="tissue-count">0</span>
      </div>

      <div id="tissue-rare-banner" class="tissue-rare-banner"></div>

      <div id="tissue-hint" class="tissue-hint">
        <span style="font-size: 32px;">⬆️</span>
        <span>うえに シュポッ！</span>
      </div>

      <div id="tissue-sky" class="tissue-sky-layer"></div>

      <div class="tissue-stage-area">
        <div id="tissue-sheet" class="tissue-active-sheet is-idle">
          ${createNormalTissueSvg()}
        </div>

        <div id="tissue-box" class="tissue-box-wrap">
          <svg viewBox="0 0 290 162" width="100%" height="100%">
            <!-- 箱の上面 -->
            <path d="M26 36 L60 8 L230 8 L264 36 Z" fill="#FFF2B2" stroke="#FFFFFF" stroke-width="4"/>
            <!-- 取り出し口 -->
            <ellipse cx="145" cy="22" rx="68" ry="10" fill="#2E86DE"/>
            <!-- 箱の正面 -->
            <rect x="20" y="36" width="250" height="118" rx="22" fill="#FFD32A" stroke="#FFFFFF" stroke-width="5"/>
            <!-- ストライプ装飾 -->
            <rect x="46" y="42" width="16" height="106" rx="8" fill="#FFE885" opacity="0.7"/>
            <rect x="228" y="42" width="16" height="106" rx="8" fill="#FFE885" opacity="0.7"/>
            <!-- くまさんの顔 -->
            <circle cx="110" cy="88" r="8" fill="#2D3436"/>
            <circle cx="180" cy="88" r="8" fill="#2D3436"/>
            <circle cx="107" cy="85" r="2.5" fill="#FFFFFF"/>
            <circle cx="177" cy="85" r="2.5" fill="#FFFFFF"/>
            <ellipse cx="145" cy="102" rx="18" ry="13" fill="#FFF9EB"/>
            <ellipse cx="145" cy="97" rx="6" ry="4" fill="#2D3436"/>
            <path id="tissue-box-mouth" d="M135 106 Q145 115 155 106" fill="none" stroke="#2D3436" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="88" cy="102" r="11" fill="#FF9FF3" opacity="0.65"/>
            <circle cx="202" cy="102" r="11" fill="#FF9FF3" opacity="0.65"/>
          </svg>
        </div>
      </div>
    </div>
  `;

  const root = container.querySelector('.tissue-root');
  const sheetEl = container.querySelector('#tissue-sheet');
  const boxEl = container.querySelector('#tissue-box');
  const skyEl = container.querySelector('#tissue-sky');
  const countEl = container.querySelector('#tissue-count');
  const hintEl = container.querySelector('#tissue-hint');
  const rareBannerEl = container.querySelector('#tissue-rare-banner');

  function showRareBanner(text) {
    if (!rareBannerEl) return;
    rareBannerEl.textContent = text;
    rareBannerEl.classList.add('is-show');
    window.clearTimeout(bannerTimer);
    bannerTimer = window.setTimeout(() => {
      rareBannerEl.classList.remove('is-show');
    }, 1500);
  }

  function pullOutTissue() {
    count += 1;
    countEl.textContent = String(count);
    hintEl?.classList.add('is-hidden');

    const isRare = count >= nextRareAt;
    let flyingHtml = createNormalTissueSvg();

    if (isRare) {
      nextRareAt = count + 4 + Math.floor(Math.random() * 4);
      const rare = RARE_ITEMS[Math.floor(Math.random() * RARE_ITEMS.length)];
      flyingHtml = rare.svg;
      playFeedback('rare', { element: boxEl });
      showRareBanner(`✨ ${rare.name}`);
      const rect = root.getBoundingClientRect();
      spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height * 0.42, 24);
    } else {
      playFeedback('whoosh', { element: boxEl });
    }

    // 飛んでいくティッシュを生成
    const flying = document.createElement('div');
    flying.className = 'tissue-flying';
    flying.innerHTML = flyingHtml;
    const dx1 = (Math.random() - 0.5) * 90;
    const dx2 = dx1 + (Math.random() - 0.5) * 100;
    flying.style.setProperty('--fly-x', `${dx1}px`);
    flying.style.setProperty('--fly-x2', `${dx2}px`);
    flying.style.setProperty('--fly-rot', `${(Math.random() - 0.5) * 35}deg`);
    flying.style.setProperty('--fly-rot2', `${(Math.random() - 0.5) * 65}deg`);
    skyEl.appendChild(flying);
    window.setTimeout(() => flying.remove(), 1200);

    // 次のティッシュが下から「にゅっ」と出てくるアニメーション
    sheetEl.classList.remove('is-dragging', 'is-idle');
    sheetEl.style.transition = 'none';
    sheetEl.style.transform = 'translateY(65px) scaleY(0.45)';
    void sheetEl.offsetWidth;
    sheetEl.style.transition = 'transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1)';
    sheetEl.style.transform = 'translateY(0px) scaleY(1)';

    window.setTimeout(() => {
      if (activePointerId === null) {
        sheetEl.style.transform = '';
        sheetEl.classList.add('is-idle');
      }
    }, 250);
  }

  function onPointerDown(e) {
    if (activePointerId !== null) return;
    activePointerId = e.pointerId;
    startY = e.clientY;
    startTime = performance.now();
    currentPull = 0;

    sheetEl.classList.remove('is-idle');
    sheetEl.classList.add('is-dragging');
    root.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (e.pointerId !== activePointerId) return;
    const dy = startY - e.clientY; // 上方向がプラス
    currentPull = Math.max(0, Math.min(180, dy));

    const stretchY = 1 + currentPull / 240;
    const scaleX = Math.max(0.84, 1 - currentPull / 700);
    sheetEl.style.transform = `translateY(${-currentPull * 0.72}px) scale(${scaleX}, ${stretchY})`;

    // 箱も少し一緒に持ち上がる手触り
    const boxLift = Math.min(10, currentPull * 0.08);
    boxEl.style.transform = `translateY(${-boxLift}px) scaleY(${1 + boxLift * 0.004})`;

    if (currentPull >= 115) {
      activePointerId = null;
      boxEl.style.transform = '';
      pullOutTissue();
    }
  }

  function onPointerUp(e) {
    if (e.pointerId !== activePointerId) return;
    const elapsed = Math.max(1, performance.now() - startTime);
    const velocity = currentPull / elapsed; // px/ms

    activePointerId = null;
    boxEl.style.transform = '';

    // 勢いよく上にスワイプしたか、ある程度引っ張ったら抜ける
    if (currentPull >= 55 || (currentPull >= 28 && velocity > 0.28)) {
      pullOutTissue();
    } else {
      sheetEl.classList.remove('is-dragging');
      sheetEl.style.transform = '';
      sheetEl.classList.add('is-idle');
    }
  }

  root.addEventListener('pointerdown', onPointerDown);
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerup', onPointerUp);
  root.addEventListener('pointercancel', onPointerUp);

  return () => {
    window.clearTimeout(bannerTimer);
    root.removeEventListener('pointerdown', onPointerDown);
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerup', onPointerUp);
    root.removeEventListener('pointercancel', onPointerUp);
  };
}
