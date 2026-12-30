/**
 * app.js (v0.1)
 * 全24ゲーム統合ルーティング（メニュー ⇔ 各ゲーム ⇔ おやすみ画面）＆PWA登録
 */

import { playFeedback } from './feedback.js';
import { initChildLock } from './child-lock.js';

import { mountTissueGame } from './games/tissue.js';
import { mountToiletPaperGame } from './games/toilet-paper.js';
import { mountBubbleWrapGame } from './games/bubble-wrap.js';
import {
  mountElevatorGame,
  mountFishingGame,
  mountCurtainGame,
  mountGachaGame
} from './games/cat-a-swipe.js';
import {
  mountFryingPanGame,
  mountJuicePourGame,
  mountSoftCreamGame,
  mountBrushingGame,
  mountVeggieCutGame,
  mountMicrowaveGame
} from './games/cat-b-kitchen.js';
import {
  mountShampooGame,
  mountHaircutGame,
  mountFoggyGlassGame,
  mountRipPaperGame,
  mountStickerGame
} from './games/cat-c-mischief.js';
import {
  mountDoorbellGame,
  mountPhoneGame,
  mountFireworksGame,
  mountMoleGame,
  mountPeekabooGame,
  mountInstrumentsGame
} from './games/cat-d-sound.js';

const GAMES = [
  // === A. 縦スワイプ・引っ張り系 ===
  {
    id: 'tissue',
    title: 'ティッシュ\nシュポシュポ',
    badge: '👆 うえにスワイプ',
    themeClass: 'game-card--tissue',
    mount: mountTissueGame,
    svg: `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g class="anim-tissue-sheet">
          <path d="M32 52 C22 26, 44 12, 54 28 C64 14, 80 26, 68 52 Z" fill="#FFFFFF" stroke="#DFF2FF" stroke-width="3"/>
        </g>
        <rect x="14" y="48" width="72" height="40" rx="12" fill="#FFF3C4" stroke="#FFFFFF" stroke-width="4"/>
        <ellipse cx="50" cy="52" rx="22" ry="6" fill="#2E86DE"/>
        <circle cx="37" cy="70" r="4" fill="#2D3436"/>
        <circle cx="63" cy="70" r="4" fill="#2D3436"/>
        <path d="M44 76 Q50 82 56 76" fill="none" stroke="#2D3436" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `
  },
  {
    id: 'toilet-paper',
    title: 'くるくる\nペーパーひき',
    badge: '👇 したにスワイプ',
    themeClass: 'game-card--tp',
    mount: mountToiletPaperGame,
    svg: `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g class="anim-tp-tail">
          <rect x="52" y="42" width="32" height="48" rx="4" fill="#FFFFFF" stroke="#F8D7F4" stroke-width="2.5"/>
          <line x1="55" y1="60" x2="81" y2="60" stroke="#F3B8EC" stroke-width="2" stroke-dasharray="4 4"/>
        </g>
        <rect x="18" y="18" width="56" height="42" rx="14" fill="#FFFFFF" stroke="#FCE4FA" stroke-width="3"/>
        <ellipse cx="32" cy="39" rx="11" ry="20" fill="#F8E1F4" stroke="#E8B4E3" stroke-width="2.5"/>
        <ellipse cx="32" cy="39" rx="4.5" ry="9" fill="#B83AA6"/>
      </svg>
    `
  },
  { id: 'elevator', title: 'どきどき\nエレベーター', badge: '↕️ じょうげスワイプ', themeClass: 'game-card--cat-a', emoji: '🛗', mount: mountElevatorGame },
  { id: 'fishing', title: 'ざぶーん！\nおさかなつり', badge: '🎣 した→うえスワイプ', themeClass: 'game-card--cat-a', emoji: '🎣', mount: mountFishingGame },
  { id: 'curtain', title: 'びろーん！\nカーテンあけしめ', badge: '🪟 じょうげスワイプ', themeClass: 'game-card--cat-a', emoji: '🪟', mount: mountCurtainGame },
  { id: 'gacha', title: 'ぽんっ！\nガチャガチャ', badge: '🎁 まわして ポン！', themeClass: 'game-card--cat-a', emoji: '🎁', mount: mountGachaGame },

  // === B. ままごと・お料理・生活習慣系 ===
  { id: 'frying-pan', title: 'じゅーじゅー\nフライパン', badge: '🍳 ふって かえそう', themeClass: 'game-card--cat-b', emoji: '🍳', mount: mountFryingPanGame },
  { id: 'juice-pour', title: 'どぼどぼ！\nジュースつぎ', badge: '🧃 かたむけ＆ながおし', themeClass: 'game-card--cat-b', emoji: '🧃', mount: mountJuicePourGame },
  { id: 'soft-cream', title: 'ぐらぐら！\nソフトクリーム', badge: '🍦 ながおし つみあげ', themeClass: 'game-card--cat-b', emoji: '🍦', mount: mountSoftCreamGame },
  { id: 'brushing', title: 'しゃかしゃか\nはみがき', badge: '🪥 バイキンたいじ', themeClass: 'game-card--cat-b', emoji: '🪥', mount: mountBrushingGame },
  { id: 'veggie-cut', title: 'トントン！\nおやさいカット', badge: '🥕 トントン タップ', themeClass: 'game-card--cat-b', emoji: '🥕', mount: mountVeggieCutGame },
  { id: 'microwave', title: 'チン！\nでんしレンジ', badge: '⏲️ えらんで チン！', themeClass: 'game-card--cat-b', emoji: '🍿', mount: mountMicrowaveGame },

  // === C. いたずら・感触・ストレス発散系 ===
  { id: 'shampoo', title: 'ぶしゅっ！\nあわあわシャンプー', badge: '🫧 こすって あわあわ', themeClass: 'game-card--cat-c', emoji: '🧴', mount: mountShampooGame },
  {
    id: 'bubble-wrap',
    title: 'プチプチ\nむげんつぶし',
    badge: '🖐️ ポンポンタップ',
    themeClass: 'game-card--bubble',
    mount: mountBubbleWrapGame,
    svg: `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <rect x="12" y="14" width="76" height="72" rx="16" fill="rgba(255,255,255,0.45)" stroke="#FFFFFF" stroke-width="3"/>
        <circle class="anim-bubble-pop-1" cx="34" cy="36" r="13" fill="#A8FFE8" stroke="#FFFFFF" stroke-width="3"/>
        <circle class="anim-bubble-pop-2" cx="66" cy="36" r="13" fill="#FFEAA7" stroke="#FFFFFF" stroke-width="3"/>
        <circle class="anim-bubble-pop-3" cx="34" cy="66" r="13" fill="#81ECEC" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="66" cy="66" r="13" fill="#FF9FF3" stroke="#FFFFFF" stroke-width="3"/>
      </svg>
    `
  },
  { id: 'haircut', title: 'ちょきちょき\nまえがみカット', badge: '✂️ タップ＆なぞり', themeClass: 'game-card--cat-c', emoji: '✂️', mount: mountHaircutGame },
  { id: 'foggy-glass', title: 'らくがき！\nくもりガラス', badge: '🌫️ なぞって ふきふき', themeClass: 'game-card--cat-c', emoji: '🌫️', mount: mountFoggyGlassGame },
  { id: 'rip-paper', title: 'ビリビリ！\nかみ やぶる', badge: '📄 スワイプで ビリッ', themeClass: 'game-card--cat-c', emoji: '📄', mount: mountRipPaperGame },
  { id: 'sticker', title: 'ぺたぺた！\nシールはり', badge: '✨ すきなとこに ぺたっ', themeClass: 'game-card--cat-c', emoji: '🕶️', mount: mountStickerGame },

  // === D. 音・驚き・センサー活用系 ===
  { id: 'doorbell', title: 'ピンポン！\nかくれんぼ', badge: '🔔 おして かくれよう', themeClass: 'game-card--cat-d', emoji: '🔔', mount: mountDoorbellGame },
  { id: 'phone', title: 'もしもし！\nでんわごっこ', badge: '📞 ピポパ おはなし', themeClass: 'game-card--cat-d', emoji: '📞', mount: mountPhoneGame },
  { id: 'fireworks', title: 'どかーん！\nはなび＆あわ', badge: '🎆 タップで ドカーン', themeClass: 'game-card--cat-d', emoji: '🎆', mount: mountFireworksGame },
  { id: 'mole', title: 'ぽこぽこ！\nモグラさん', badge: '🐹 でたら ぽこっ！', themeClass: 'game-card--cat-d', emoji: '🐹', mount: mountMoleGame },
  { id: 'peekaboo', title: 'ばあ！\nびっくりBOX', badge: '🎁 ながおし→ばあ！', themeClass: 'game-card--cat-d', emoji: '🐻', mount: mountPeekabooGame },
  { id: 'instruments', title: 'ぶるぶる！\nたいこ＆ピアノ', badge: '🥁 みんなで おまつり', themeClass: 'game-card--cat-d', emoji: '🥁', mount: mountInstrumentsGame }
];

let currentView = 'menu';
let activeUnmount = null;
let navController = null;

const views = {
  menu: document.getElementById('view-menu'),
  game: document.getElementById('view-game'),
  sleep: document.getElementById('view-sleep')
};

const menuReel = document.getElementById('menu-reel');
const gameContainer = document.getElementById('game-container');

function switchView(nextView) {
  currentView = nextView;
  Object.entries(views).forEach(([key, el]) => {
    if (!el) return;
    el.classList.toggle('is-active', key === nextView);
    el.setAttribute('aria-hidden', key === nextView ? 'false' : 'true');
  });
  navController?.onViewChange(nextView);
}

function unmountActiveGame() {
  if (typeof activeUnmount === 'function') {
    activeUnmount();
    activeUnmount = null;
  }
  if (gameContainer) {
    gameContainer.innerHTML = '';
  }
}

function tryEnterFullscreen() {
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    }
  } catch (_) {
    // 非対応環境（iOS Safari等）では無視
  }
}

function startGame(gameDef) {
  tryEnterFullscreen();
  unmountActiveGame();
  switchView('game');
  activeUnmount = gameDef.mount(gameContainer);
}

function goMenu() {
  unmountActiveGame();
  switchView('menu');
}

function goSleep() {
  unmountActiveGame();
  switchView('sleep');
}

function renderMenu() {
  if (!menuReel) return;
  menuReel.innerHTML = '';

  GAMES.forEach((game) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `game-card ${game.themeClass}`;
    btn.dataset.gameId = game.id;

    const artContent = game.svg
      ? game.svg
      : `<span class="card-emoji-art" aria-hidden="true">${game.emoji}</span>`;

    btn.innerHTML = `
      <div class="card-art">${artContent}</div>
      <div class="card-info">
        <span class="card-badge">${game.badge}</span>
        <h2 class="card-title">${game.title.replace('\n', '<br>')}</h2>
      </div>
      <div class="card-play-pill">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
      </div>
    `;

    btn.addEventListener('click', () => {
      playFeedback('tap', { element: btn });
      window.setTimeout(() => startGame(game), 110);
    });

    menuReel.appendChild(btn);
  });
}

function populateSleepStars() {
  const starLayer = document.getElementById('sleep-stars');
  if (!starLayer) return;
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('div');
    s.className = 'sleep-star';
    const size = 3 + Math.random() * 5;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.animationDelay = `${Math.random() * 3.2}s`;
    starLayer.appendChild(s);
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

// 誤操作による右クリック/長押しメニューを抑制
window.addEventListener('contextmenu', (e) => e.preventDefault());

renderMenu();
populateSleepStars();
navController = initChildLock({
  getCurrentView: () => currentView,
  onGoMenu: goMenu,
  onGoSleep: goSleep
});
registerServiceWorker();
