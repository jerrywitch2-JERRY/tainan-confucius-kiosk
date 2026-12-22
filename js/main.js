/* ==========================================================================
   Main Application Orchestrator — Tainan Confucius Temple 55" Transparent OLED
   - Zero White-Flash Screen Renderer + Lifecycle Cleanup
   - Shared-Element Hero Li-Ho Continuity (State 2 -> State 3 -> State 4)
   - Global Language Pill with 200ms Cross-Fade (Without Resetting Screen)
   - 45-Second Idle Auto-Reset Watchdog (10s Warning Countdown + RAM Wipe)
   ========================================================================== */

import {
  SCREENS,
  appState,
  subscribe,
  navigate,
  setLanguage,
  touchActivity,
  fullIdleReset,
  getBackTarget,
} from './core/state.js';
import { t, LANG_LABELS } from './core/i18n.js';
import { yayuePlayer, stopNarration } from './core/audio-engine.js';
import { lihoVoice } from './core/liho-voice.js';
import { stopCamera } from './core/media-privacy.js';
import { mountAiConcierge } from './components/ai-concierge.js';
import {
  renderState0Idle,
  renderState1Calligraphy,
  renderState2Welcome,
  renderState3LangSelect,
  renderState4TrackHub,
} from './screens/onboarding.js';
import { renderTrack1Map } from './screens/track1-map.js';
import { renderTrack1Building } from './screens/track1-building.js';
import { renderTrack1Plaques } from './screens/track1-plaques.js';
import { renderTrack1Liuyi } from './screens/track1-ich.js';
import { renderTrack2Stage1 } from './screens/track2-stage1.js';
import { renderTrack2Stage2 } from './screens/track2-stage2.js';
import { renderTrack2Stage3 } from './screens/track2-stage3.js';
import { renderTrack2Stage4 } from './screens/track2-stage4.js';
import { mountSimulatorBar } from './components/simulator-bar.js';

const stageEl = document.querySelector('#oled-stage');
const viewportEl = document.querySelector('#screen-viewport');
const topbarEl = document.querySelector('#global-topbar');
const backBtnEl = document.querySelector('#btn-global-back');
const backLabelEl = document.querySelector('#label-global-back');
const centerBadgeEl = document.querySelector('#topbar-center-badge');
const langPillBtn = document.querySelector('#btn-lang-pill');
const langLabelEl = document.querySelector('#label-current-lang');
const langMenuEl = document.querySelector('#lang-menu');
const sharedLihoLayer = document.querySelector('#shared-liho-layer');
const sharedLihoImg = document.querySelector('#shared-liho-img');
const idleOverlayEl = document.querySelector('#idle-warning-overlay');
const idleTitleEl = document.querySelector('#idle-title');
const idleCountdownEl = document.querySelector('#idle-countdown');
const idleStayBtn = document.querySelector('#btn-idle-stay');
const toastEl = document.querySelector('#kiosk-toast');
const askLihoBtn = document.querySelector('#btn-ask-liho');
const voiceMuteBtn = document.querySelector('#btn-voice-mute');
const subtitleBarEl = document.querySelector('#liho-subtitle-bar');
const subtitleStatusLabelEl = document.querySelector('#sub-status-label');
const subtitleTextEl = document.querySelector('#liho-subtitle-text');
const subtitleEqEl = document.querySelector('#sub-eq-bars');
const subtitleProgressEl = document.querySelector('#sub-progress-fill');
const subtitlePauseBtn = document.querySelector('#btn-sub-pause');
const subtitleReplayBtn = document.querySelector('#btn-sub-replay');
const subtitleStopBtn = document.querySelector('#btn-sub-stop');
const aiOverlayEl = document.querySelector('#ai-concierge-overlay');

let activeCleanup = null;
let toastTimer = null;

function showToast(message) {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2600);
}

/**
 * Preload all 10 official 1512x2688 Track 1 artworks for zero-flash transitions
 */
const TRACK1_PRELOAD_LIST = [
  './assets/track1/01-wake-calligraphy.jpg',
  './assets/track1/02-liho-welcome.jpg',
  './assets/track1/03-lang-select.jpg',
  './assets/track1/04-track-hub.jpg',
  './assets/track1/05-temple-map.jpg',
  './assets/track1/06-plaque-kangxi.jpg',
  './assets/track1/06-plaque-yongzheng.jpg',
  './assets/track1/06-plaque-qianlong.jpg',
  './assets/track1/06-stele-xiama.jpg',
  './assets/track1/07-liuyi-video.jpg',
  './assets/track1/building-dacheng.svg',
  './assets/track1/building-minglun.svg',
];
TRACK1_PRELOAD_LIST.forEach((src) => {
  const img = new Image();
  img.src = src;
});

/**
 * Shared-Element Hero Li-Ho (Disabled in v2.0 since official artworks 02/03/04 embed Li-Ho directly)
 */
function syncSharedLiho() {
  sharedLihoLayer.classList.remove('pos-center', 'pos-upper', 'pos-hub', 'pos-exit', 'breathing');
  sharedLihoLayer.classList.add('pos-hidden');
}

function exitSharedLiho() {
  sharedLihoLayer.classList.add('pos-hidden');
}

/**
 * Global Topbar Sync (Back Label + Center Stage Badge + Language Pill)
 */
function syncTopbar() {
  const screen = appState.screen;
  const lang = appState.lang;
  const hideTopbar = [SCREENS.S0_IDLE, SCREENS.S1_CALLIGRAPHY, SCREENS.S2_LIHO_WELCOME, SCREENS.S3_LANG_SELECT].includes(
    screen
  );

  topbarEl.classList.toggle('hidden', hideTopbar);
  if (hideTopbar) return;

  if (screen === SCREENS.T1_BUILDING_DETAIL) {
    backLabelEl.textContent = t(lang, 'backToMap');
  } else if (screen === SCREENS.T1_PLAQUES || screen === SCREENS.T1_LIUYI) {
    backLabelEl.textContent =
      appState.t1ReturnScreen === SCREENS.T1_BUILDING_DETAIL ? t(lang, 'backToBuilding') : t(lang, 'backToMap');
  } else if (screen.startsWith('T2_')) {
    backLabelEl.textContent = t(lang, 'backToHome');
  } else {
    backLabelEl.textContent = t(lang, 'back');
  }

  // Keep topbar clean and spacious across both tracks (Track 2 stages display their own kicker pill)
  centerBadgeEl.classList.add('hidden');

  langLabelEl.textContent = LANG_LABELS[lang] || '繁體中文';
  langMenuEl.querySelectorAll('.lang-opt').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

function renderActiveScreen() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const screen = appState.screen;
  stageEl.dataset.state = screen;
  syncTopbar();
  syncSharedLiho(screen);

  // Stop background audio/camera when leaving their dedicated screens
  if (screen !== SCREENS.T1_MAP && screen !== SCREENS.T1_BUILDING_DETAIL) yayuePlayer.pause();
  if (screen !== SCREENS.T1_PLAQUES) stopNarration();
  if (screen !== SCREENS.T2_S1_ETIQUETTE && screen !== SCREENS.T2_S4_OMAMORI) stopCamera();

  const ctx = { showToast, exitSharedLiho };

  switch (screen) {
    case SCREENS.S0_IDLE:
      activeCleanup = renderState0Idle(viewportEl, ctx);
      break;
    case SCREENS.S1_CALLIGRAPHY:
      activeCleanup = renderState1Calligraphy(viewportEl, ctx);
      break;
    case SCREENS.S2_LIHO_WELCOME:
      activeCleanup = renderState2Welcome(viewportEl, ctx);
      break;
    case SCREENS.S3_LANG_SELECT:
      activeCleanup = renderState3LangSelect(viewportEl, ctx);
      break;
    case SCREENS.S4_TRACK_HUB:
      activeCleanup = renderState4TrackHub(viewportEl, ctx);
      break;
    case SCREENS.T1_MAP:
      activeCleanup = renderTrack1Map(viewportEl, ctx);
      break;
    case SCREENS.T1_BUILDING_DETAIL:
      activeCleanup = renderTrack1Building(viewportEl, ctx);
      break;
    case SCREENS.T1_PLAQUES:
      activeCleanup = renderTrack1Plaques(viewportEl, ctx);
      break;
    case SCREENS.T1_LIUYI:
      activeCleanup = renderTrack1Liuyi(viewportEl, ctx);
      break;
    case SCREENS.T2_S1_ETIQUETTE:
      activeCleanup = renderTrack2Stage1(viewportEl, ctx);
      break;
    case SCREENS.T2_S2_BIANCHONG:
      activeCleanup = renderTrack2Stage2(viewportEl, ctx);
      break;
    case SCREENS.T2_S3_ANALECTS:
      activeCleanup = renderTrack2Stage3(viewportEl, ctx);
      break;
    case SCREENS.T2_S4_OMAMORI:
      activeCleanup = renderTrack2Stage4(viewportEl, ctx);
      break;
    default:
      activeCleanup = renderState0Idle(viewportEl, ctx);
  }
}

// Global Topbar Interactions
backBtnEl.addEventListener('click', () => {
  langMenuEl.classList.add('hidden');
  navigate(getBackTarget(appState.screen));
});

langPillBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isHidden = langMenuEl.classList.toggle('hidden');
  langPillBtn.setAttribute('aria-expanded', String(!isHidden));
});

langMenuEl.querySelectorAll('.lang-opt').forEach((opt) => {
  opt.addEventListener('click', (e) => {
    e.stopPropagation();
    langMenuEl.classList.add('hidden');
    langPillBtn.setAttribute('aria-expanded', 'false');
    const chosen = opt.dataset.lang;
    if (chosen === appState.lang) return;
    // 200ms Cross-Fade WITHOUT resetting current screen!
    viewportEl.classList.add('lang-fading');
    setTimeout(() => {
      setLanguage(chosen);
      viewportEl.classList.remove('lang-fading');
    }, 140);
  });
});

document.addEventListener('click', () => {
  langMenuEl.classList.add('hidden');
  langPillBtn.setAttribute('aria-expanded', 'false');
});

// Unlock Web Audio / Web Speech cleanly on first pointer interaction
document.addEventListener(
  'pointerdown',
  () => {
    lihoVoice.unlockAudio();
  },
  { once: true }
);

// Track user activity for 45-second Idle Watchdog
['pointerdown', 'keydown'].forEach((evt) => {
  stageEl.addEventListener(evt, () => {
    if (appState.screen !== SCREENS.S0_IDLE) {
      touchActivity();
    }
  });
});

idleStayBtn.addEventListener('click', () => {
  touchActivity();
  idleOverlayEl.classList.add('hidden');
});

function triggerIdleWarningNow() {
  if (appState.screen === SCREENS.S0_IDLE) {
    showToast('目前已在 State 0 無人待機狀態');
    return;
  }
  appState.idleSeconds = appState.idleLimit - 10;
  appState.idleWarningShown = true;
  idleTitleEl.textContent = t(appState.lang, 'idleTitle');
  idleStayBtn.textContent = t(appState.lang, 'idleStay');
  idleCountdownEl.textContent = '10';
  idleOverlayEl.classList.remove('hidden');
}

// 1-second Idle Watchdog Tick
setInterval(() => {
  if (appState.screen === SCREENS.S0_IDLE) {
    idleOverlayEl.classList.add('hidden');
    return;
  }
  appState.idleSeconds += 1;
  const remaining = appState.idleLimit - appState.idleSeconds;
  if (remaining <= 10 && remaining > 0) {
    appState.idleWarningShown = true;
    idleTitleEl.textContent = t(appState.lang, 'idleTitle');
    idleStayBtn.textContent = t(appState.lang, 'idleStay');
    idleCountdownEl.textContent = String(remaining);
    idleOverlayEl.classList.remove('hidden');
  } else if (remaining <= 0) {
    idleOverlayEl.classList.add('hidden');
    fullIdleReset();
  }
}, 1000);

// Mount Ask Li-Ho AI Cultural Concierge
const aiConcierge = mountAiConcierge(aiOverlayEl);

// Mount Simulator Drawer first so refreshSim is initialized before voice subscription fires
const refreshSim = mountSimulatorBar(
  document.querySelector('#simulator-panel'),
  document.querySelector('#btn-open-sim'),
  { showToast, triggerIdleWarningNow, openAiConcierge: () => aiConcierge.open() }
);

askLihoBtn.addEventListener('click', () => {
  yayuePlayer.pause();
  aiConcierge.open();
});

voiceMuteBtn.addEventListener('click', () => {
  const muted = lihoVoice.toggleMute();
  showToast(muted ? '禮虎語音已靜音（保留即時字幕）' : '禮虎語音旁白已開啟');
});

// Prevent clicks on mini-player from triggering underlying screen skip/navigation
subtitleBarEl.addEventListener('click', (e) => e.stopPropagation());

subtitlePauseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  lihoVoice.togglePause();
});

subtitleReplayBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  lihoVoice.replayLast();
});

subtitleStopBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  lihoVoice.stop();
});

// Sync Global Floating Mini-Player (Pause / Resume / Progress / Mute) with Li-Ho Voice Engine
// Uses lightweight in-place DOM updates on 'progress' so the simulator panel NEVER flickers!
lihoVoice.subscribe((snap, eventKind) => {
  if (eventKind === 'progress' && refreshSim.updateVoiceStatus) {
    refreshSim.updateVoiceStatus(snap);
  } else {
    refreshSim();
  }
  voiceMuteBtn.textContent = snap.muted ? '🔇' : '🔊';
  voiceMuteBtn.classList.toggle('muted', snap.muted);

  const showBubble = snap.speaking && Boolean(snap.text) && aiOverlayEl.classList.contains('hidden');
  subtitleBarEl.classList.toggle('hidden', !showBubble);
  if (showBubble) {
    subtitleTextEl.textContent = snap.text;
    subtitleStatusLabelEl.textContent = snap.paused ? '禮虎 Li-Ho（已暫停）' : '禮虎 Li-Ho 解說中';
    subtitlePauseBtn.textContent = snap.paused ? '▶' : '⏸';
    subtitleEqEl.classList.toggle('playing', !snap.muted && !snap.paused);
    subtitleProgressEl.style.width = `${snap.progress}%`;
  }
});

// React to State Changes
subscribe((state, eventType) => {
  refreshSim();
  if (eventType === 'idle-reset') {
    idleOverlayEl.classList.add('hidden');
    return;
  }
  if (eventType === 'sim-ui' || eventType === 'ram-update' || eventType === 'ram-wiped') {
    return;
  }
  renderActiveScreen();
});

// Initial Boot into State 0 (Pure Black Transparent Idle)
renderActiveScreen();
