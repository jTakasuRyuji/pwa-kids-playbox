/**
 * games/toilet-paper.js
 * #2 くるくる！トイレットペーパー無限引き（下スワイプ＋慣性回転）
 */

import { playFeedback, spawnConfetti } from '../feedback.js';

const STYLE_ID = 'style-game-tp';

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .tp-root {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 28px;
      overflow: hidden;
      background:
        linear-gradient(90deg, rgba(255,255,255,0.45) 1px, transparent 1px),
        linear-gradient(rgba(255,255,255,0.45) 1px, transparent 1px),
        linear-gradient(180deg, #FFE8F7 0%, #FFF6FD 65%, #FDE2F3 100%);
      background-size: 36px 36px, 36px 36px, 100% 100%;
      box-shadow: inset 0 0 0 4px rgba(255, 255, 255, 0.8);
      display: flex;
      flex-direction: column;
      align-items: center;
      touch-action: none;
    }

    .tp-meter-wrap {
      position: absolute;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      width: min(210px, 65%);
      background: rgba(255, 255, 255, 0.9);
      border: 3px solid #F368E0;
      border-radius: 999px;
      padding: 5px 10px;
      display: flex;
      align-items: center;
      gap: 8px;
      z-index: 20;
      box-shadow: 0 6px 14px rgba(243, 104, 224, 0.16);
    }

    .tp-meter-bar {
      flex: 1;
      height: 12px;
      background: #FCE4FA;
      border-radius: 999px;
      overflow: hidden;
    }

    .tp-meter-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #FF9FF3, #F368E0);
      border-radius: 999px;
      transition: width 0.12s linear;
    }

    .tp-meter-num {
      font-size: 14px;
      font-weight: 900;
      color: #B83AA6;
      min-width: 34px;
      text-align: right;
    }

    .tp-holder-stage {
      position: relative;
      margin-top: 54px;
      width: 240px;
      height: 140px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 12;
      pointer-events: none;
    }

    /* 垂れ下がるペーパー帯 */
    .tp-ribbon-wrap {
      position: absolute;
      top: 142px;
      left: 50%;
      transform: translateX(-50%);
      width: 144px;
      bottom: 0;
      overflow: hidden;
      z-index: 8;
      pointer-events: none;
    }

    .tp-ribbon {
      width: 100%;
      height: 100%;
      background-color: #FFFFFF;
      background-image:
        repeating-linear-gradient(
          180deg,
          transparent 0px,
          transparent 66px,
          rgba(243, 104, 224, 0.35) 66px,
          rgba(243, 104, 224, 0.35) 69px
        );
      border-left: 3px solid #F5D5F2;
      border-right: 3px solid #F5D5F2;
      box-shadow: 0 8px 18px rgba(184, 58, 166, 0.12);
      transform-origin: top center;
    }

    /* 下に積み上がるペーパーの山 */
    .tp-pile-wrap {
      position: absolute;
      left: -6%;
      right: -6%;
      bottom: -8px;
      height: 210px;
      z-index: 14;
      pointer-events: none;
      transform: translateY(155px);
      transition: transform 0.18s ease-out;
    }

    .tp-cat-surprise {
      position: absolute;
      bottom: 84px;
      left: 50%;
      transform: translateX(-50%) translateY(90px) scale(0.7);
      width: 120px;
      height: 120px;
      z-index: 13;
      opacity: 0;
      pointer-events: none;
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease;
    }

    .tp-cat-surprise.is-show {
      opacity: 1;
      transform: translateX(-50%) translateY(0) scale(1);
    }

    .tp-hint {
      position: absolute;
      top: 56%;
      left: 50%;
      transform: translateX(-50%);
      z-index: 18;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      color: #B83AA6;
      font-weight: 900;
      font-size: 17px;
      pointer-events: none;
      animation: tp-hint-down 1.3s ease-in-out infinite;
      transition: opacity 0.3s ease;
    }

    .tp-hint.is-hidden {
      opacity: 0;
    }

    @keyframes tp-hint-down {
      0%, 100% { transform: translate(-50%, -10px); opacity: 0.45; }
      50% { transform: translate(-50%, 12px); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
}

export function mountToiletPaperGame(container) {
  injectStyles();

  let velocity = 0; // px per frame
  let paperOffset = 0;
  let totalPulled = 0;
  const MAX_PILE = 1600;
  let lastTickStep = 0;
  let rafId = null;
  let activePointerId = null;
  let lastY = 0;
  let celebrating = false;
  let celebrateTimer = null;

  container.innerHTML = `
    <div class="tp-root">
      <div class="tp-meter-wrap">
        <span>🧻</span>
        <div class="tp-meter-bar">
          <div id="tp-meter-fill" class="tp-meter-fill"></div>
        </div>
        <span id="tp-meter-num" class="tp-meter-num">0m</span>
      </div>

      <div class="tp-holder-stage">
        <svg viewBox="0 0 240 140" width="240" height="140">
          <!-- ホルダー金具 -->
          <rect x="20" y="10" width="200" height="18" rx="9" fill="#CED6E0" stroke="#FFFFFF" stroke-width="3"/>
          <rect x="28" y="24" width="12" height="58" rx="6" fill="#A4B0BE"/>
          <rect x="200" y="24" width="12" height="58" rx="6" fill="#A4B0BE"/>
          <!-- ロール本体 -->
          <rect x="44" y="26" width="152" height="96" rx="22" fill="#FFFFFF" stroke="#F5D5F2" stroke-width="4"/>
          <!-- 回転するドット模様グループ -->
          <g id="tp-roll-stripes">
            <line x1="56" y1="48" x2="184" y2="48" stroke="#FCE4FA" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>
            <line x1="56" y1="74" x2="184" y2="74" stroke="#FCE4FA" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>
            <line x1="56" y1="100" x2="184" y2="100" stroke="#FCE4FA" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>
          </g>
          <!-- ロールの芯（左側面表現） -->
          <ellipse cx="52" cy="74" rx="14" ry="44" fill="#FDF0FB" stroke="#E8B4E3" stroke-width="3"/>
          <ellipse cx="52" cy="74" rx="6" ry="18" fill="#B83AA6"/>
          <!-- かわいい顔 -->
          <circle cx="105" cy="68" r="5" fill="#2D3436"/>
          <circle cx="148" cy="68" r="5" fill="#2D3436"/>
          <path d="M118 82 Q126 90 135 82" fill="none" stroke="#2D3436" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="92" cy="78" r="7" fill="#FF9FF3" opacity="0.6"/>
          <circle cx="161" cy="78" r="7" fill="#FF9FF3" opacity="0.6"/>
        </svg>
      </div>

      <div class="tp-ribbon-wrap">
        <div id="tp-ribbon" class="tp-ribbon"></div>
      </div>

      <div id="tp-hint" class="tp-hint">
        <span>したに くるくる！</span>
        <span style="font-size: 32px;">⬇️</span>
      </div>

      <div id="tp-cat" class="tp-cat-surprise">
        <svg viewBox="0 0 120 120" width="120" height="120">
          <polygon points="28,46 36,16 58,36" fill="#FFD32A" stroke="#FFFFFF" stroke-width="4"/>
          <polygon points="92,46 84,16 62,36" fill="#FFD32A" stroke="#FFFFFF" stroke-width="4"/>
          <circle cx="60" cy="66" r="38" fill="#FFD32A" stroke="#FFFFFF" stroke-width="4"/>
          <circle cx="46" cy="60" r="5" fill="#2D3436"/>
          <circle cx="74" cy="60" r="5" fill="#2D3436"/>
          <path d="M52 72 Q60 80 68 72" fill="none" stroke="#2D3436" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="36" cy="70" r="7" fill="#FF9FF3" opacity="0.7"/>
          <circle cx="84" cy="70" r="7" fill="#FF9FF3" opacity="0.7"/>
        </svg>
      </div>

      <div id="tp-pile" class="tp-pile-wrap">
        <svg viewBox="0 0 400 210" width="100%" height="100%" preserveAspectRatio="none">
          <path d="M0 130 Q50 55 110 95 Q165 30 230 85 Q300 40 355 95 Q385 80 400 120 L400 210 L0 210 Z"
                fill="#FFFFFF" stroke="#F5D5F2" stroke-width="5"/>
          <path d="M35 165 Q95 115 160 150 Q235 105 310 155 Q355 135 390 175"
                fill="none" stroke="#FCE4FA" stroke-width="5" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
  `;

  const root = container.querySelector('.tp-root');
  const ribbonEl = container.querySelector('#tp-ribbon');
  const pileEl = container.querySelector('#tp-pile');
  const catEl = container.querySelector('#tp-cat');
  const fillEl = container.querySelector('#tp-meter-fill');
  const numEl = container.querySelector('#tp-meter-num');
  const hintEl = container.querySelector('#tp-hint');
  const stripesEl = container.querySelector('#tp-roll-stripes');

  function triggerPileComplete() {
    if (celebrating) return;
    celebrating = true;
    velocity = 0;
    catEl.classList.add('is-show');
    playFeedback('rare', { element: catEl });

    const rect = root.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height * 0.68, 28);

    celebrateTimer = window.setTimeout(() => {
      catEl.classList.remove('is-show');
      totalPulled = 0;
      lastTickStep = 0;
      celebrating = false;
      updateVisuals();
    }, 2000);
  }

  function updateVisuals() {
    const ratio = Math.min(1, totalPulled / MAX_PILE);
    fillEl.style.width = `${Math.round(ratio * 100)}%`;
    numEl.textContent = `${Math.floor(totalPulled / 40)}m`;

    // 紙のスクロール＋速度に応じた左右揺れ
    ribbonEl.style.backgroundPosition = `0px ${paperOffset % 69}px`;
    const sway = Math.sin(paperOffset * 0.06) * Math.min(9, velocity * 0.35);
    ribbonEl.style.transform = `skewX(${sway * 0.6}deg)`;

    // ロール表面の模様スクロール
    const stripeShift = (paperOffset * 0.45) % 26;
    stripesEl.setAttribute('transform', `translate(0, ${stripeShift - 13})`);

    // 山の高さを上昇
    const pileTranslate = 155 - ratio * 145;
    pileEl.style.transform = `translateY(${pileTranslate}px)`;
  }

  function animateLoop() {
    if (!celebrating && velocity > 0.2) {
      paperOffset += velocity;
      totalPulled += velocity;
      velocity *= 0.945; // 心地よい慣性減衰

      const step = Math.floor(totalPulled / 52);
      if (step > lastTickStep) {
        lastTickStep = step;
        playFeedback('tick', { speed: 0.7 + Math.min(1.3, velocity / 18) });
      }

      updateVisuals();

      if (totalPulled >= MAX_PILE) {
        triggerPileComplete();
      }
    } else if (velocity <= 0.2) {
      velocity = 0;
    }

    rafId = requestAnimationFrame(animateLoop);
  }

  function onPointerDown(e) {
    if (celebrating) return;
    activePointerId = e.pointerId;
    lastY = e.clientY;
    root.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (e.pointerId !== activePointerId || celebrating) return;
    const dy = e.clientY - lastY;
    lastY = e.clientY;

    if (dy > 0) {
      hintEl?.classList.add('is-hidden');
      velocity = Math.min(44, Math.max(velocity, dy * 1.45));
      paperOffset += dy * 0.7;
      totalPulled += dy * 0.7;
      updateVisuals();
    }
  }

  function onPointerUp(e) {
    if (e.pointerId !== activePointerId) return;
    activePointerId = null;
  }

  root.addEventListener('pointerdown', onPointerDown);
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerup', onPointerUp);
  root.addEventListener('pointercancel', onPointerUp);

  updateVisuals();
  rafId = requestAnimationFrame(animateLoop);

  return () => {
    cancelAnimationFrame(rafId);
    window.clearTimeout(celebrateTimer);
    root.removeEventListener('pointerdown', onPointerDown);
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerup', onPointerUp);
    root.removeEventListener('pointercancel', onPointerUp);
  };
}
