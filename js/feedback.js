/**
 * feedback.js (v0.1)
 * Android (Vibration API) と iOS/非対応端末 (Web Audio API + 視覚シェイク/弾み)
 * の挙動差を吸収し、大人メニューの音・振動ON/OFF設定とも連動する共通基盤
 */

const STORAGE_KEY_SOUND = 'playbox_sound_enabled';
const STORAGE_KEY_VIBRATE = 'playbox_vibrate_enabled';

let soundEnabled = localStorage.getItem(STORAGE_KEY_SOUND) !== 'false';
let vibrateEnabled = localStorage.getItem(STORAGE_KEY_VIBRATE) !== 'false';
let audioCtx = null;

export function getFeedbackSettings() {
  return { soundEnabled, vibrateEnabled };
}

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
  try { localStorage.setItem(STORAGE_KEY_SOUND, String(soundEnabled)); } catch (_) {}
}

export function setVibrateEnabled(enabled) {
  vibrateEnabled = Boolean(enabled);
  try { localStorage.setItem(STORAGE_KEY_VIBRATE, String(vibrateEnabled)); } catch (_) {}
}

export function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

['touchstart', 'pointerdown', 'click'].forEach((evt) => {
  window.addEventListener(evt, ensureAudioContext, { passive: true, once: true });
});

function vibrateSafe(pattern) {
  if (!vibrateEnabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (_) {}
}

function triggerVisualEffect(element, className, durationMs = 260) {
  const target = element || document.getElementById('app');
  if (!target) return;
  target.classList.remove(className);
  void target.offsetWidth;
  target.classList.add(className);
  window.setTimeout(() => target.classList.remove(className), durationMs);
}

/**
 * ホワイトノイズ生成ヘルパー（紙を破る音・泡・シャワー・花火などに使用）
 */
function playNoiseBurst(ctx, duration, filterFreq = 1200, filterType = 'bandpass', volume = 0.16) {
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = filterFreq;

  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(now);
}

/**
 * Web Audio API による合成効果音（全24ゲーム対応）
 */
function playSynthSound(type, opts = {}) {
  if (!soundEnabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  switch (type) {
    case 'whoosh': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.13);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      break;
    }

    case 'pop': {
      const baseFreq = opts.pitch || (520 + Math.random() * 240);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.1, now + 0.045);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.09);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
      break;
    }

    case 'giantPop': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.22);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        const t = now + 0.06 + idx * 0.045;
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.15, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.36);
      });
      break;
    }

    case 'tick': {
      const speed = Math.min(2, Math.max(0.5, opts.speed || 1));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(320 * speed, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.03);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
      break;
    }

    case 'chime': {
      // ピンポーン（エレベーター・ドアチャイム）
      [659.25, 523.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.22;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.44);
      });
      break;
    }

    case 'ding': {
      // 電子レンジ・トースターの「チン！」
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1567.98, now);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.68);
      break;
    }

    case 'chop': {
      // トントン（野菜カット・ハサミ）
      playNoiseBurst(ctx, 0.05, 1800, 'highpass', 0.14);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(opts.pitch || 260, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.06);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
      break;
    }

    case 'rip': {
      // ビリビリッ！（紙破り）
      playNoiseBurst(ctx, 0.18, 2200, 'bandpass', 0.22);
      break;
    }

    case 'splash': {
      // ざぶーん・シャワー・泡
      playNoiseBurst(ctx, 0.24, 900, 'lowpass', 0.2);
      break;
    }

    case 'sizzle': {
      // じゅーじゅー・フライパン
      playNoiseBurst(ctx, 0.16, 3200, 'highpass', 0.12);
      break;
    }

    case 'firework': {
      // どかーん！花火
      playNoiseBurst(ctx, 0.35, 520, 'lowpass', 0.28);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.32);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
      break;
    }

    case 'drum': {
      // 太鼓ドン・カッ
      const freq = opts.pitch || 140;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.18);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      break;
    }

    case 'note': {
      // 楽器・ピアノ・電話ダイヤル音
      const freq = opts.pitch || 523.25;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.wave || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
      break;
    }

    case 'rare': {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
      break;
    }

    case 'complete': {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      });
      break;
    }

    case 'unlock': {
      [660, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.095;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.16);
      });
      break;
    }

    case 'boing': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.18);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
      break;
    }

    case 'tap':
    default: {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(opts.pitch || 480, now);
      osc.frequency.exponentialRampToValueAtTime((opts.pitch || 480) * 1.35, now + 0.06);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
      break;
    }
  }
}

export function playFeedback(type, opts = {}) {
  switch (type) {
    case 'pop':
    case 'whoosh':
    case 'chop':
    case 'note':
    case 'drum':
      vibrateSafe(18);
      playSynthSound(type, opts);
      if (opts.element) triggerVisualEffect(opts.element, 'fx-pop', 220);
      break;

    case 'tick':
    case 'sizzle':
      vibrateSafe(12);
      playSynthSound(type, opts);
      break;

    case 'rip':
    case 'splash':
    case 'chime':
      vibrateSafe(25);
      playSynthSound(type, opts);
      if (opts.element) triggerVisualEffect(opts.element, 'fx-shake-light', 180);
      break;

    case 'ding':
    case 'firework':
      vibrateSafe([35, 30, 80]);
      playSynthSound(type, opts);
      triggerVisualEffect(opts.element || document.getElementById('app'), 'fx-shake-strong', 260);
      break;

    case 'rare':
    case 'complete':
      vibrateSafe([35, 45, 70]);
      playSynthSound(type, opts);
      triggerVisualEffect(opts.element, 'fx-shake-light', 180);
      break;

    case 'giantPop':
      vibrateSafe([50, 35, 95]);
      playSynthSound('giantPop', opts);
      triggerVisualEffect(document.getElementById('app'), 'fx-shake-strong', 280);
      break;

    case 'unlock':
      vibrateSafe([40, 50, 80]);
      playSynthSound('unlock', opts);
      break;

    case 'impact':
      vibrateSafe(100);
      playSynthSound('boing', opts);
      triggerVisualEffect(document.getElementById('app'), 'fx-shake-strong', 280);
      break;

    case 'boing':
      vibrateSafe(20);
      playSynthSound('boing', opts);
      if (opts.element) triggerVisualEffect(opts.element, 'fx-pop', 240);
      break;

    case 'tap':
    default:
      vibrateSafe(15);
      playSynthSound('tap', opts);
      if (opts.element) triggerVisualEffect(opts.element, 'fx-pop', 200);
      break;
  }
}

export function spawnConfetti(x, y, count = 18) {
  const colors = ['#FF6B81', '#FFD32A', '#1DD1A1', '#54A0FF', '#FF9FF3', '#FF9F43'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const dist = 70 + Math.random() * 140;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 40;
    const rot = (Math.random() - 0.5) * 720;

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.backgroundColor = colors[i % colors.length];
    el.style.borderRadius = i % 2 === 0 ? '50%' : '3px';
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--dy', `${dy}px`);
    el.style.setProperty('--rot', `${rot}deg`);

    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 1200);
  }
}
