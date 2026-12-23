/**
 * games/cat-d-sound.js (v0.1)
 * カテゴリD: 音・驚き・センサー活用系
 * (#19 ピンポンダッシュ, #20 でんわごっこ, #21 花火＆しゃぼん玉, #22 モグラたたき, #23 いないいないばあBOX, #24 楽器＆太鼓)
 */

import { playFeedback, spawnConfetti } from '../feedback.js';

const STYLE_ID = 'style-cat-d';

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .cd-stage {
      position: relative; width: 100%; height: 100%;
      border-radius: 28px; overflow: hidden;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      box-shadow: inset 0 0 0 4px rgba(255,255,255,0.85);
      touch-action: none;
    }
    .cd-badge {
      position: absolute; top: 14px; left: 50%; transform: translateX(-50%);
      background: rgba(255,255,255,0.92); border-radius: 999px;
      padding: 6px 18px; font-size: 18px; font-weight: 900; color: #2D3436;
      box-shadow: 0 5px 14px rgba(0,0,0,0.12); z-index: 20; white-space: nowrap;
    }
    .cd-btn {
      border: 4px solid #FFFFFF; border-radius: 999px; padding: 14px 26px;
      font-size: 20px; font-weight: 900; font-family: inherit;
      background: linear-gradient(135deg,#FF6B81,#EE5253); color: #FFFFFF;
      box-shadow: 0 7px 0 #B33939; cursor: pointer;
    }
    .cd-btn:active { transform: translateY(4px); box-shadow: 0 3px 0 #B33939; }

    /* #19 ピンポンダッシュ */
    .door-box {
      width: 220px; height: 270px; border-radius: 26px 26px 8px 8px;
      background: #A0522D; border: 6px solid #FFFFFF; position: relative;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 14px 26px rgba(0,0,0,0.2); overflow: hidden;
    }
    .door-visitor { font-size: 100px; }
    .door-leaf {
      position: absolute; inset: 0; background: linear-gradient(180deg,#D35400,#A04000);
      transform-origin: left center; transition: transform 0.4s ease;
      display: flex; align-items: center; justify-content: flex-end; padding-right: 20px;
    }
    .door-box.is-open .door-leaf { transform: perspective(500px) rotateY(-82deg); }

    /* #20 でんわごっこ */
    .phone-screen {
      width: min(280px, 84%); background: #FFFFFF; border-radius: 22px; padding: 12px;
      text-align: center; margin-bottom: 14px; border: 4px solid #54A0FF;
      box-shadow: 0 8px 18px rgba(0,0,0,0.1);
    }
    .phone-pad {
      display: grid; grid-template-columns: repeat(3, 72px); gap: 10px;
    }
    .phone-key {
      height: 64px; border-radius: 18px; border: 3px solid #FFFFFF;
      background: linear-gradient(180deg,#74B9FF,#0984E3); color: #FFFFFF;
      font-size: 26px; font-weight: 900; box-shadow: 0 5px 0 #0652DD; cursor: pointer;
    }
    .phone-key:active { transform: translateY(3px); }

    /* #21 花火＆しゃぼん玉 */
    .fw-sky {
      position: relative; width: 100%; height: 100%;
      background: radial-gradient(circle at 50% 25%, #2C3E6B, #0F172A);
    }
    .fw-soap {
      position: absolute; border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(168,255,232,0.35), rgba(255,159,243,0.4));
      border: 2px solid rgba(255,255,255,0.85); pointer-events: none;
      animation: soap-float 2.8s ease-out forwards;
    }
    @keyframes soap-float {
      0% { transform: translateY(0) scale(0.5); opacity: 0.95; }
      100% { transform: translateY(-380px) scale(1.25); opacity: 0; }
    }

    /* #22 モグラたたき */
    .mole-grid {
      display: grid; grid-template-columns: repeat(2, 128px); gap: 18px;
    }
    .mole-hole {
      height: 112px; border-radius: 50%; background: #5C4033;
      border: 6px solid #8D6E63; position: relative; overflow: hidden;
      display: flex; align-items: flex-end; justify-content: center; cursor: pointer;
    }
    .mole-char {
      font-size: 70px; transform: translateY(88px);
      transition: transform 0.18s cubic-bezier(0.34,1.56,0.64,1);
      pointer-events: none;
    }
    .mole-hole.is-up .mole-char { transform: translateY(6px); }

    /* #23 いないいないばあBOX */
    .peek-box {
      width: 210px; height: 210px; border-radius: 30px;
      background: linear-gradient(135deg,#FF9F43,#EE5253); border: 6px solid #FFFFFF;
      display: flex; align-items: center; justify-content: center; font-size: 96px;
      box-shadow: 0 16px 30px rgba(0,0,0,0.2); cursor: pointer;
      transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
    }
    .peek-box.is-shaking { animation: peek-shake 0.14s linear infinite; }
    @keyframes peek-shake {
      0%,100%{transform:rotate(-5deg) scale(1.04)}
      50%{transform:rotate(5deg) scale(0.98)}
    }

    /* #24 楽器＆太鼓 */
    .taiko-drum {
      width: 196px; height: 196px; border-radius: 50%;
      background: radial-gradient(circle,#FFF9EB 0%,#F5E6CA 68%,#E17055 70%,#D63031 100%);
      border: 8px solid #FFFFFF; box-shadow: 0 12px 24px rgba(0,0,0,0.2);
      display: flex; align-items: center; justify-content: center;
      font-size: 32px; font-weight: 900; color: #D63031; cursor: pointer;
      margin-bottom: 22px;
    }
    .piano-row {
      display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px;
      width: 100%; padding: 0 8px; height: 130px;
    }
    .piano-key {
      border: 3px solid #FFFFFF; border-radius: 14px; color: #FFFFFF;
      font-size: 18px; font-weight: 900; box-shadow: 0 6px 0 rgba(0,0,0,0.18); cursor: pointer;
    }
    .piano-key:active { transform: translateY(4px); }
  `;
  document.head.appendChild(style);
}

/* #19 ピンポンダッシュ＆かくれんぼ */
export function mountDoorbellGame(container) {
  injectStyles();
  const VISITORS = ['🐻', '🐰', '🤖', '🦁', '🐼'];
  let open = false;
  let hideTimer = null;

  container.innerHTML = `
    <div class="cd-stage" style="background:linear-gradient(180deg,#FFEAA7,#FAB1A0);">
      <div id="door-badge" class="cd-badge">🔔 ピンポーン！おしてみよう</div>
      <div id="door-box" class="door-box">
        <div id="door-visitor" class="door-visitor">🐻</div>
        <div class="door-leaf">
          <div style="width:20px;height:20px;border-radius:50%;background:#FFD32A;"></div>
        </div>
      </div>
      <div style="display:flex;gap:12px;margin-top:18px;">
        <button id="door-ring" type="button" class="cd-btn">🔔 ピンポーン</button>
        <button id="door-hide" type="button" class="cd-btn" style="background:linear-gradient(135deg,#6C5CE7,#4834D4);box-shadow:0 7px 0 #30336B;">🙈 かくれる</button>
      </div>
    </div>
  `;

  const box = container.querySelector('#door-box');
  const visitor = container.querySelector('#door-visitor');
  const badge = container.querySelector('#door-badge');

  container.querySelector('#door-ring').addEventListener('click', () => {
    playFeedback('chime', { element: box });
    visitor.textContent = VISITORS[Math.floor(Math.random() * VISITORS.length)];
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      open = true;
      box.classList.add('is-open');
      badge.textContent = '👀 はーい！だれかな〜？';
    }, 320);
  });

  container.querySelector('#door-hide').addEventListener('click', () => {
    if (!open) return;
    open = false;
    box.classList.remove('is-open');
    badge.textContent = '😆 あれ、いないな〜？（セーフ！）';
    playFeedback('boing');
  });

  return () => { window.clearTimeout(hideTimer); };
}

/* #20 もしもし！でんわごっこ */
export function mountPhoneGame(container) {
  injectStyles();
  const REPLIES = [
    '🐻 もしもし〜！げんき？',
    '🐰 わーい！あそぼうよ！',
    '🐱 うんうん！すごいね！',
    '🦁 がおー！またね〜！'
  ];
  const TONES = [523, 587, 659, 698, 784, 880, 987, 1046, 1174];
  let number = '';

  container.innerHTML = `
    <div class="cd-stage" style="background:linear-gradient(180deg,#DFF9FB,#C7ECEE);">
      <div class="phone-screen">
        <div id="ph-reply" style="font-size:20px;font-weight:900;color:#2D3436;">📞 すうじをおしてね</div>
        <div id="ph-num" style="font-size:24px;font-weight:900;color:#0984E3;min-height:30px;"></div>
      </div>
      <div class="phone-pad">
        ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" class="phone-key" data-n="${n}">${n}</button>`).join('')}
      </div>
      <div style="display:flex;gap:12px;margin-top:14px;">
        <button id="ph-call" type="button" class="cd-btn" style="background:linear-gradient(135deg,#1DD1A1,#10AC84);box-shadow:0 7px 0 #0B7A5E;">📞 もしもし！</button>
        <button id="ph-talk" type="button" class="cd-btn" style="background:linear-gradient(135deg,#FF9F43,#FF6B6B);">🗣️ おはなし</button>
      </div>
    </div>
  `;

  const numEl = container.querySelector('#ph-num');
  const replyEl = container.querySelector('#ph-reply');

  container.querySelectorAll('.phone-key').forEach((k) => {
    k.addEventListener('click', () => {
      const n = Number(k.dataset.n);
      number = (number + String(n)).slice(-7);
      numEl.textContent = number;
      playFeedback('note', { pitch: TONES[n - 1], element: k });
    });
  });

  function speakBack() {
    replyEl.textContent = REPLIES[Math.floor(Math.random() * REPLIES.length)];
    playFeedback('rare', { element: replyEl });
  }

  container.querySelector('#ph-call').addEventListener('click', () => {
    playFeedback('chime');
    number = '';
    numEl.textContent = '♪ プルルル…';
    window.setTimeout(speakBack, 550);
  });

  container.querySelector('#ph-talk').addEventListener('click', speakBack);

  return () => {};
}

/* #21 どかーん！花火＆しゃぼん玉 */
export function mountFireworksGame(container) {
  injectStyles();

  container.innerHTML = `
    <div class="cd-stage fw-sky">
      <div class="cd-badge">🎆 タップで はなび！</div>
      <div id="fw-layer" style="position:absolute;inset:0;"></div>
      <button id="fw-soap-btn" type="button" class="cd-btn" style="position:absolute;bottom:18px;z-index:20;background:linear-gradient(135deg,#54A0FF,#A29BFE);box-shadow:0 6px 0 #4834D4;">
        🫧 しゃぼん玉 ふ〜っ！
      </button>
    </div>
  `;

  const layer = container.querySelector('#fw-layer');
  const soapBtn = container.querySelector('#fw-soap-btn');

  layer.addEventListener('pointerdown', (e) => {
    playFeedback('firework');
    spawnConfetti(e.clientX, e.clientY, 28);
  });

  soapBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    playFeedback('pop', { pitch: 660 });
    const r = layer.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('div');
      s.className = 'fw-soap';
      const sz = 28 + Math.random() * 44;
      s.style.width = `${sz}px`;
      s.style.height = `${sz}px`;
      s.style.left = `${r.width * (0.15 + Math.random() * 0.7)}px`;
      s.style.bottom = '70px';
      layer.appendChild(s);
      window.setTimeout(() => s.remove(), 2900);
    }
  });

  return () => {};
}

/* #22 ぽこぽこ！モグラ＆いたずらねずみ */
export function mountMoleGame(container) {
  injectStyles();
  const CHARS = ['🐹', '🐭', '🐰', '🐻'];
  let score = 0;
  let interval = null;

  container.innerHTML = `
    <div class="cd-stage" style="background:linear-gradient(180deg,#A8E6CF,#56AB2F);">
      <div id="mole-badge" class="cd-badge">🐹 ぽこぽこ: 0</div>
      <div class="mole-grid">
        ${Array.from({ length: 6 }, (_, i) => `<div class="mole-hole" data-i="${i}"><span class="mole-char">🐹</span></div>`).join('')}
      </div>
    </div>
  `;

  const holes = Array.from(container.querySelectorAll('.mole-hole'));
  const badge = container.querySelector('#mole-badge');

  holes.forEach((h) => {
    h.addEventListener('pointerdown', () => {
      if (!h.classList.contains('is-up')) return;
      h.classList.remove('is-up');
      score += 1;
      badge.textContent = `🐹 ぽこぽこ: ${score}`;
      playFeedback('pop', { element: h, pitch: 440 + (score % 6) * 70 });
      if (score % 5 === 0) {
        const r = h.getBoundingClientRect();
        spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 16);
      }
    });
  });

  interval = window.setInterval(() => {
    const h = holes[Math.floor(Math.random() * holes.length)];
    if (!h.classList.contains('is-up')) {
      h.querySelector('.mole-char').textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
      h.classList.add('is-up');
      window.setTimeout(() => h.classList.remove('is-up'), 1350);
    }
  }, 680);

  return () => { window.clearInterval(interval); };
}

/* #23 ばあ！いないいないばあBOX */
export function mountPeekabooGame(container) {
  injectStyles();
  const FRIENDS = ['🐻', '🦁', '🐼', '🐸', '🐥', '🦄', '🐙'];
  let holding = false;

  container.innerHTML = `
    <div class="cd-stage" style="background:linear-gradient(180deg,#FFF3C4,#FFD32A);">
      <div id="peek-badge" class="cd-badge">🎁 ながおしして はなしてね！</div>
      <div id="peek-box" class="peek-box">🎁</div>
    </div>
  `;

  const box = container.querySelector('#peek-box');
  const badge = container.querySelector('#peek-badge');

  function startShake() {
    holding = true;
    box.textContent = '🎁';
    box.classList.add('is-shaking');
    badge.textContent = '💓 ガタゴト… だれかな？';
    playFeedback('tick', { speed: 1.4 });
  }

  function popOut() {
    if (!holding) return;
    holding = false;
    box.classList.remove('is-shaking');
    const f = FRIENDS[Math.floor(Math.random() * FRIENDS.length)];
    box.textContent = f;
    badge.textContent = '🎉 ばあ!!';
    playFeedback('rare', { element: box });
    const r = box.getBoundingClientRect();
    spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 24);
  }

  box.addEventListener('pointerdown', startShake);
  window.addEventListener('pointerup', popOut);

  return () => {
    window.removeEventListener('pointerup', popOut);
  };
}

/* #24 ぶるぶる！おもちゃの楽器＆太鼓 */
export function mountInstrumentsGame(container) {
  injectStyles();
  const NOTES = [
    { label: 'ド', freq: 261.63, col: '#FF6B81' },
    { label: 'レ', freq: 293.66, col: '#FF9F43' },
    { label: 'ミ', freq: 329.63, col: '#FFD32A' },
    { label: 'ファ', freq: 349.23, col: '#1DD1A1' },
    { label: 'ソ', freq: 392.00, col: '#48DBFB' },
    { label: 'ラ', freq: 440.00, col: '#54A0FF' },
    { label: 'シ', freq: 493.88, col: '#A29BFE' },
    { label: 'ド', freq: 523.25, col: '#FF9FF3' }
  ];

  let hits = 0;

  container.innerHTML = `
    <div id="inst-stage" class="cd-stage" style="background:linear-gradient(180deg,#FFF0F6,#FFF9EB);">
      <div id="inst-badge" class="cd-badge">🥁 たたいて ひこう！</div>
      <button id="taiko-drum" type="button" class="taiko-drum">ドン！</button>
      <div class="piano-row">
        ${NOTES.map((n, i) => `<button type="button" class="piano-key" data-i="${i}" style="background:${n.col};">${n.label}</button>`).join('')}
      </div>
    </div>
  `;

  const drum = container.querySelector('#taiko-drum');
  const badge = container.querySelector('#inst-badge');

  function checkFestival(el) {
    hits += 1;
    if (hits % 10 === 0) {
      badge.textContent = '🏮 おまつりモード！わっしょい！';
      const r = el.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 22);
    }
  }

  drum.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    playFeedback('drum', { element: drum, pitch: 145 });
    checkFestival(drum);
  });

  container.querySelectorAll('.piano-key').forEach((k) => {
    k.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const note = NOTES[Number(k.dataset.i)];
      playFeedback('note', { element: k, pitch: note.freq });
      checkFestival(k);
    });
  });

  return () => {};
}
