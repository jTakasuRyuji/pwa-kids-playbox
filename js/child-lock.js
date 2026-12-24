/**
 * child-lock.js (v0.1.1)
 * - ゲーム中: 右上に「もどる」ボタンを表示（ワンタップで即メニュー復帰）
 * - メニュー画面: 右上に「⚙️」ボタンを表示（おと・しんどう切替、おやすみタイマー、おやすみ画面）
 * - Wake Lock管理
 */

import {
  playFeedback,
  getFeedbackSettings,
  setSoundEnabled,
  setVibrateEnabled
} from './feedback.js';

export function initChildLock({ getCurrentView, onGoMenu, onGoSleep }) {
  const btnTopBack = document.getElementById('top-btn-back');
  const btnTopSettings = document.getElementById('top-btn-settings');

  const modalBackdrop = document.getElementById('lock-modal-backdrop');
  const modalTitle = document.getElementById('lock-modal-title');
  const btnMenu = document.getElementById('lock-btn-menu');
  const btnSleep = document.getElementById('lock-btn-sleep');
  const btnResume = document.getElementById('lock-btn-resume');

  const toggleSound = document.getElementById('setting-sound');
  const toggleVibrate = document.getElementById('setting-vibrate');
  const timerButtons = Array.from(document.querySelectorAll('[data-timer-min]'));
  const timerStatusEl = document.getElementById('timer-status');
  const sleepWarningToast = document.getElementById('sleep-warning-toast');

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

  function syncTopNav(view) {
    if (btnTopBack) {
      btnTopBack.classList.toggle('is-hidden', view !== 'game');
    }
    if (btnTopSettings) {
      btnTopSettings.classList.toggle('is-hidden', view !== 'menu');
    }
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

  function openModal() {
    syncSettingsUI();
    modalTitle.textContent = 'せってい・おやすみ';
    btnMenu.style.display = 'none';
    btnSleep.style.display = 'block';
    btnResume.textContent = 'とじる';

    modalBackdrop?.classList.add('is-open');
    modalBackdrop?.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    modalBackdrop?.classList.remove('is-open');
    modalBackdrop?.setAttribute('aria-hidden', 'true');
  }

  // 右上「もどる」ボタン（ゲーム画面）
  btnTopBack?.addEventListener('click', () => {
    playFeedback('tap', { element: btnTopBack });
    onGoMenu();
  });

  // 右上「⚙️」ボタン（メニュー画面）
  btnTopSettings?.addEventListener('click', () => {
    playFeedback('tap', { element: btnTopSettings });
    openModal();
  });

  // モーダル背景タップで閉じる
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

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
  syncTopNav(getCurrentView());

  return {
    onViewChange: syncTopNav,
    closeModal
  };
}
