/**
 * child-lock.js (v0.1)
 * - 四隅のうち任意の2箇所を5秒間同時長押しで解除
 * - 大人用安全設定（おやすみ自動タイマー、音・振動マナーモード切替、Wake Lock管理）
 */

import {
  playFeedback,
  getFeedbackSettings,
  setSoundEnabled,
  setVibrateEnabled
} from './feedback.js';

const HOLD_DURATION_MS = 5000;
const RING_CIRCUMFERENCE = 2 * Math.PI * 18;

export function initChildLock({ getCurrentView, onGoMenu, onGoSleep }) {
  const hotspots = Array.from(document.querySelectorAll('.lock-hotspot'));
  const progressWrap = document.getElementById('lock-progress');
  const ringFg = document.getElementById('lock-ring-fg');
  const progressLabel = document.getElementById('lock-progress-label');

  const modalBackdrop = document.getElementById('lock-modal-backdrop');
  const modalTitle = document.getElementById('lock-modal-title');
  const btnMenu = document.getElementById('lock-btn-menu');
  const btnSleep = document.getElementById('lock-btn-sleep');
  const btnResume = document.getElementById('lock-btn-resume');

  // 大人安全機能 UI
  const toggleSound = document.getElementById('setting-sound');
  const toggleVibrate = document.getElementById('setting-vibrate');
  const timerButtons = Array.from(document.querySelectorAll('[data-timer-min]'));
  const timerStatusEl = document.getElementById('timer-status');
  const sleepWarningToast = document.getElementById('sleep-warning-toast');

  let holdStartTime = null;
  let rafId = null;
  let isModalOpen = false;
  let keyHoldActive = false;

  // おやすみタイマー管理
  let timerEndAt = null;
  let timerInterval = null;
  let warningShown = false;

  // Wake Lock（プレイ中スリープ防止）
  let wakeLock = null;
  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLock && getCurrentView() !== 'sleep') {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch (_) {}
  }

  function releaseWakeLock() {
    if (wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && getCurrentView() !== 'sleep') {
      requestWakeLock();
    }
  });
  requestWakeLock();

  if (ringFg) {
    ringFg.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    ringFg.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
  }

  function syncSettingsUI() {
    const { soundEnabled, vibrateEnabled } = getFeedbackSettings();
    if (toggleSound) {
      toggleSound.classList.toggle('is-on', soundEnabled);
      toggleSound.textContent = soundEnabled ? '🔊 おと ON' : '🔇 おと OFF';
    }
    if (toggleVibrate) {
      toggleVibrate.classList.toggle('is-on', vibrateEnabled);
      toggleVibrate.textContent = vibrateEnabled ? '📳 しんどう ON' : '📴 しんどう OFF';
    }
    updateTimerUI();
  }

  function updateTimerUI() {
    if (!timerStatusEl) return;
    if (!timerEndAt) {
      timerStatusEl.textContent = 'おやすみタイマー: なし';
      return;
    }
    const remainSec = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
    const min = Math.floor(remainSec / 60);
    const sec = String(remainSec % 60).padStart(2, '0');
    timerStatusEl.textContent = `おやすみまで あと ${min}:${sec}`;
  }

  function setSleepTimer(minutes) {
    window.clearInterval(timerInterval);
    timerInterval = null;
    warningShown = false;
    sleepWarningToast?.classList.remove('is-show');

    timerButtons.forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.timerMin) === minutes);
    });

    if (!minutes) {
      timerEndAt = null;
      updateTimerUI();
      return;
    }

    timerEndAt = Date.now() + minutes * 60 * 1000;
    updateTimerUI();

    timerInterval = window.setInterval(() => {
      const remainMs = timerEndAt - Date.now();
      updateTimerUI();

      // 残り30秒で子どもに優しいおしまい予告を表示
      if (remainMs <= 30000 && remainMs > 0 && !warningShown && getCurrentView() !== 'sleep') {
        warningShown = true;
        sleepWarningToast?.classList.add('is-show');
        playFeedback('chime');
        window.setTimeout(() => sleepWarningToast?.classList.remove('is-show'), 4500);
      }

      if (remainMs <= 0) {
        window.clearInterval(timerInterval);
        timerInterval = null;
        timerEndAt = null;
        closeModal();
        releaseWakeLock();
        playFeedback('unlock');
        onGoSleep();
      }
    }, 1000);
  }

  toggleSound?.addEventListener('click', () => {
    const { soundEnabled } = getFeedbackSettings();
    setSoundEnabled(!soundEnabled);
    syncSettingsUI();
    playFeedback('tap', { element: toggleSound });
  });

  toggleVibrate?.addEventListener('click', () => {
    const { vibrateEnabled } = getFeedbackSettings();
    setVibrateEnabled(!vibrateEnabled);
    syncSettingsUI();
    playFeedback('tap', { element: toggleVibrate });
  });

  timerButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.timerMin) || 0;
      playFeedback('tap', { element: btn });
      setSleepTimer(mins);
    });
  });

  function setProgress(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (ringFg) {
      ringFg.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - clamped)}`;
    }
    if (progressLabel) {
      const remain = Math.max(0, Math.ceil(((1 - clamped) * HOLD_DURATION_MS) / 1000));
      progressLabel.textContent = remain > 0 ? `おとなメニュー あと${remain}びょう` : 'かいじょ！';
    }
  }

  function stopHold() {
    holdStartTime = null;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    progressWrap?.classList.remove('is-visible');
    setProgress(0);
  }

  function completeUnlock() {
    stopHold();
    clearHotspotHighlights();
    playFeedback('unlock');
    openModalForCurrentView();
  }

  function tickHold(now) {
    if (holdStartTime === null) return;
    const elapsed = now - holdStartTime;
    const ratio = elapsed / HOLD_DURATION_MS;
    setProgress(ratio);

    if (elapsed >= HOLD_DURATION_MS) {
      completeUnlock();
      return;
    }
    rafId = requestAnimationFrame(tickHold);
  }

  function startHold() {
    if (isModalOpen || holdStartTime !== null) return;
    if (getCurrentView() === 'sleep') return;

    holdStartTime = performance.now();
    progressWrap?.classList.add('is-visible');
    setProgress(0);
    rafId = requestAnimationFrame(tickHold);
  }

  function clearHotspotHighlights() {
    hotspots.forEach((el) => el.classList.remove('is-touched'));
  }

  function evaluateTouches(event) {
    if (isModalOpen) return;

    const touchedCorners = new Set();
    const touches = event.touches || [];

    for (let i = 0; i < touches.length; i++) {
      const t = touches[i];
      for (const el of hotspots) {
        const rect = el.getBoundingClientRect();
        if (
          t.clientX >= rect.left &&
          t.clientX <= rect.right &&
          t.clientY >= rect.top &&
          t.clientY <= rect.bottom
        ) {
          touchedCorners.add(el.dataset.corner);
        }
      }
    }

    hotspots.forEach((el) => {
      el.classList.toggle('is-touched', touchedCorners.has(el.dataset.corner));
    });

    if (touchedCorners.size >= 2) {
      startHold();
    } else if (!keyHoldActive) {
      stopHold();
    }
  }

  document.addEventListener('touchstart', evaluateTouches, { passive: true });
  document.addEventListener('touchmove', evaluateTouches, { passive: true });
  document.addEventListener('touchend', evaluateTouches, { passive: true });
  document.addEventListener('touchcancel', evaluateTouches, { passive: true });

  // PC検証用: キーボードの L キーを5秒長押し
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'l' && !e.repeat && !isModalOpen) {
      keyHoldActive = true;
      hotspots[0]?.classList.add('is-touched');
      hotspots[1]?.classList.add('is-touched');
      startHold();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key.toLowerCase() === 'l') {
      keyHoldActive = false;
      clearHotspotHighlights();
      stopHold();
    }
  });

  function openModalForCurrentView() {
    const view = getCurrentView();
    isModalOpen = true;
    syncSettingsUI();

    if (view === 'menu') {
      modalTitle.textContent = 'おとなメニュー';
      btnMenu.style.display = 'none';
      btnSleep.style.display = 'block';
      btnResume.textContent = 'つづける';
    } else {
      modalTitle.textContent = 'おとなメニュー';
      btnMenu.style.display = 'block';
      btnSleep.style.display = 'block';
      btnResume.textContent = 'ゲームをつづける';
    }

    modalBackdrop?.classList.add('is-open');
    modalBackdrop?.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    isModalOpen = false;
    modalBackdrop?.classList.remove('is-open');
    modalBackdrop?.setAttribute('aria-hidden', 'true');
  }

  btnMenu?.addEventListener('click', () => {
    playFeedback('tap', { element: btnMenu });
    closeModal();
    onGoMenu();
  });

  btnSleep?.addEventListener('click', () => {
    playFeedback('tap', { element: btnSleep });
    closeModal();
    releaseWakeLock();
    onGoSleep();
  });

  btnResume?.addEventListener('click', () => {
    playFeedback('tap', { element: btnResume });
    closeModal();
  });

  syncSettingsUI();

  return {
    closeModal,
    reset: stopHold
  };
}
